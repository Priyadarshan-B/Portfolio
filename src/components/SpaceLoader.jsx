import React, { useEffect, useRef, useMemo } from "react";
import { gsap } from "gsap";
import { Howl } from "howler";

export default function SpaceLoader({ onComplete }) {
  const loaderRef = useRef(null);
  const shipRef = useRef(null);
  const glowRef = useRef(null);
  const warpLinesRef = useRef(null);
  const launchAudioRef = useRef(null);

  // // Initialize Audio with Howler
  // const launchAudio = useMemo(() => new Howl({
  //   src: ['/sounds/rocket_launch.mp3'],
  //   volume: 0,
  //   preload: true
  // }), []);

  useEffect(() => {
    launchAudioRef.current = new Howl({
      src: ['/sounds/rocket_launch.mp3'],
      volume: 0,
      preload: true
    });
    // 1. Initial Floating Engine State
    gsap.set(shipRef.current, { y: 0, scale: 1 });
    gsap.to(shipRef.current, {
      y: -12,
      duration: 1.8,
      repeat: -1,
      yoyo: true,
      ease: "power1.inOut",
    });

    gsap.to(glowRef.current, {
      opacity: 0.9,
      scale: 1.1,
      duration: 0.15,
      repeat: -1,
      yoyo: true,
    });

    return () => {
      if (launchAudioRef.current) {
        launchAudioRef.current.unload();
      }
    };
  }, []);

  const triggerLaunch = () => {
    // 1. Removed localStorage.setItem completely so it always plays
    
    // 2. Grab the audio instance from the ref
    const audio = launchAudioRef.current;
    
    if (audio) {
      // Smoothly fade in the launch sound
      audio.play();
      audio.fade(0, 0.8, 500);
    }

    const tl = gsap.timeline({
      onComplete: () => {
        if (audio) {
          // Fade audio out smoothly over 2 seconds into the next screen
          audio.fade(audio.volume(), 0, 2000);
          setTimeout(() => audio.stop(), 2000);
        }
        if (onComplete) onComplete();
      },
    });

    // 2. Physics Compression (Anticipation Drop)
    tl.to(shipRef.current, {
      y: 35,
      scaleY: 0.85,
      scaleX: 1.05,
      duration: 0.5,
      ease: "back.out(2)",
    });

    // 3. Engine Blast Ignition
    tl.to(
      glowRef.current,
      {
        scaleY: 3,
        scaleX: 2,
        duration: 0.2,
      },
      "-=0.1"
    );

    // 4. Screen Shaking Cam Mechanics
    tl.to(
      loaderRef.current,
      {
        x: () => Math.random() * 8 - 4,
        y: () => Math.random() * 8 - 4,
        duration: 0.05,
        repeat: 14,
        yoyo: true,
        ease: "none",
      },
      "-=0.1"
    );

    // 5. Warp Line Appearance
    tl.to(
      warpLinesRef.current,
      {
        opacity: 1,
        duration: 0.3,
      },
      "-=0.4"
    );

    // 6. Exponential Launch Ascent
    tl.to(
      shipRef.current,
      {
        y: -window.innerHeight - 300,
        scaleY: 1.8,
        scaleX: 0.7,
        duration: 1.2,
        ease: "power4.in",
      },
      "+=0.1"
    );

    // 7. Ultimate Universe Blend Out
    tl.to(
      loaderRef.current,
      {
        opacity: 0,
        backgroundColor: "#000000",
        duration: 0.6,
        ease: "power2.out",
      },
      "-=0.4"
    );
  };
  
  return (
    <div
      ref={loaderRef}
      className="fixed inset-0 w-full h-full bg-[#03030c] flex flex-col items-center justify-center overflow-hidden z-50"
    >
      {/* Warp Speed Lines Container */}
      <div
        ref={warpLinesRef}
        className="absolute inset-0 opacity-0 pointer-events-none mix-blend-screen"
      >
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute bg-gradient-to-b from-transparent via-cyan-400/40 to-transparent w-[1px] h-40 animate-warp"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 1.5}s`,
              animationDuration: `${0.3 + Math.random() * 0.4}s`,
            }}
          />
        ))}
      </div>

      {/* Cinematic Spacecraft */}
      <div
        ref={shipRef}
        className="relative z-10 flex flex-col items-center select-none"
      >
        {/* Side Boosters */}
        <div className="absolute bottom-8 left-[-20px] w-4 h-20 rounded-full bg-gradient-to-b from-gray-300 via-gray-500 to-gray-700 border border-white/10 shadow-lg z-0">
          <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-2 h-4 bg-orange-400 blur-sm opacity-70"></div>
        </div>

        <div className="absolute bottom-8 right-[-20px] w-4 h-20 rounded-full bg-gradient-to-b from-gray-300 via-gray-500 to-gray-700 border border-white/10 shadow-lg z-0">
          <div className="absolute bottom-[-6px] left-1/2 -translate-x-1/2 w-2 h-4 bg-orange-400 blur-sm opacity-70"></div>
        </div>

        {/* Main Rocket Body */}
        <div className="relative w-14 h-32 bg-gradient-to-b from-white via-slate-300 to-slate-700 rounded-t-[50%] rounded-b-xl border border-white/20 overflow-hidden shadow-[0_0_30px_rgba(255,255,255,0.1)] z-10">
          {/* Nose Cone */}
          <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[14px] border-r-[14px] border-b-[22px] border-l-transparent border-r-transparent border-b-slate-100"></div>

          {/* Cockpit */}
          <div className="absolute top-7 left-1/2 -translate-x-1/2 w-5 h-8 rounded-full bg-gradient-to-b from-cyan-200 to-cyan-500 shadow-[0_0_18px_#22d3ee] border border-cyan-100/40"></div>

          {/* Metallic Panel Lines */}
          <div className="absolute left-0 top-10 w-full h-[1px] bg-white/10"></div>
          <div className="absolute left-0 top-16 w-full h-[1px] bg-white/10"></div>
          <div className="absolute left-0 top-22 w-full h-[1px] bg-white/10"></div>

          {/* Logo Strip */}
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-cyan-300/70"></div>
        </div>

        {/* Rear Wings */}
        <div className="absolute bottom-10 left-[-30px] w-10 h-5 bg-gradient-to-r from-slate-600 to-slate-400 rotate-[-20deg] rounded-l-full shadow-md z-0"></div>
        <div className="absolute bottom-10 right-[-30px] w-10 h-5 bg-gradient-to-l from-slate-600 to-slate-400 rotate-[20deg] rounded-r-full shadow-md z-0"></div>

        {/* Vertical Fin */}
        {/* <div className="absolute top-5 w-3 h-8 bg-gradient-to-b from-slate-300 to-slate-600 clip-triangle z-20">  </div> */}

        {/* Main Engine Cluster */}
        <div className="relative flex flex-col items-center -mt-1 z-0">
          {/* Engine Nozzles */}
          <div className="flex gap-1 z-10">
            <div className="w-3 h-4 bg-gradient-to-b from-slate-500 to-slate-800 rounded-b-md"></div>
            <div className="w-4 h-5 bg-gradient-to-b from-slate-400 to-slate-900 rounded-b-md"></div>
            <div className="w-3 h-4 bg-gradient-to-b from-slate-500 to-slate-800 rounded-b-md"></div>
          </div>

          {/* Cinematic Engine Exhaust */}
          <div
            ref={glowRef}
            className="relative flex flex-col items-center origin-top -mt-2"
          >
            {/* Heat Aura */}
            <div className="absolute top-0 w-20 h-20 rounded-full bg-cyan-400/20 blur-2xl"></div>

            {/* White/Blue Plasma Core */}
            <div className="absolute top-0 w-3 h-10 rounded-b-full bg-gradient-to-b from-white via-cyan-200 to-sky-400 opacity-90 animate-core z-10"></div>

            {/* Main Fire */}
            <div className="w-8 h-16 rounded-b-full bg-gradient-to-b from-yellow-100 via-orange-300 via-orange-500 to-red-600 blur-[2px] animate-flame z-0"></div>

            {/* Outer Exhaust Glow */}
            <div className="absolute top-3 w-14 h-24 rounded-full bg-gradient-to-b from-cyan-400/30 via-orange-400/20 to-transparent blur-xl animate-exhaust z-0"></div>

            {/* Sparks */}
            {[...Array(12)].map((_, i) => (
              <span
                key={i}
                className="absolute top-10 w-[2px] h-3 rounded-full bg-orange-200 animate-spark mix-blend-screen"
                style={{
                  left: `${50 + (Math.random() * 40 - 20)}%`,
                  animationDelay: `${Math.random() * 0.5}s`,
                  animationDuration: `${0.3 + Math.random() * 0.3}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* UI Elements */}
 <div className="mt-20 text-center z-20">
        <h2 className="text-sm font-mono tracking-[0.5em] text-slate-400 uppercase mb-6 animate-pulse">
          All Systems Nominal
        </h2>

        <button
          onClick={triggerLaunch}
          className="px-8 py-3 bg-white/5 border border-white/10 rounded-full text-xs font-mono tracking-widest text-cyan-300 uppercase hover:bg-cyan-500/10 hover:border-cyan-400/40 transition-all duration-300 backdrop-blur-md shadow-[0_0_30px_rgba(0,0,0,0.5)] active:scale-95"
        >
          Ignite Main Engines
        </button>
      </div>

      {/* --- CUSTOM CSS ANIMATIONS --- */}
      <style>{`
        .clip-triangle {
          clip-path: polygon(50% 0%, 0% 100%, 100% 100%);
        }
        
        @keyframes warp {
          0% { transform: translateY(-100vh); opacity: 0; }
          50% { opacity: 1; }
          100% { transform: translateY(100vh); opacity: 0; }
        }
        .animate-warp {
          animation-name: warp;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
        }

        @keyframes core-flicker {
          0%, 100% { transform: scaleY(1); opacity: 0.9; }
          50% { transform: scaleY(1.1); opacity: 1; }
        }
        .animate-core {
          animation: core-flicker 0.1s infinite alternate;
        }

        @keyframes flame-flicker {
          0%, 100% { transform: scaleY(1) scaleX(1); opacity: 0.8; }
          25% { transform: scaleY(1.05) scaleX(0.95); opacity: 1; }
          75% { transform: scaleY(0.95) scaleX(1.05); opacity: 0.9; }
        }
        .animate-flame {
          animation: flame-flicker 0.15s infinite alternate;
        }

        @keyframes exhaust-pulse {
          0%, 100% { transform: scale(1); opacity: 0.5; }
          50% { transform: scale(1.1); opacity: 0.7; }
        }
        .animate-exhaust {
          animation: exhaust-pulse 1s infinite alternate;
        }

        @keyframes spark-shoot {
          0% { transform: translateY(0) scale(1); opacity: 1; }
          100% { transform: translateY(40px) scale(0); opacity: 0; }
        }
        .animate-spark {
          animation-name: spark-shoot;
          animation-timing-function: ease-out;
          animation-iteration-count: infinite;
        }
      `}</style>
    </div>
  );
}