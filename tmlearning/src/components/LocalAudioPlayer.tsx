import React, { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';

interface LocalAudioPlayerProps {
  isActive?: boolean;
  src: string;
  startSeconds?: number;
  loopStartSeconds?: number;
}

export const LocalAudioPlayer: React.FC<LocalAudioPlayerProps> = ({ 
  isActive = false, 
  src, 
  startSeconds = 0,
  loopStartSeconds = 0
}) => {
  const { isMuted, musicVolume } = useGameStore();
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = isMuted ? 0 : musicVolume;

    if (isActive && !isMuted) {
      // If it's paused or hasn't started, play it
      if (audio.paused) {
        if (audio.currentTime === 0) {
          audio.currentTime = startSeconds;
        }
        audio.play().catch(e => console.log("Audio autoplay prevented:", e));
      }
    } else {
      audio.pause();
    }
  }, [isActive, isMuted, musicVolume, startSeconds]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      // If we reach the end of the audio, loop back to loopStartSeconds
      // We use a small buffer (0.5s) to ensure it triggers before the actual end if needed,
      // but native 'ended' event is better for exact end.
    };

    const handleEnded = () => {
      audio.currentTime = loopStartSeconds;
      audio.play().catch(e => console.log("Audio loop play prevented:", e));
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [loopStartSeconds]);

  // Handle first interaction for autoplay policy
  useEffect(() => {
    const handleFirstInteraction = () => {
      const audio = audioRef.current;
      if (audio && isActive && !isMuted && audio.paused) {
        if (audio.currentTime === 0) {
          audio.currentTime = startSeconds;
        }
        audio.play().catch(e => console.log("Audio play prevented:", e));
      }
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
    };

    document.addEventListener('click', handleFirstInteraction);
    document.addEventListener('keydown', handleFirstInteraction);

    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [isActive, isMuted, startSeconds]);

  return (
    <audio 
      ref={audioRef} 
      src={src} 
      preload="auto"
      className="hidden"
    />
  );
};
