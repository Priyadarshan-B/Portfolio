import React, { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Howl, Howler } from "howler";
import SpaceLoader from "../components/SpaceLoader";
import GalaxyBackground from "../components/GalaxyBackground";
import ProjectUniverse from "../components/ProjectUniverse";
import { gsap } from "gsap";

export default function ProjectsPage() {
  const [loading, setLoading] = useState(true);
  const [arInitializing, setArInitializing] = useState(false);
  const [arSequenceDone, setArSequenceDone] = useState(false);

  const [sysInt, setSysInt] = useState(85);
  const [rad, setRad] = useState(0.02);
  const [syncRate, setSyncRate] = useState(99.9);
  const [statusBlocks, setStatusBlocks] = useState([true, true, false]);
  const [uplink, setUplink] = useState(10.1);
  const [hexCode, setHexCode] = useState("A1B2");

  useEffect(() => {
    const interval = setInterval(() => {
      setSysInt(Math.floor(Math.random() * (98 - 82 + 1) + 82));

      setRad((Math.random() * (0.05 - 0.01) + 0.01).toFixed(2));

      setSyncRate((Math.random() * (99.9 - 98.0) + 98.0).toFixed(1));
      setUplink((Math.random() * (11.8 - 9.2) + 9.2).toFixed(2));

      setHexCode(
        Math.floor(Math.random() * 65535)
          .toString(16)
          .toUpperCase()
          .padStart(4, "0"),
      );

      setStatusBlocks([
        Math.random() > 0.3,
        Math.random() > 0.3,
        Math.random() > 0.5,
      ]);
    }, 800);

    return () => clearInterval(interval);
  }, []);

  // GLOBAL AUDIO STATE
  const [isMuted, setIsMuted] = useState(false);

  const navigate = useNavigate();
  const helmetRef = useRef(null);

  // --- ADD THIS WITH YOUR OTHER REFS ---
  const typingAudioRef = useRef(null);

  // --- ADD THIS ALONGSIDE YOUR OTHER USEEFFECTS ---
  useEffect(() => {
    // Initialize typing sound securely
    typingAudioRef.current = new Howl({
      src: ["/sounds/typing.mp3"],
      volume: 0.07,
      loop: true,
    });

    return () => {
      if (typingAudioRef.current) {
        typingAudioRef.current.unload();
      }
    };
  }, []);

  // Play or stop typing sound based on AR state
  useEffect(() => {
    if (arInitializing && !isMuted) {
      typingAudioRef.current?.play();
    } else {
      typingAudioRef.current?.stop();
    }
  }, [arInitializing, isMuted]);

  // --- AUDIO INITIALIZATION ---
  const bgAudio = useMemo(
    () => ({
      ambient: new Howl({
        src: ["/sounds/space_ambient.mp3"],
        loop: true,
        volume: 0,
        rate: 0.7
      }),
      breathe: new Howl({
        src: ["/sounds/breathe.mp3"],
        loop: true,
        volume: 0,
        rate: 0.7
      }),
    }),
    [],
  );

  useEffect(() => {
    Howler.mute(isMuted);
  }, [isMuted]);

  useEffect(() => {
    if (arSequenceDone) {
      bgAudio.ambient.play();
      bgAudio.breathe.play();
      bgAudio.ambient.fade(0, 0.2, 4000);
      bgAudio.breathe.fade(0, 0.1, 4000);
    }
    return () => {
      bgAudio.ambient.stop();
      bgAudio.breathe.stop();
    };
  }, [arSequenceDone, bgAudio]);

  // Dynamic Telemetry States
  const [time, setTime] = useState(new Date());
  const [o2Level, setO2Level] = useState(99.9);
  const [pitch, setPitch] = useState(2.4);
  const [yaw, setYaw] = useState(-0.8);
  const [pos, setPos] = useState({ x: 8420, y: 842 });

  // Real-time loop
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
      if (arSequenceDone) {
        setO2Level((prev) => +(prev - 0.01).toFixed(2));
        setPitch(+(Math.random() * 4 - 2).toFixed(1));
        setYaw(+(Math.random() * 4 - 2).toFixed(1));
        setPos((p) => ({
          x: p.x + Math.floor(Math.random() * 3 - 1),
          y: p.y + Math.floor(Math.random() * 3 - 1),
        }));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [arSequenceDone]);

  // ZERO-G HELMET FLOAT
  useEffect(() => {
    if (arSequenceDone) {
      gsap.to(helmetRef.current, {
        y: 20,
        x: 5,
        rotation: 0.5,
        duration: 6,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      });
    }
  }, [arSequenceDone]);

  const handleLaunchComplete = () => {
    setLoading(false);
    setArInitializing(true);
    setTimeout(() => {
      setArInitializing(false);
      setArSequenceDone(true);
    }, 4000);
  };

  return (
    <div className="relative w-full min-h-screen bg-[#000] text-white overflow-hidden select-none font-sans">
      {/* FLOATING HELMET WRAPPER */}
      {!loading && (
        <div
          ref={helmetRef}
          className={`absolute inset-0 z-[90] pointer-events-none transform-gpu transition-opacity duration-500 ${arInitializing ? "opacity-70 animate-[pulse_0.2s_ease-in-out_infinite]" : "opacity-100"}`}
        >
          <div className="absolute inset-0 helmet-visor opacity-90"></div>

          <div className="absolute inset-0 p-12 lg:p-16 font-mono text-cyan-400/90 text-[10px] tracking-[0.2em] uppercase flex flex-col justify-between">
            {/* --- TOP ROW --- */}
            <div className="flex justify-between items-start">
              <div className="flex flex-col gap-1.5 drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]">
                <span className="flex items-center gap-2">
                  <div
                    className={`w-2 h-2 rounded-full animate-pulse shadow-[0_0_10px_#34d399] ${o2Level > 90 ? "bg-emerald-400" : "bg-amber-400"}`}
                  ></div>
                  O2 Reserve: {o2Level.toFixed(1)}%
                </span>
                <span>Suit Press: Nominal</span>
                <span>Core Temp: 22.4°C</span>
                <span className="mt-2 text-amber-300 font-bold tracking-[0.4em] drop-shadow-[0_0_10px_#f59e0b]">
                  PILOT: PRIYAN // AUTH_OK
                </span>
              </div>

              <div className="flex flex-col items-end gap-2 pointer-events-auto drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]">
                <button
                  onClick={() => navigate("/")}
                  className="text-cyan-400 hover:text-white font-mono text-xs border border-cyan-500/50 hover:bg-cyan-900/30 px-5 py-2 rounded-sm backdrop-blur-md transition-all uppercase tracking-widest flex items-center gap-2"
                >
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>{" "}
                  Abort Mission
                </button>
                <span className="mt-2 text-cyan-200 text-xs">
                  {time.toLocaleTimeString("en-US", { hour12: false })} UTC
                </span>
                <span>
                  {time.toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "2-digit",
                  })}
                </span>
              </div>
            </div>

            {/* --- LEFT MIDDLE: SYSTEM INTEGRITY & LOGS --- */}
            <div className="absolute left-12 lg:left-16 top-1/2 -translate-y-1/2 flex flex-col gap-4 drop-shadow-[0_0_5px_rgba(6,182,212,0.8)] pointer-events-none hidden md:flex">
              <div className="flex items-end gap-3">
                <div className="w-2 h-32 border border-cyan-500/50 p-[1px] flex flex-col justify-end bg-cyan-950/30 backdrop-blur-sm rounded-sm">
                  <div
                    className="w-full bg-cyan-400/80 rounded-sm shadow-[0_0_10px_#22d3ee] transition-all duration-700 ease-in-out"
                    style={{ height: `${sysInt}%` }}
                  ></div>
                </div>

                <div className="flex flex-col gap-1.5 text-[9px] text-cyan-500 font-mono">
                  <span className="text-cyan-300 transition-colors">
                    SYS.INT // {sysInt}%
                  </span>
                  <span>HULL // {sysInt > 85 ? "OPTIMAL" : "STABLE"}</span>
                  <span>RAD // {rad} mSv</span>

                  <div className="mt-1 flex gap-1">
                    <span
                      className={`w-1 h-1 transition-colors ${statusBlocks[0] ? "bg-cyan-400" : "bg-cyan-400/20"}`}
                    ></span>
                    <span
                      className={`w-1 h-1 transition-colors ${statusBlocks[1] ? "bg-cyan-400" : "bg-cyan-400/20"}`}
                    ></span>
                    <span
                      className={`w-1 h-1 transition-colors ${statusBlocks[2] ? "bg-cyan-400" : "bg-cyan-400/20"}`}
                    ></span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1 text-[8px] font-mono opacity-70 border-l border-cyan-500/30 pl-2">
                <span> INIT_SEQ_01... OK</span>
                <span> CALIBRATING... DONE</span>
                <span className="animate-pulse">SYNC_RATE... {syncRate}%</span>
              </div>
            </div>

            {/* --- RIGHT MIDDLE: RADAR & COMMS --- */}
            <div className="absolute right-12 lg:right-16 top-1/2 -translate-y-1/2 flex flex-col items-end gap-5 drop-shadow-[0_0_5px_rgba(6,182,212,0.8)] pointer-events-none text-right hidden md:flex">
              <div className="text-[9px] text-cyan-500 flex flex-col items-end gap-1 font-mono">
                <span className="text-cyan-300">
                  FREQ_BAND // X-KA{" "}
                  <span className="text-cyan-600 ml-1">[{hexCode}]</span>
                </span>

                <span>UPLINK // {uplink} Gbps</span>
              </div>

              {/* Animated Equalizer Waveform */}
              <div className="flex items-end gap-1 h-8">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1 bg-cyan-400/80 rounded-t-sm shadow-[0_0_5px_#22d3ee]"
                    style={{
                      height: `${Math.random() * 100}%`,
                      animation: `pulse ${0.5 + Math.random()}s infinite alternate`,
                    }}
                  ></div>
                ))}
              </div>

              {/* Localized Mini Radar */}
              <div className="w-16 h-16 border border-cyan-500/40 rounded-full relative flex items-center justify-center bg-cyan-950/20 backdrop-blur-md">
                <div className="absolute w-full h-[1px] bg-cyan-500/50"></div>
                <div className="absolute h-full w-[1px] bg-cyan-500/50"></div>
                <div className="absolute w-12 h-12 border border-dashed border-cyan-400/60 rounded-full animate-[spin_10s_linear_infinite_reverse]"></div>
                {/* Radar Target Blip */}
                <div className="w-2 h-2 bg-amber-400 rounded-full absolute top-3 right-3 animate-ping"></div>
              </div>
            </div>

            {/* --- BOTTOM ROW --- */}
            <div className="flex justify-between items-end">
              <div className="drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]">
                <div className="w-20 h-[1px] bg-cyan-500 mb-2"></div>
                <span>
                  POS: {pos.x} . {pos.y}
                </span>
                <br />
                <span className="text-cyan-600">ORBITAL DRIFT: 0.04°</span>
              </div>

              <div className="hidden md:flex flex-col items-center gap-1 drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]">
                <div className="flex gap-1 mb-1">
                  {[...Array(10)].map((_, i) => (
                    <div
                      key={i}
                      className={`w-3 h-1 ${i < 7 ? "bg-cyan-400" : "bg-cyan-900"} rounded-sm`}
                    ></div>
                  ))}
                </div>
                <span className="text-[9px] text-cyan-500">
                  THRUSTER OUTPUT // STABLE
                </span>
                <span className="text-[9px] text-cyan-500">
                  PITCH: {pitch > 0 ? "+" + pitch : pitch} | YAW:{" "}
                  {yaw > 0 ? "+" + yaw : yaw}
                </span>
              </div>

              <div className="text-right drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]">
                <div className="w-20 h-[1px] bg-cyan-500 ml-auto mb-2"></div>
                <span className="animate-pulse text-red-400 font-bold">
                  REC ●
                </span>
                <br />
                <span>LINK: SECURE</span>
              </div>
            </div>

            {/* --- CENTER RETICLE --- */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-30 flex items-center justify-center">
              <div className="w-[30vw] h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>
              <div className="absolute h-[30vh] w-[1px] bg-gradient-to-b from-transparent via-cyan-400 to-transparent"></div>
              <div className="absolute w-12 h-12 border border-dashed border-cyan-400 rounded-full animate-[spin_20s_linear_infinite]"></div>
            </div>
          </div>
        </div>
      )}

      {loading && (
        <div className="absolute inset-0 z-[80]">
          <SpaceLoader onComplete={handleLaunchComplete} />
        </div>
      )}

      {arInitializing && (
        <div className="absolute inset-0 z-[70] bg-[#020617]/80 backdrop-blur-md flex flex-col justify-center items-center font-mono text-cyan-400 text-sm pointer-events-none">
          {/* Main Terminal Box */}
          <div className="relative w-[500px] bg-black/80 border border-cyan-500/30 p-8 rounded-sm shadow-[0_0_40px_rgba(6,182,212,0.15)] overflow-hidden">
            {/* Top Header & Radar */}
            <div className="flex justify-between items-start mb-6 border-b border-cyan-500/30 pb-4">
              <div>
                <span className="text-[10px] text-cyan-500 tracking-[0.3em] uppercase">
                  Orbital Command // Boot Sequence
                </span>
                <div className="text-xs text-cyan-300/70 mt-1 animate-pulse">
                  UPLINK: SECURE
                </div>
              </div>
              {/* Spinning Radar Blip */}
              <div className="w-8 h-8 border border-cyan-500/50 rounded-full relative flex items-center justify-center">
                <div className="absolute w-full h-[1px] bg-cyan-500/30"></div>
                <div className="absolute h-full w-[1px] bg-cyan-500/30"></div>
                <div className="w-full h-full border border-dashed border-cyan-400 rounded-full animate-[spin_3s_linear_infinite]"></div>
              </div>
            </div>

            {/* Core Content: Text & Telemetry */}
            <div className="flex gap-8">
              {/* Left Column: Typing Text */}
              <div className="flex-1 space-y-2">
                <p className="animate-typing overflow-hidden whitespace-nowrap border-r-2 border-cyan-400 w-0 text-cyan-300">
                  EDITH Protocol Initiated...
                </p>
                <p
                  className="animate-typing overflow-hidden whitespace-nowrap border-r-2 border-cyan-400 w-0 text-cyan-300"
                  style={{ animationDelay: "1s" }}
                >
                  Loading Visor Subroutines...
                </p>
                <p
                  className="animate-typing overflow-hidden whitespace-nowrap border-r-2 border-cyan-400 w-0 text-cyan-300"
                  style={{ animationDelay: "2s" }}
                >
                  Calibrating Neural Interfaces...
                </p>
                <p
                  className="animate-typing overflow-hidden whitespace-nowrap border-r-2 border-amber-400 text-amber-400 w-0 drop-shadow-[0_0_8px_#f59e0b]"
                  style={{ animationDelay: "3s" }}
                >
                  Auth Success. Welcome, Priyan.
                </p>
              </div>

              {/* Right Column: Flashing Telemetry Specs */}
              <div className="w-24 border-l border-cyan-500/30 pl-4 flex flex-col justify-between text-[9px] text-cyan-500/60 tracking-widest">
                <div className="animate-pulse">
                  SYS.CORE
                  <br />
                  <span className="text-cyan-300">ONLINE</span>
                </div>
                <div
                  className="animate-pulse"
                  style={{ animationDelay: "0.4s" }}
                >
                  NAV.COM
                  <br />
                  <span className="text-cyan-300">LOCKED</span>
                </div>
                <div
                  className="animate-pulse"
                  style={{ animationDelay: "0.8s" }}
                >
                  LIFE.SUP
                  <br />
                  <span className="text-cyan-300">STABLE</span>
                </div>
              </div>
            </div>

            {/* Bottom Loading Bar */}
            <div className="mt-8">
              <div className="flex justify-between text-[9px] text-cyan-500 mb-2 tracking-widest">
                <span>SYSTEM_MEMORY_ALLOCATION</span>
                <span className="animate-pulse">99.9%</span>
              </div>
              <div className="w-full h-[2px] bg-cyan-950/50 rounded overflow-hidden">
                <div className="h-full bg-cyan-400 shadow-[0_0_10px_#22d3ee] animate-boot-progress"></div>
              </div>
            </div>

            {/* Holographic Scanline Overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/5 to-transparent animate-hud-scanline pointer-events-none"></div>
          </div>

          {/* Injecting the custom animations for this component */}
          <style>{`
            @keyframes boot-progress {
              0% { width: 0%; }
              20% { width: 30%; }
              40% { width: 45%; }
              60% { width: 80%; }
              80% { width: 95%; }
              100% { width: 100%; }
            }
            .animate-boot-progress {
              animation: boot-progress 4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
            }

            @keyframes hud-scanline {
              0% { transform: translateY(-100%); }
              100% { transform: translateY(100%); }
            }
            .animate-hud-scanline {
              animation: hud-scanline 3s linear infinite;
            }
          `}</style>
        </div>
      )}

      <div
        id="universe-container"
        className="transition-all duration-[2000ms] ease-[cubic-bezier(0.25,1,0.5,1)] origin-center absolute inset-0 z-[10]"
        style={{
          transform: arSequenceDone ? "scale(1)" : "scale(3)",
          opacity: arSequenceDone ? 1 : 0,
          filter: arSequenceDone ? "blur(0px)" : "blur(20px)",
        }}
      >
        <GalaxyBackground />
        <ProjectUniverse
          arSequenceDone={arSequenceDone}
          isMuted={isMuted}
          setIsMuted={setIsMuted}
        />
      </div>
    </div>
  );
}
