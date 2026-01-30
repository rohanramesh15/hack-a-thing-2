import { useState, useCallback, useEffect } from 'react';
import { useAudioRecorder, float32ToPCM16Base64 } from '../hooks/useAudioRecorder';

interface VoiceButtonProps {
  onAudioData?: (audioBase64: string) => void;
  onRecordingStart?: () => void;
  onRecordingEnd?: () => void;
  isConnected: boolean;
}

export default function VoiceButton({
  onAudioData,
  onRecordingStart,
  onRecordingEnd,
  isConnected
}: VoiceButtonProps) {
  const { isRecording, startRecording, stopRecording, audioChunks, error } = useAudioRecorder();
  const [isPressed, setIsPressed] = useState(false);
  const [recordingStartTime, setRecordingStartTime] = useState<number | null>(null);

  // Send audio chunks when they're available
  useEffect(() => {
    if (audioChunks.length > 0 && isRecording && onAudioData) {
      const lastChunk = audioChunks[audioChunks.length - 1];
      const base64Audio = float32ToPCM16Base64(lastChunk);
      onAudioData(base64Audio);
    }
  }, [audioChunks, isRecording, onAudioData]);

  const handleClick = useCallback(async () => {
    if (!isConnected) return;

    if (isRecording) {
      // Calculate recording duration
      const duration = recordingStartTime ? Date.now() - recordingStartTime : 0;
      console.log(`Recording duration: ${duration}ms`);

      // Stop recording
      setIsPressed(false);
      stopRecording();
      setRecordingStartTime(null);

      // Wait a bit to ensure all audio chunks are sent
      // This prevents the "buffer too small" error
      await new Promise(resolve => setTimeout(resolve, 100));

      // Check minimum duration (OpenAI requires at least 100ms)
      if (duration < 200) {
        console.warn('Recording too short, but sending anyway');
      }

      if (onRecordingEnd) {
        onRecordingEnd();
      }
    } else {
      // Start recording
      setIsPressed(true);
      setRecordingStartTime(Date.now());
      await startRecording();
      if (onRecordingStart) {
        onRecordingStart();
      }
    }
  }, [isConnected, isRecording, recordingStartTime, startRecording, stopRecording, onRecordingStart, onRecordingEnd]);

  return (
    <div className="flex flex-col items-center gap-4">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">
          {error}
        </div>
      )}

      <button
        onClick={handleClick}
        disabled={!isConnected}
        className={`
          relative w-32 h-32 rounded-full transition-all duration-200
          ${isPressed
            ? 'bg-red-500 scale-95 shadow-inner'
            : 'bg-blue-500 hover:bg-blue-600 shadow-lg hover:shadow-xl'
          }
          ${!isConnected ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          active:scale-95
        `}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          {isRecording ? (
            <div className="flex flex-col items-center gap-2">
              <div className="w-6 h-6 bg-white rounded-full animate-pulse" />
              <span className="text-white text-sm font-medium">Tap to Stop</span>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <svg
                className="w-12 h-12 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
                />
              </svg>
              <span className="text-white text-sm font-medium">Tap to Speak</span>
            </div>
          )}
        </div>

        {isRecording && (
          <div className="absolute inset-0 rounded-full animate-ping bg-red-400 opacity-75" />
        )}
      </button>

      <div className="text-center text-gray-600 text-sm">
        {!isConnected && <p>Connecting to server...</p>}
        {isConnected && !isRecording && <p>Tap the button to start speaking</p>}
        {isRecording && <p>Speak for at least 1 second, then tap to stop</p>}
      </div>

      <div className="text-center text-gray-500 text-xs">
        Or press <kbd className="px-2 py-1 bg-gray-200 rounded">Tab</kbd> to interrupt
      </div>
    </div>
  );
}
