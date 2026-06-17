import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Howl } from 'howler';

export default function ProjectModal({ project, onClose, isMuted = false }) {
  const panelRef = useRef(null);
  const overlayRef = useRef(null);
  const [typingSound, setTypingSound] = useState(null);

  // 1. Initialize audio ONLY on client mount to prevent weird cache/browser blocks
  useEffect(() => {
    const sound = new Howl({ 
      src: ["/sounds/typing.mp3"], 
      loop: true, 
      volume: 1.0,
      preload: true
    });
    setTypingSound(sound);

    // Cleanup: Destroy the audio instance when modal unmounts
    return () => {
      sound.unload(); 
    };
  }, []);

  useEffect(() => {
    // Wait until audio is loaded before starting animations
    if (!typingSound) return;

    document.body.style.overflow = 'hidden';
    
    // Ensure volume is maxed before playing
    typingSound.volume(1.0);

    const tl = gsap.timeline();

    // Cinematic Hologram Entrance
    tl.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.4 }, 0);
    tl.fromTo(panelRef.current, 
      { scale: 0.9, y: 30, opacity: 0, rotationX: -15 }, 
      { scale: 1, y: 0, opacity: 1, rotationX: 0, duration: 0.6, ease: "power4.out" },
      0
    );

    // Staggered Text Reveal
    const revealElements = panelRef.current.querySelectorAll('.reveal-item');
    tl.fromTo(revealElements,
      { opacity: 0, x: -10 },
      { 
        opacity: 1, 
        x: 0, 
        duration: 0.4, 
        stagger: 0.1, 
        ease: "power2.out",
        onStart: () => {
          if (!isMuted) {
            // Slight delay bypasses strict browser autoplay restrictions
            setTimeout(() => typingSound.play(), 50); 
          }
        },
        onComplete: () => {
          if (!isMuted) {
            typingSound.fade(1.0, 0, 400); 
            setTimeout(() => typingSound.pause(), 400);
          }
        }
      },
      "-=0.1" 
    );

    return () => {
      document.body.style.overflow = 'unset';
      typingSound.stop();
    };
  }, [typingSound, isMuted]);

  const handleClose = () => {
    if (typingSound) {
      typingSound.fade(typingSound.volume(), 0, 200); 
    }

    gsap.to(panelRef.current, { 
      scale: 0.95, y: 20, opacity: 0, duration: 0.3, ease: "power2.in",
      onComplete: () => {
        if (typingSound) typingSound.stop();
        onClose();
      }
    });
    gsap.to(overlayRef.current, { opacity: 0, duration: 0.3 });
  };

  return (
    <div ref={overlayRef} className="fixed inset-0 z-50 w-full h-full bg-black/60 backdrop-blur-md flex items-center justify-center p-4 perspective-1000">
      <div 
        ref={panelRef}
        className="w-full max-w-3xl bg-[#0a0a16]/80 border border-white/10 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] backdrop-blur-2xl max-h-[90vh] flex flex-col text-slate-100"
      >
        {/* Holographic Header Panel */}
        <div className="px-6 py-4 bg-white/5 border-b border-white/10 flex justify-between items-center">
          <div className="reveal-item">
            <span className="text-[10px] font-mono tracking-widest text-cyan-400 uppercase">{project.sector} system node</span>
            <h3 className="text-xl font-bold tracking-wide mt-0.5">{project.title}</h3>
          </div>
          <button 
            onClick={handleClose}
            className="reveal-item w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors duration-200"
          >
            ✕
          </button>
        </div>

        {/* Content Node Container */}
        <div className="p-6 overflow-y-auto space-y-6 text-sm leading-relaxed max-h-full">
          <div>
            <h4 className="reveal-item text-xs font-mono tracking-wider text-slate-400 uppercase mb-2">// Mission Objective</h4>
            <p className="reveal-item text-lg text-slate-200 font-light italic">"{project.tagline}"</p>
            <p className="reveal-item text-slate-400 mt-2">{project.description}</p>
          </div>

          {/* Tech Stack Modules */}
          <div>
            <h4 className="reveal-item text-xs font-mono tracking-wider text-slate-400 uppercase mb-3">// Architecture Dependencies</h4>
            <div className="flex flex-wrap gap-2">
              {project.tech.map((t, idx) => (
                <span key={idx} className="reveal-item px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded text-xs font-mono text-cyan-300">
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Core Architecture Matrix Features */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div className="reveal-item bg-white/5 p-4 rounded-xl border border-white/5">
              <h5 className="text-xs font-mono tracking-wider text-amber-400 uppercase mb-2">⚡ Critical Challenges</h5>
              <p className="text-xs text-slate-300">{project.challenges}</p>
            </div>
            <div className="reveal-item bg-white/5 p-4 rounded-xl border border-white/5">
              <h5 className="text-xs font-mono tracking-wider text-emerald-400 uppercase mb-2">✓ Resolution Systems</h5>
              <p className="text-xs text-slate-300">{project.solutions}</p>
            </div>
          </div>

          {/* External Navigation Command Core Links */}
          <div className="flex gap-4 pt-4 border-t border-white/5">
            <a 
              href={project.demoUrl} 
              target="_blank" 
              rel="noreferrer"
              className="reveal-item flex-1 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-center rounded-xl font-mono text-xs tracking-widest uppercase font-semibold transition-all shadow-[0_0_20px_rgba(6,182,212,0.3)]"
            >
              Access System Interface
            </a>
            <a 
              href={project.githubUrl} 
              target="_blank" 
              rel="noreferrer"
              className="reveal-item px-6 py-3 bg-white/5 border border-white/10 hover:bg-white/10 rounded-xl text-center font-mono text-xs tracking-widest uppercase transition-all"
            >
              Source Terminal
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}