import React, { useEffect, useState, useRef, useMemo } from 'react';

export default function GalaxyBackground() {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const canvasRef = useRef({ x: 0, y: 0 });

  // DRASTICALLY REDUCED STARS: Down to 45 for a cleaner, calmer deep-space look
  const backgroundStars = useMemo(() => 
    [...Array(45)].map(() => ({
      size: `${Math.random() * 2 + 0.5}px`,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      duration: `${3 + Math.random() * 5}s`,
      delay: `${Math.random() * 5}s`
    })), 
  []);

  const shootingStars = useMemo(() => 
    [...Array(3)].map((_, i) => ({
      left: `${Math.random() * 80 + 10}%`,
      top: `${Math.random() * 40}%`,
      delay: `${i * 5 + Math.random() * 4}s`,
      duration: `${1.5 + Math.random()}s`
    })), 
  []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX - window.innerWidth / 2) / (window.innerWidth / 2);
      const y = (e.clientY - window.innerHeight / 2) / (window.innerHeight / 2);
      setMousePos({ x, y });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useEffect(() => {
    let frameId;
    const updateInterpolation = () => {
      canvasRef.current.x += (mousePos.x - canvasRef.current.x) * 0.005;
      canvasRef.current.y += (mousePos.y - canvasRef.current.y) * 0.005;
      
      const layers = document.querySelectorAll('.parallax-layer');
      layers.forEach((layer) => {
        const depth = parseFloat(layer.getAttribute('data-depth') || '1');
        const moveX = canvasRef.current.x * depth * 20;
        const moveY = canvasRef.current.y * depth * 20;
        layer.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
      });
      frameId = requestAnimationFrame(updateInterpolation);
    };
    frameId = requestAnimationFrame(updateInterpolation);
    return () => cancelAnimationFrame(frameId);
  }, [mousePos]);

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden bg-black z-0">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_0%,_#020208_80%,_#000_100%)] z-10 opacity-90"></div>
      
      <div className="parallax-layer absolute inset-[-10%] opacity-40 mix-blend-screen" data-depth="0.2" style={{ backgroundImage: `radial-gradient(circle at 30% 40%, rgba(30, 58, 138, 0.4) 0%, transparent 40%), radial-gradient(circle at 80% 60%, rgba(76, 29, 149, 0.3) 0%, transparent 50%)` }} />

      <div className="parallax-layer absolute inset-[-5%] opacity-70" data-depth="0.5">
        {backgroundStars.map((star, i) => (
          <div 
            key={i}
            className="absolute bg-white rounded-full opacity-50"
            style={{
              width: star.size, height: star.size,
              left: star.left, top: star.top,
              animation: `twinkle ${star.duration} ease-in-out infinite ${star.delay}`
            }}
          />
        ))}
      </div>

      <div className="parallax-layer absolute inset-0 z-20" data-depth="0.8">
        {shootingStars.map((star, i) => (
          <div 
            key={i}
            className="absolute bg-gradient-to-r from-transparent via-cyan-200/60 to-transparent w-[2px] h-[100px] -rotate-45 transform opacity-0 animate-shooting-star"
            style={{ left: star.left, top: star.top, animationDelay: star.delay, animationDuration: star.duration }}
          />
        ))}
      </div>

      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.2; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); box-shadow: 0 0 8px rgba(255,255,255,0.8); }
        }
      `}</style>
    </div>
  );
}