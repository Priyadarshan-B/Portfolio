import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Howl, Howler } from 'howler'; // <-- Import Howler
import { projectImageArrays } from '../data/projects'; 

// PRELOAD TYPING SFX
const SFX = {
  typing: new Howl({ 
    src: ["/sounds/typing.mp3"], 
    volume: 0.5, 
    loop: true // Continuously loop until explicitly stopped
  }),
};

// Reusable Typewriter component
const TypewriterText = ({ text, delay = 0, speed = 20, className, isMuted }) => {
  const [content, setContent] = useState("");
  
  useEffect(() => {
    let index = 0;
    let timer;
    let soundId = null;

    const type = () => {
      // Start the typing sound on the very first character
      if (index === 0 && !isMuted) {
        soundId = SFX.typing.play();
      }

      if (index < text.length) {
        setContent(text.substring(0, index + 1));
        index++;
        timer = setTimeout(type, speed + Math.random() * 20);
      } else {
        // Stop this specific typing loop when text completes
        if (soundId !== null) {
          SFX.typing.stop(soundId);
        }
      }
    };

    const initialDelay = setTimeout(type, delay);

    return () => {
      clearTimeout(timer);
      clearTimeout(initialDelay);
      // Failsafe: Stop sound if the component is unmounted (e.g., user closes HUD early)
      if (soundId !== null) {
        SFX.typing.stop(soundId);
      }
    };
  }, [text, delay, speed, isMuted]);

  return <span className={className}>{content}</span>;
};

export default function HologramHUD({ project, onClose, isMuted }) {
  const containerRef = useRef(null);
  
  // Holographic Image Carousel State
  const [currentImg, setCurrentImg] = useState(0);
  const images = projectImageArrays[project.id] || [];

  // GLOBAL MUTE SYNC
  useEffect(() => {
    Howler.mute(isMuted);
  }, [isMuted]);

  useEffect(() => {
    gsap.fromTo(containerRef.current, 
      { scale: 0.9, opacity: 0, y: 50 },
      { scale: 1, opacity: 1, y: 0, duration: 0.5, ease: "back.out(1.2)" }
    );
  }, []);

  // Auto-play the image data stream
  useEffect(() => {
    if (images.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentImg((prev) => (prev + 1) % images.length);
    }, 3500); // Cycles every 3.5 seconds
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <>
      <div 
        className="fixed inset-0 z-[55] pointer-events-auto bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      ></div>
      
      <div className="absolute inset-0 z-[60] pointer-events-none flex items-center justify-center p-8">
        <div 
          ref={containerRef}
          className="pointer-events-auto w-[70%] max-w-[1000px] bg-[#030e1c]/90 border border-cyan-500/40 p-8 rounded-xl shadow-[0_0_50px_rgba(6,182,212,0.2)] relative overflow-hidden"
        >
          <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:100%_4px]"></div>

          <div className="flex justify-between items-center mb-6 border-b border-cyan-800 pb-4 relative z-10">
            <TypewriterText text={`PROJECT // ${project.title}`} className="text-3xl font-bold text-white tracking-widest uppercase" speed={50} isMuted={isMuted} />
            <button onClick={onClose} className="text-red-400 hover:text-white font-mono text-xs border border-red-500/30 hover:bg-red-500/20 px-3 py-1 uppercase transition-colors">
              Close
            </button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
            
            {/* Left Column: Image Stream & Links */}
            <div className="space-y-4">
              
              {/* --- HOLOGRAPHIC CAROUSEL --- */}
              <div className="w-full h-56 bg-cyan-950/50 border border-cyan-700/50 rounded flex items-center justify-center overflow-hidden relative group">
                
                {images.length > 0 ? (
                  <>
                    {/* The Images */}
                    {images.map((img, idx) => (
                      <img
                        key={idx}
                        src={img}
                        alt={`${project.title} screenshot ${idx + 1}`}
                        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
                          currentImg === idx ? "opacity-90 z-10" : "opacity-0 z-0"
                        }`}
                        // Optional: Add mix-blend-luminosity to make images look like pure blue holograms
                        // style={{ filter: 'brightness(1.1) contrast(1.2) sepia(1) hue-rotate(180deg) saturate(2)' }}
                      />
                    ))}

                    {/* Scanline Overlay over images */}
                    <div className="absolute inset-0 bg-cyan-500/20 mix-blend-overlay pointer-events-none z-20 animate-pulse"></div>

                    {/* UI Indicators (Dots) */}
                    <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-30">
                      {images.map((_, idx) => (
                        <button
                          key={idx}
                          onClick={() => setCurrentImg(idx)}
                          className={`w-2 h-2 rounded-full transition-all ${
                            currentImg === idx ? 'bg-cyan-400 scale-150 shadow-[0_0_8px_#22d3ee]' : 'bg-cyan-900 border border-cyan-500/50'
                          }`}
                        />
                      ))}
                    </div>

                    {/* Manual Override Controls (Visible on Hover) */}
                    <button 
                      onClick={() => setCurrentImg((prev) => (prev - 1 + images.length) % images.length)}
                      className="absolute left-2 top-1/2 -translate-y-1/2 z-30 text-cyan-400 bg-black/60 px-2 py-1 rounded border border-cyan-500/50 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-cyan-900/80"
                    >
                      &#9664;
                    </button>
                    <button 
                      onClick={() => setCurrentImg((prev) => (prev + 1) % images.length)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 z-30 text-cyan-400 bg-black/60 px-2 py-1 rounded border border-cyan-500/50 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-cyan-900/80"
                    >
                      &#9654;
                    </button>
                  </>
                ) : (
                  // Fallback if no images exist
                  <>
                    <div className="absolute inset-0 bg-cyan-500/10 animate-pulse"></div>
                    <TypewriterText text="[ ASSET STREAM OFFLINE ]" className="font-mono text-cyan-500 text-xs z-10" delay={500} isMuted={isMuted} />
                  </>
                )}
              </div>
              {/* --------------------------- */}

              <div className="flex gap-4">
                {project.liveLink && (
                  <a href={project.liveLink} target="_blank" rel="noreferrer" className="flex-1 py-2 text-center text-xs font-mono text-black bg-cyan-500 hover:bg-cyan-400 uppercase transition-colors shadow-[0_0_15px_rgba(6,182,212,0.4)]">
                    Live Demo
                  </a>
                )}
                {project.githubUrl && (
                  <a href={project.githubUrl} target="_blank" rel="noreferrer" className="flex-1 py-2 text-center text-xs font-mono text-cyan-400 border border-cyan-600 hover:bg-cyan-900/40 uppercase transition-colors">
                    Source
                  </a>
                )}
              </div>
            </div>

            {/* Right Column: Dynamic Text Content */}
            <div className="space-y-4">
              <div>
                <TypewriterText text="Executive Summary:" className="text-[10px] text-cyan-600 font-mono uppercase block mb-1" delay={200} isMuted={isMuted} />
                <TypewriterText text={project.description} className="text-cyan-100 font-mono text-sm leading-relaxed" delay={400} speed={10} isMuted={isMuted} />
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-cyan-900/50">
                <div>
                  <TypewriterText text="Challenge:" className="text-[10px] text-amber-500 font-mono uppercase block mb-1" delay={1500} isMuted={isMuted} />
                  <TypewriterText text={project.challenges || "Awaiting Data."} className="text-xs text-slate-300" delay={1700} speed={15} isMuted={isMuted} />
                </div>
                <div>
                  <TypewriterText text="Solution:" className="text-[10px] text-emerald-500 font-mono uppercase block mb-1" delay={2500} isMuted={isMuted} />
                  <TypewriterText text={project.solutions || "Awaiting Data."} className="text-xs text-slate-300" delay={2700} speed={15} isMuted={isMuted} />
                </div>
              </div>
              
              <div className="pt-4">
                <TypewriterText text="Tech Stack:" className="text-[10px] text-cyan-600 font-mono uppercase block mb-2" delay={3500} isMuted={isMuted} />
                <div className="flex flex-wrap gap-2">
                  {project.tech && project.tech.map((t, i) => (
                    <span 
                      key={i} 
                      className="px-2 py-1 border border-cyan-700/50 text-[10px] text-cyan-300 font-mono uppercase rounded-sm opacity-0 animate-[fade-in_0.5s_forwards]" 
                      style={{ animationDelay: `${3.8 + (i * 0.1)}s` }}
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <style>{`
        @keyframes fade-in { to { opacity: 1; } }
      `}</style>
    </>
  );
}