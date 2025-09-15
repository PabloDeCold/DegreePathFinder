import { useEffect, useState, useCallback } from "react";

interface CelebrationProps {
  isActive: boolean;
  onComplete?: () => void;
  duration?: number;
  intensity?: "low" | "medium" | "high";
}

interface Confetti {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rotation: number;
  rotationSpeed: number;
}

const colors = [
  '#FF6B6B', // Coral red
  '#4ECDC4', // Turquoise
  '#45B7D1', // Sky blue
  '#96CEB4', // Mint green
  '#FECA57', // Golden yellow
  '#FF9FF3', // Pink
  '#54A0FF', // Royal blue
  '#5F27CD', // Purple
];

export default function Celebration({ 
  isActive, 
  onComplete, 
  duration = 3000,
  intensity = "medium"
}: CelebrationProps) {
  const [confetti, setConfetti] = useState<Confetti[]>([]);
  const [animationId, setAnimationId] = useState<number | null>(null);

  const confettiCount = {
    low: 30,
    medium: 60,
    high: 100
  };

  const createConfetti = useCallback(() => {
    const count = confettiCount[intensity];
    const newConfetti: Confetti[] = [];

    for (let i = 0; i < count; i++) {
      newConfetti.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: -20,
        vx: (Math.random() - 0.5) * 4,
        vy: Math.random() * 3 + 2,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 8,
      });
    }

    return newConfetti;
  }, [intensity]);

  const animateConfetti = useCallback((confettiArray: Confetti[]) => {
    const updatedConfetti = confettiArray.map(piece => ({
      ...piece,
      x: piece.x + piece.vx,
      y: piece.y + piece.vy,
      vy: piece.vy + 0.1, // Gravity
      rotation: piece.rotation + piece.rotationSpeed,
    })).filter(piece => piece.y < window.innerHeight + 50);

    setConfetti(updatedConfetti);

    if (updatedConfetti.length > 0) {
      const id = requestAnimationFrame(() => animateConfetti(updatedConfetti));
      setAnimationId(id);
    } else {
      setAnimationId(null);
      onComplete?.();
    }
  }, [onComplete]);

  useEffect(() => {
    if (isActive) {
      const newConfetti = createConfetti();
      setConfetti(newConfetti);
      
      // Start animation
      const id = requestAnimationFrame(() => animateConfetti(newConfetti));
      setAnimationId(id);

      // Auto-complete after duration
      const timer = setTimeout(() => {
        if (animationId) {
          cancelAnimationFrame(animationId);
        }
        setConfetti([]);
        setAnimationId(null);
        onComplete?.();
      }, duration);

      return () => {
        clearTimeout(timer);
        if (animationId) {
          cancelAnimationFrame(animationId);
        }
      };
    } else {
      // Clean up when not active
      if (animationId) {
        cancelAnimationFrame(animationId);
        setAnimationId(null);
      }
      setConfetti([]);
    }
  }, [isActive, createConfetti, animateConfetti, duration, animationId, onComplete]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
    };
  }, [animationId]);

  if (!isActive || confetti.length === 0) {
    return null;
  }

  return (
    <div 
      className="fixed inset-0 pointer-events-none z-[9999] overflow-hidden"
      data-testid="celebration-confetti"
      aria-hidden="true"
    >
      {confetti.map((piece) => (
        <div
          key={piece.id}
          className="absolute"
          style={{
            left: piece.x,
            top: piece.y,
            width: piece.size,
            height: piece.size,
            backgroundColor: piece.color,
            borderRadius: Math.random() > 0.5 ? '50%' : '0%',
            transform: `rotate(${piece.rotation}deg)`,
            opacity: 0.8,
          }}
        />
      ))}
    </div>
  );
}