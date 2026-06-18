import React, { useState, useEffect } from "react";
import { SECTORS, projectsData } from "../data/projects";
import ConstellationSector from "./ConstellationSector";
import { GalaxyScene } from "./3d/GalaxyScene";

export default function ProjectUniverse({
  arSequenceDone,
  isMuted,
  setIsMuted,
}) {
  const [activeSectorId, setActiveSectorId] = useState(null);
  const [showConstellation, setShowConstellation] = useState(false);

  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsReady(true);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  const playZoomSound = () => {
    if (isMuted) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(100, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 1.5);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.5);
    } catch (e) {}
  };

  const playExitSound = () => {
    if (isMuted) return;

    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(1000, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.6);

      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.6);
    } catch (e) {}
  };
  const handleGalaxyClick = (sectorId) => {
    playZoomSound();
    // playEnterSound();
    setActiveSectorId(sectorId);
    setShowConstellation(true);
  };

  const handleReturnToMacro = () => {
    playExitSound();
    setShowConstellation(false);
    setActiveSectorId(null);
  };

  return (
    <div className="absolute inset-0 w-full h-full bg-black z-10 overflow-hidden">
      {!isReady && (
        <div className="absolute inset-0 flex items-center justify-center z-[200]">
          <p className="text-cyan-500 font-mono text-xs uppercase tracking-[0.3em] animate-pulse drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]">
            Initializing Stellar Array...
          </p>
        </div>
      )}

      <div
        className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-out ${
          isReady ? "opacity-100" : "opacity-0"
        }`}
      >
        <div className="absolute inset-0 w-full h-full pointer-events-none z-[100] flex justify-end items-end pr-12 pb-32">
          <div className="animate-audio-float pointer-events-auto">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="bg-black/60 border border-cyan-500/30 text-cyan-400 hover:text-white px-4 py-2 font-mono text-xs uppercase tracking-widest rounded-sm backdrop-blur-md transition-colors shadow-[0_0_15px_rgba(6,182,212,0.2)]"
            >
              [ AUDIO: {isMuted ? "OFF" : "ON"} ]
            </button>
          </div>
        </div>

        <style>{`
          @keyframes audioFloat {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-8px); }
          }
          .animate-audio-float {
            animation: audioFloat 5s ease-in-out infinite;
          }
        `}</style>

        {showConstellation && activeSectorId && (
          <div className="absolute inset-0 w-full h-full z-50 pointer-events-auto">
            <ConstellationSector
              sector={SECTORS[activeSectorId.toUpperCase()]}
              projects={projectsData.filter((p) => p.sector === activeSectorId)}
              onBack={handleReturnToMacro}
              isMuted={isMuted}
            />
          </div>
        )}

        <div
          className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${showConstellation ? "opacity-0 pointer-events-none" : "opacity-100 pointer-events-auto"}`}
        >
          <GalaxyScene onSectorClick={handleGalaxyClick} />

          <div className="absolute top-24 left-1/2 -translate-x-1/2 text-center z-40 pointer-events-none">
            <h1 className="text-3xl font-mono text-white tracking-[0.5em] uppercase drop-shadow-[0_0_10px_#fff]">
              Sector Scan
            </h1>
            <p className="text-cyan-400 font-mono text-xs mt-2 tracking-widest uppercase">
              Select a 3D Galaxy Array
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
