import React, { useState, useEffect, useRef, useMemo } from "react";
import { gsap } from "gsap";
import { Howl, Howler } from "howler";
import HologramHUD from "./HologramHUD";

const CONSTELLATION_COORDS = {
  1: { x: 30, y: 40 },
  10: { x: 70, y: 60 },
  2: { x: 20, y: 50 },
  3: { x: 50, y: 30 },
  8: { x: 80, y: 60 },
  4: { x: 35, y: 65 },
  5: { x: 65, y: 35 },
  6: { x: 25, y: 30 },
  7: { x: 50, y: 70 },
  9: { x: 75, y: 40 },
};

const SFX = {
  locked: new Howl({
    src: ["/sounds/target_locked.mp3"],
    volume: 0.8,
  }),
  connection: new Howl({
    src: ["/sounds/connection.mp3"],
    volume: 0.7,
    loop: true,
  }),
};

export default function ConstellationSector({
  sector,
  projects,
  onBack,
  isMuted,
}) {
  const [activeProject, setActiveProject] = useState(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [targetingProjectId, setTargetingProjectId] = useState(null);

  const containerRef = useRef(null);
  const lineRef = useRef(null);
  const uiFloatRef = useRef(null);

  // GLOBAL MUTE SYNC
  useEffect(() => {
    Howler.mute(isMuted);
  }, [isMuted]);

  const bgStars = useMemo(
    () =>
      [...Array(150)].map(() => ({
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 2 + 1,
        duration: 2 + Math.random() * 4,
        delay: Math.random() * 5,
      })),
    [],
  );

  const mappedProjects = useMemo(() => {
    return projects.map((p) => ({
      ...p,
      cx: CONSTELLATION_COORDS[p.id]?.x || 50,
      cy: CONSTELLATION_COORDS[p.id]?.y || 50,
    }));
  }, [projects]);

  const polylinePoints = mappedProjects
    .map((p) => `${p.cx * 10},${p.cy * 10}`)
    .join(" ");

  const triggerScanSequence = () => {
    setIsScanning(true);

    if (!isMuted) {
      SFX.connection.volume(0.7);
      SFX.connection.stop();
      SFX.connection.play();
    }

    const tl = gsap.timeline({
      onComplete: () => {
        setIsScanning(false);
        setIsRevealed(true);
      },
    });

    const length = lineRef.current.getTotalLength();

    tl.fromTo(
      lineRef.current,
      {
        strokeDasharray: length,
        strokeDashoffset: length,
        opacity: 0,
      },
      {
        strokeDashoffset: 0,
        opacity: 1,
        duration: 2.5,
        ease: "power2.inOut",
      },
    );
    tl.call(
      () => {
        SFX.connection.stop();
      },
      [],
      2,
    );
    tl.to(
      ".project-star",
      {
        scale: 1.8,
        backgroundColor: "#22d3ee",
        boxShadow: "0 0 20px #22d3ee, 0 0 40px #fff",
        duration: 1,
        stagger: 0.2,
        ease: "back.out(2)",
      },
      "-=2",
    );
  };

  useEffect(() => {
    gsap.fromTo(
      containerRef.current,
      { opacity: 0, scale: 0.8 },
      { opacity: 1, scale: 1, duration: 1.5, ease: "power3.out" },
    );

    gsap.to(uiFloatRef.current, {
      y: 15,
      x: 5,
      rotation: 0.5,
      duration: 5,
      ease: "sine.inOut",
      yoyo: true,
      repeat: -1,
    });

    const timer = setTimeout(() => {
      triggerScanSequence();
    }, 1500);

    return () => {
      clearTimeout(timer);
      SFX.locked.stop();
      // SFX.connection.stop();
    };
  }, []);

  const handleProjectClick = (project) => {
    if (!isRevealed || targetingProjectId) return;

    setTargetingProjectId(project.id);

    // Play Target Locked High-Quality Sound
    SFX.locked.play();

    setTimeout(() => {
      setTargetingProjectId(null);
      setActiveProject(project);
    }, 1000);
  };

  const handleCloseHUD = () => {
    setActiveProject(null);
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 w-full h-full flex items-center justify-center bg-black overflow-hidden z-40"
    >
      <div
        className={`absolute inset-0 opacity-30 bg-gradient-to-br ${sector.color} mix-blend-screen`}
      ></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_#000_100%)] opacity-90 z-0"></div>

      {/* --- UNIFIED FLOATING UI WRAPPER --- */}
      <div
        ref={uiFloatRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-50"
      >
        {/* LEFT NAVBAR */}
        <div className="absolute top-[25%] left-12 pointer-events-auto ">
          <button
            onClick={onBack}
            className="px-6 py-2 bg-white/5 border border-white/20 text-slate-300 font-mono text-xs uppercase tracking-widest hover:bg-white/10 hover:text-white hover:border-white/40 transition-all duration-300 rounded backdrop-blur-md shadow-[0_4_30px_rgba(0,0,0,0.1)] hover:shadow-[0_0_15px_rgba(255,255,255,0.2)]"
          >
            &lt; Return to Map
          </button>
        </div>

        {/* RIGHT SIDE: AUTO SCAN STATUS INDICATOR */}
        <div className="absolute top-[25%] right-12 flex flex-col items-end gap-2 pointer-events-auto">
          {!isRevealed && !isScanning && (
            <p className="text-amber-400 font-mono text-[10px] uppercase tracking-widest animate-pulse drop-shadow-[0_0_5px_#fbbf24]">
              Calibrating Sensors...
            </p>
          )}
          {isScanning && (
            <p className="text-cyan-400 font-mono text-[10px] uppercase tracking-widest animate-pulse drop-shadow-[0_0_5px_#22d3ee]">
              Anomalies Detected
            </p>
          )}

          <div
            className={`px-8 py-3 border font-mono text-xs uppercase tracking-widest transition-all duration-500 rounded backdrop-blur-md flex items-center gap-3 
              ${
                isRevealed
                  ? "bg-emerald-900/40 border-emerald-500/50 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                  : isScanning
                    ? "bg-cyan-900/40 border-cyan-500 text-cyan-300 shadow-[0_0_20px_rgba(6,182,212,0.4)]"
                    : "bg-amber-900/40 border-amber-500 text-amber-400"
              }`}
          >
            {isScanning ? (
              <svg
                className="animate-spin h-4 w-4 text-cyan-400"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            ) : (
              <span
                className={`w-2 h-2 rounded-full ${isRevealed ? "bg-emerald-400" : "bg-amber-500 animate-pulse"}`}
              ></span>
            )}
            {!isRevealed && !isScanning
              ? "Initializing..."
              : isScanning
                ? "Scanning Sector..."
                : "Scan Complete"}
          </div>
        </div>

        {/* --- USER ACTION PROMPT (Awaiting Command) --- */}
        {isRevealed && !isScanning && !targetingProjectId && !activeProject && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 pointer-events-none flex flex-col items-center animate-pulse">
            <div className="bg-[#030e1c]/80 border-t border-b border-cyan-500/50 px-8 py-3 backdrop-blur-md flex items-center gap-4 shadow-[0_0_20px_rgba(6,182,212,0.2)]">
              {/* Sci-Fi Brackets Left */}
              <div className="flex gap-1">
                <span className="w-1 h-3 bg-cyan-400"></span>
                <span className="w-1 h-3 bg-cyan-400 opacity-50"></span>
              </div>

              <p className="font-mono text-cyan-100 text-[10px] sm:text-xs uppercase tracking-[0.3em] drop-shadow-[0_0_5px_#22d3ee]">
                Awaiting Command: Select a Stellar Node to Extract Data
              </p>

              {/* Sci-Fi Brackets Right */}
              <div className="flex gap-1">
                <span className="w-1 h-3 bg-cyan-400 opacity-50"></span>
                <span className="w-1 h-3 bg-cyan-400"></span>
              </div>
            </div>
          </div>
        )}

        {/* TARGET LOCKED TEXT OVERLAY */}
        {targetingProjectId && (
          <div className="absolute top-[20%] left-1/2 -translate-x-1/2 pointer-events-none">
            <div className="bg-black/80 border border-cyan-500/50 px-6 py-3 rounded backdrop-blur-md flex items-center gap-3 shadow-[0_0_25px_rgba(6,182,212,0.3)] animate-pulse">
              <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
              <p className="font-mono text-cyan-300 text-xs uppercase tracking-[0.3em]">
                Target Locked • Loading Data...
              </p>
            </div>
          </div>
        )}
      </div>

      {/* BACKGROUND STARS */}
      {bgStars.map((star, i) => (
        <div
          key={`bg-${i}`}
          className="absolute bg-white rounded-full opacity-60 pointer-events-none z-10"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animation: `twinkle ${star.duration}s ease-in-out infinite ${star.delay}s`,
          }}
        ></div>
      ))}

      {/* SVG CONNECTING LINE */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-20"
        preserveAspectRatio="none"
        viewBox="0 0 1000 1000"
      >
        <polyline
          ref={lineRef}
          points={polylinePoints}
          fill="none"
          stroke="#22d3ee"
          strokeWidth="2"
          className="drop-shadow-[0_0_10px_#22d3ee]"
          style={{ opacity: 0 }}
        />
      </svg>

      {/* PROJECT STARS */}
      {mappedProjects.map((project, index) => {
        const isTargeted = targetingProjectId === project.id;

        return (
          <div
            key={project.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 z-30 group"
            style={{ left: `${project.cx}%`, top: `${project.cy}%` }}
          >
            <div
              onClick={() => handleProjectClick(project)}
              className={`rounded-full transition-all duration-300 
                ${isRevealed ? "cursor-crosshair project-star w-3 h-3 bg-white hover:scale-150" : "w-2 h-2 bg-white/80 animate-pulse pointer-events-none"}
                ${isTargeted ? "scale-[2.5] bg-white shadow-[0_0_30px_#fff]" : ""}
              `}
            ></div>

            <div
              className="absolute top-5 left-1/2 -translate-x-1/2 whitespace-nowrap text-center pointer-events-none transition-all duration-700"
              style={{
                opacity: isRevealed && !isScanning ? 1 : 0,
                transform:
                  isRevealed && !isScanning
                    ? "translateY(0)"
                    : "translateY(-10px)",
                transitionDelay: `${index * 0.1}s`,
              }}
            >
              <p className="text-[10px] font-mono text-cyan-100 uppercase tracking-widest drop-shadow-[0_0_5px_#000] bg-[#030e1c]/80 px-3 py-1 rounded border border-cyan-500/50 backdrop-blur-md">
                {project.title}
              </p>
            </div>

            {isTargeted && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-40">
                <div
                  className="w-16 h-16 absolute border-2 border-cyan-400 opacity-90 shadow-[0_0_15px_#22d3ee]"
                  style={{
                    clipPath:
                      "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
                  }}
                ></div>
                <div className="w-12 h-12 absolute border-[2px] border-dashed border-cyan-200 rounded-full animate-[spin_1s_linear_infinite]"></div>
                <div className="w-24 h-[1px] absolute bg-cyan-400 opacity-60"></div>
                <div className="h-24 w-[1px] absolute bg-cyan-400 opacity-60"></div>
              </div>
            )}
          </div>
        );
      })}

      {/* --- MODAL WITH FLOAT ANIMATION --- */}
      {activeProject && (
        <div className="absolute inset-0 z-50 pointer-events-auto animate-hud-float">
          <HologramHUD
            project={activeProject}
            isMuted={isMuted}
            onClose={handleCloseHUD}
          />
        </div>
      )}

      {/* --- CSS ANIMATIONS --- */}
      <style>{`
        @keyframes twinkle { 0%, 100% { opacity: 0.2; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.2); box-shadow: 0 0 8px rgba(255,255,255,0.8); } }
        @keyframes hudFloat { 0%, 100% { transform: translateY(0px) translateX(0px) rotate(0deg); } 50% { transform: translateY(12px) translateX(4px) rotate(0.5deg); } }
        .animate-hud-float { animation: hudFloat 6s ease-in-out infinite; }
      `}</style>
    </div>
  );
}
