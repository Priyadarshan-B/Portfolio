import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export default function FloatingPlanet({ project, onClick, isTargeted }) {
  const orbitRef = useRef(null);
  const planetRef = useRef(null);

  useEffect(() => {
    if (isTargeted) {
      gsap.getTweensOf(orbitRef.current).forEach(t => t.pause());
      return;
    }
    const orbitSpeed = project.speed || 40;
    const orbitTween = gsap.to(orbitRef.current, { rotation: 360, duration: orbitSpeed, repeat: -1, ease: "none" });
    const planetTween = gsap.to(planetRef.current, { rotation: -360, duration: orbitSpeed, repeat: -1, ease: "none" });
    return () => { orbitTween.kill(); planetTween.kill(); };
  }, [project, isTargeted]);

  const getPlanetStyle = () => {
    return 'bg-[radial-gradient(circle_at_30%_30%,_#3b82f6,_#1e3a8a_60%,_#020617)] shadow-[inset_-10px_-10px_20px_rgba(0,0,0,0.8),_0_0_20px_rgba(59,130,246,0.4)]';
  };

  return (
    <div 
      ref={orbitRef} 
      className="absolute top-1/2 left-1/2 origin-center transform -translate-x-1/2 -translate-y-1/2 pointer-events-none"
      style={{ width: project.orbitRadius, height: project.orbitRadius }}
    >
      <div ref={planetRef} className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-auto cursor-crosshair group flex items-center justify-center">
        
        <div 
          onClick={() => onClick(project)}
          className={`rounded-full relative transition-all duration-300 z-10 ${getPlanetStyle()} ${isTargeted ? 'scale-110 brightness-150' : 'hover:scale-110'}`}
          style={{ width: '55px', height: '55px' }}
        >
          <div className="absolute inset-0 rounded-full border border-white/20 mix-blend-overlay"></div>
        </div>

        {/* NEW High-Tech Target Lock */}
        {isTargeted && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20 animate-lock-snap">
            {/* Hexagon Bracket */}
            <div className="w-24 h-24 absolute border-2 border-cyan-400 opacity-90 shadow-[0_0_15px_#22d3ee]" style={{ clipPath: 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)' }}></div>
            {/* Rotating Data Ring */}
            <div className="w-20 h-20 absolute border-[2px] border-dashed border-cyan-200 rounded-full animate-[spin_4s_linear_infinite]"></div>
            {/* Crosshairs */}
            <div className="w-32 h-[1px] absolute bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80"></div>
            <div className="h-32 w-[1px] absolute bg-gradient-to-b from-transparent via-cyan-400 to-transparent opacity-80"></div>
          </div>
        )}
      </div>
    </div>
  );
}