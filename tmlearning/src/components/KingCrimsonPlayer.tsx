import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { motion, AnimatePresence } from 'motion/react';

interface KingCrimsonPlayerProps {
  isActive: boolean;
  onStart: () => void;
  onEnd: () => void;
  startSeconds?: number;
}

export const KingCrimsonPlayer: React.FC<KingCrimsonPlayerProps> = ({ isActive, onStart, onEnd, startSeconds = 0 }) => {
  const { isMuted, sfxVolume } = useGameStore();
  const audioRef = useRef<HTMLAudioElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [showEffect, setShowEffect] = useState(false);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : sfxVolume;
    }
  }, [isMuted, sfxVolume]);

  useEffect(() => {
    if (isActive) {
      setShowEffect(true);
      onStart();
      
      if (audioRef.current) {
        audioRef.current.currentTime = startSeconds;
        audioRef.current.play().catch(e => console.log("Audio play prevented:", e));
      }

      // King Crimson effect is usually quick (time skip)
      // Let's make it last 10 seconds for the visual effect
      const timer = setTimeout(() => {
        setShowEffect(false);
        onEnd();
      }, 10000);

      return () => clearTimeout(timer);
    } else {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    }
  }, [isActive, onStart, onEnd]);

  // Handle first interaction for autoplay policy
  useEffect(() => {
    const handleFirstInteraction = () => {
      if (audioRef.current && isActive && !isMuted && audioRef.current.paused) {
        audioRef.current.currentTime = startSeconds;
        audioRef.current.play().catch(e => console.log("Audio play prevented:", e));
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
  }, [isActive, isMuted]);

  return (
    <>
      <audio 
        ref={audioRef} 
        src="/audio/timeerase.mp3" 
        preload="auto"
        className="hidden"
      />

      <AnimatePresence>
        {showEffect && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] pointer-events-none flex items-center justify-center overflow-hidden"
          >
            {/* Deep space background */}
            <motion.div 
              initial={{ opacity: 0, scale: 1.2 }}
              animate={{ opacity: 1, scale: 1, rotate: 5 }}
              exit={{ opacity: 0, scale: 1.1 }}
              transition={{ duration: 10, ease: "linear" }}
              className="absolute inset-0 bg-gradient-to-br from-[#0b0b1a] via-[#1a0b2e] to-[#000000]"
            />
            
            {/* Star particles */}
            <div className="absolute inset-0">
              {[...Array(50)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ 
                    opacity: 0, 
                    scale: 0,
                    x: (Math.random() - 0.5) * 100 + 'vw',
                    y: (Math.random() - 0.5) * 100 + 'vh'
                  }}
                  animate={{ 
                    opacity: [0, 1, 0],
                    scale: [0, Math.random() * 2 + 1, 0],
                    x: (Math.random() - 0.5) * 120 + 'vw',
                    y: (Math.random() - 0.5) * 120 + 'vh'
                  }}
                  transition={{ duration: Math.random() * 3 + 2, repeat: Infinity, delay: Math.random() * 2 }}
                  className="absolute w-1 h-1 bg-white rounded-full shadow-[0_0_8px_#fff]"
                />
              ))}
            </div>

            {/* Nebula clouds */}
            <motion.div 
              animate={{ 
                opacity: [0.3, 0.6, 0.3],
                scale: [1, 1.1, 1],
                rotate: [0, 10, 0]
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/30 via-indigo-900/20 to-transparent mix-blend-screen blur-3xl"
            />

            {/* Central "Skip" text */}
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: [0.5, 1.5, 1], opacity: [0, 1, 0] }}
              transition={{ duration: 1 }}
              className="relative z-10 text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-300 drop-shadow-[0_0_15px_rgba(168,85,247,0.8)]"
            >
              TIME ERASE
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
