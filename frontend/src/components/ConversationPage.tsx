import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useWebSocket } from '../hooks/useWebSocket';
import { useKeyboardShortcut } from '../hooks/useKeyboardShortcut';
import VoiceButton from './VoiceButton';
import ConversationView from './ConversationView';
import { Message } from '../types';

export default function ConversationPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [isAITalking, setIsAITalking] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [currentTextResponse, setCurrentTextResponse] = useState('');
  const [streamingMessage, setStreamingMessage] = useState<{ spanish: string; english: string } | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioQueueRef = useRef<AudioBuffer[]>([]);
  const isPlayingRef = useRef(false);

  // WebSocket connection
  const { sendMessage, isConnected, error: wsError } = useWebSocket(
    useCallback((message: any) => {
      console.log('Received from server:', message.type);

      switch (message.type) {
        case 'response.audio.delta':
          // Received audio chunk from AI
          if (message.delta) {
            playAudioChunk(message.delta);
            setIsAITalking(true);
          }
          break;

        case 'response.audio.done':
          // AI finished speaking
          setIsAITalking(false);
          console.log('AI finished speaking');
          break;

        case 'response.text.delta':
          // AI text response streaming (contains Spanish/English format)
          if (message.delta) {
            const updatedText = currentTextResponse + message.delta;
            setCurrentTextResponse(updatedText);

            // Parse and update streaming message in real-time
            const { spanish, english } = parseAIResponse(updatedText);
            setStreamingMessage({ spanish, english: english || '' });
          }
          break;

        case 'response.text.done':
          // AI text response complete - finalize the message
          if (message.text || currentTextResponse) {
            const fullText = message.text || currentTextResponse;
            console.log('AI text response:', fullText);

            // Parse Spanish and English from the text
            const { spanish, english } = parseAIResponse(fullText);
            console.log('Parsed from text - Spanish:', spanish, 'English:', english);

            // Add to message history
            addMessage('assistant', spanish, english);
            setCurrentTextResponse('');
            setStreamingMessage(null);
          }
          break;

        case 'conversation.item.created':
          // New conversation item (message) created
          // We handle transcriptions separately now
          console.log('Conversation item created:', message.item);
          break;

        case 'input_audio_buffer.speech_started':
          console.log('User started speaking');
          break;

        case 'input_audio_buffer.speech_stopped':
          console.log('User stopped speaking');
          break;

        case 'conversation.item.input_audio_transcription.completed':
          // User's speech has been transcribed
          if (message.transcript) {
            console.log('User transcription:', message.transcript);
            addMessage('user', message.transcript);
          }
          break;

        case 'response.audio_transcript.delta':
          // AI response transcription streaming
          if (message.delta) {
            setCurrentTranscript(prev => prev + message.delta);
          }
          break;

        case 'response.audio_transcript.done':
          // AI response transcription complete (just log it, text handler will add message)
          if (message.transcript || currentTranscript) {
            const fullTranscript = message.transcript || currentTranscript;
            console.log('AI transcription:', fullTranscript);
            setCurrentTranscript('');
          }
          break;

        case 'error':
          // Handle both OpenAI errors and backend errors
          let errorMsg = 'Unknown server error';
          if (message.error && typeof message.error === 'object') {
            errorMsg = message.error.message || JSON.stringify(message.error);
          } else if (message.message) {
            errorMsg = message.message;
          }
          console.error('Server error:', errorMsg);
          console.error('Full error object:', message);
          break;
      }
    }, [currentTranscript, currentTextResponse])
  );

  // Initialize audio context
  useEffect(() => {
    audioContextRef.current = new AudioContext({ sampleRate: 24000 });
    return () => {
      audioContextRef.current?.close();
    };
  }, []);

  // Handle Tab key to interrupt AI
  useKeyboardShortcut('Tab', () => {
    if (isAITalking) {
      handleInterrupt();
    }
  });

  const addMessage = (role: 'user' | 'assistant', content: string, translation?: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      conversation_id: 'current', // TODO: Use actual conversation ID
      role,
      content,
      translation,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  // Parse Spanish and English from AI response
  const parseAIResponse = (text: string): { spanish: string; english: string | undefined } => {
    const spanishMatch = text.match(/Spanish:\s*(.+?)(?=\nEnglish:|$)/s);
    const englishMatch = text.match(/English:\s*(.+?)$/s);

    const spanish = spanishMatch ? spanishMatch[1].trim() : text;
    const english = englishMatch ? englishMatch[1].trim() : undefined;

    return { spanish, english };
  };

  const handleAudioData = useCallback((audioBase64: string) => {
    sendMessage({
      type: 'audio',
      audio: audioBase64
    });
  }, [sendMessage]);

  const handleRecordingStart = useCallback(() => {
    setIsRecording(true);
    console.log('Started recording');
  }, []);

  const handleRecordingEnd = useCallback(() => {
    setIsRecording(false);
    sendMessage({ type: 'audio_end' });
    console.log('Stopped recording');
  }, [sendMessage]);

  const handleInterrupt = useCallback(() => {
    // Stop current audio playback
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = new AudioContext({ sampleRate: 24000 });
    }
    audioQueueRef.current = [];
    isPlayingRef.current = false;
    setIsAITalking(false);

    // Send cancel message to backend
    sendMessage({ type: 'cancel' });
    console.log('⏹️  Interrupted AI');
  }, [sendMessage]);

  const playAudioChunk = async (base64Audio: string) => {
    if (!audioContextRef.current) return;

    try {
      // Decode base64 to PCM16
      const binaryString = atob(base64Audio);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      // Convert PCM16 to Float32
      const pcm16 = new Int16Array(bytes.buffer);
      const float32 = new Float32Array(pcm16.length);
      for (let i = 0; i < pcm16.length; i++) {
        float32[i] = pcm16[i] / (pcm16[i] < 0 ? 0x8000 : 0x7FFF);
      }

      // Create audio buffer
      const audioBuffer = audioContextRef.current.createBuffer(
        1,
        float32.length,
        24000
      );
      audioBuffer.getChannelData(0).set(float32);

      // Add to queue
      audioQueueRef.current.push(audioBuffer);

      // Start playing if not already playing
      if (!isPlayingRef.current) {
        playNextAudio();
      }
    } catch (err) {
      console.error('Error playing audio:', err);
    }
  };

  const playNextAudio = async () => {
    if (audioQueueRef.current.length === 0) {
      isPlayingRef.current = false;
      return;
    }

    isPlayingRef.current = true;
    const audioBuffer = audioQueueRef.current.shift()!;

    if (!audioContextRef.current) return;

    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContextRef.current.destination);

    source.onended = () => {
      playNextAudio();
    };

    source.start();
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-md px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">🇪🇸 Spanish Conversation Practice</h1>
          <p className="text-sm text-gray-600">Practice speaking Spanish with AI voice tutor • Tap to speak, get instant feedback</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">{user?.email}</span>
          <button
            onClick={handleSignOut}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Connection Status */}
      {wsError && (
        <div className="bg-red-100 border-b border-red-400 text-red-700 px-6 py-3">
          <p className="text-sm">⚠️ {wsError}</p>
        </div>
      )}

      {/* Conversation Area */}
      <div className="flex-1 flex flex-col overflow-hidden bg-white mx-6 my-4 rounded-lg shadow-lg">
        <ConversationView
          messages={messages}
          isAITalking={isAITalking}
          streamingMessage={streamingMessage}
        />

        {/* Voice Button Area */}
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <VoiceButton
            onAudioData={handleAudioData}
            onRecordingStart={handleRecordingStart}
            onRecordingEnd={handleRecordingEnd}
            isConnected={isConnected}
          />
        </div>
      </div>
    </div>
  );
}
