"use client";
import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import canvasConfetti from "canvas-confetti";

let sharedAudioCtx = null;
const playRetroSound = (type) => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === "suspended") sharedAudioCtx.resume();
    const ctx = sharedAudioCtx;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const currentTime = ctx.currentTime;
    if (type === "click") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, currentTime);
      gain.gain.setValueAtTime(0.05, currentTime);
      gain.gain.exponentialRampToValueAtTime(0.00001, currentTime + 0.08);
      osc.start();
      osc.stop(currentTime + 0.08);
    } else if (type === "tick") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, currentTime);
      gain.gain.setValueAtTime(0.03, currentTime);
      gain.gain.exponentialRampToValueAtTime(0.00001, currentTime + 0.05);
      osc.start();
      osc.stop(currentTime + 0.05);
    } else if (type === "unlock") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(150, currentTime);
      gain.gain.setValueAtTime(0.1, currentTime);
      gain.gain.exponentialRampToValueAtTime(0.00001, currentTime + 0.2);
      osc.start();
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.type = "triangle";
      osc2.frequency.setValueAtTime(523.25, currentTime);
      osc2.frequency.exponentialRampToValueAtTime(1046.5, currentTime + 0.3);
      gain2.gain.setValueAtTime(0.08, currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.00001, currentTime + 0.3);
      osc2.start();
      osc2.stop(currentTime + 0.3);
      osc.stop(currentTime + 0.2);
    }
  } catch (e) {
    // Audio Context fallback
  }
};

export default function BirthdayApp() {
  const [stage, setStage] = useState("EARLY_LOCK");
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState(false);
  const [showClue, setShowClue] = useState(false);
  const [attemptCount, setAttemptCount] = useState(0);

  // Define your custom clues here
  const firstClue = "Sharp gal rada😂😂 haujui hii😂😂try again bana";
  const finalClue = "Think of a very special date in December! 📅✨";

  const teaserTrack = {
    title: "Worst behaviour ",
    artist: "Kwn ft Kehlani",
    file: "/teaser.m4a",
  };
  const mainTrack = {
    title: "Like it was",
    artist: "Brent Faiyaz",
    file: "/song.m4a",
  };

  const earlyPhotos = [
    { id: "e1", image: "/ancycate.jpg", caption: "Agent Cate at her prime😝😂❤️🫶✨" },
    { id: "e2", image: "/peng.jpeg", caption: "I'm praying that you get your spark back and do more of what makes you happy like you did kitamboo💝💖🫶🫂❤️" },
    { id: "e3", image: "/msupa.jpeg", caption: "Talk bout some no face no case type shii😝🙂😂😂💝..Ama ni half face half case🥲😂😂" },
    { id: "e4", image: "/leng.jpeg", caption: "Walai unakuanga mrembo fr like shoot 🥲😭😭😂🥲" },
    { id: "e5", image: "/mrembo.jpeg", caption: "Raise your hand if your birthday is coming up😝😝😝😂😂🕺🕺🥳🎉" },
    { id: "e6", image: "/justt.jpeg", caption: "Purest smile you'll get to see...Ladies and gentlemen that's Ancy Cate for you🥹😝🫰🙌✨💝🫶😌🫂😌🥳" },
  ];

  const scrapbookPhotos = [
    { id: "s1", image: "/cate.jpeg", caption: "Smile for Modi kama leo ni birthday yako😝😝😂🕺🥳" },
    { id: "s2", image: "/catherine.jpeg", caption: "I personally I'm grateful to have you in my life and i'm super grateful that you got to see another year pass by🥹🫶💝😝✨...cheers to many many more🥂🥂😝🫶💖😊" },
    { id: "s3", image: "/cute.jpeg", caption: "Hapa i was lost for words since i realised nimesema wee ni mrembo sana🥲😂😂 anyways happy birthday🥂😝🕺🥳" },
    { id: "s4", image: "/happy.jpeg", caption: "Btw hope you know that I'm very proud of you like genuinely💯💯😭🫶💝🫡✨ " },
    { id: "s5", image: "/baddie.jpeg", caption: "Very cutesy and very rembo😭😭😭🫶💝🤗" },
    { id: "s6", image: "/ancy.jpeg", caption: "Birthday gal na stingo zake deadlie deadlie😝🙌🙂😂🕺🥳" },
  ];

  const cassettePhotoTeaser = { id: "m1", image: "kwn.jpeg", caption: "kwn" };
  const cassettePhotoMain = { id: "m2", image: "brent.jpeg", caption: "Brent" };
  const [showAllSitePhotos, setShowAllSitePhotos] = useState(false);
  const allSitePhotos = [
    ...earlyPhotos,
    ...scrapbookPhotos,
    cassettePhotoTeaser,
    cassettePhotoMain,
  ];
  const [activeGift, setActiveGift] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  // Audio State Management
  const [activeTrackPlaying, setActiveTrackPlaying] = useState(null);
  const [lastActiveTrack, setLastActiveTrack] = useState("teaser");
  const teaserAudioRef = useRef(null);
  const mainAudioRef = useRef(null);
  const [eqHeights, setEqHeights] = useState([20, 40, 60, 30, 70, 50, 80, 45]);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const correctCode = "1712";
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [isBirthdayUnlocked, setIsBirthdayUnlocked] = useState(false);
  const [isCountdownAvailable, setIsCountdownAvailable] = useState(false);
  const [inFinalCountdown, setInFinalCountdown] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState(60);
  const countdownTimerRef = useRef(null);
  const canvasRef = useRef(null);

  const triggerCelebrationBurst = () => {
    playRetroSound("unlock");
    canvasConfetti({
      particleCount: 180,
      spread: 100,
      origin: { y: 0.6 },
      colors: ["#4f46e5", "#ea580c", "#a855f7", "#facc15", "#ec4899"],
    });
  };

  const handleReplayCountdown = () => {
    if (!isCountdownAvailable) return;
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    playRetroSound("click");
    setCountdownSeconds(60);
    setInFinalCountdown(true);
    setStage("FINAL_COUNTDOWN");
  };

  useEffect(() => {
    const targetDate = new Date("December 17, 2026 00:00:00").getTime();
    const countdownAvailableDate = new Date("December 16, 2026 23:58:00").getTime();
    const finalCountdownStartDate = new Date("December 16, 2026 23:59:00").getTime();
    const interval = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetDate - now;
      if (now >= countdownAvailableDate) {
        setIsCountdownAvailable(true);
      } else {
        setIsCountdownAvailable(false);
      }
      if (difference <= 0) {
        setIsBirthdayUnlocked(true);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        if (!inFinalCountdown && stage === "EARLY_LOCK") {
          setStage("CELEBRATION_BURST");
        }
        clearInterval(interval);
      } else {
        setIsBirthdayUnlocked(false);
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
        if (now >= finalCountdownStartDate && now < targetDate && !inFinalCountdown) {
          const remainingSecs = Math.ceil(difference / 1000);
          setCountdownSeconds(remainingSecs);
          setInFinalCountdown(true);
          setStage("FINAL_COUNTDOWN");
        }
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [inFinalCountdown, stage]);

  useEffect(() => {
    if (stage === "FINAL_COUNTDOWN") {
      countdownTimerRef.current = setInterval(() => {
        setCountdownSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(countdownTimerRef.current);
            setInFinalCountdown(false);
            setStage("CELEBRATION_BURST");
            return 0;
          }
          playRetroSound("tick");
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, [stage]);

  useEffect(() => {
    if (stage === "CELEBRATION_BURST") {
      triggerCelebrationBurst();
      const timer = setTimeout(() => {
        setStage("MIDNIGHT_WELCOME");
      }, 3500);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;
    let width = 0;
    let height = 0;
    let dpr = window.devicePixelRatio || 1;
    const handleResize = () => {
      dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.scale(dpr, dpr);
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    const particleCount = Math.min(Math.floor((width * height) / 12000), 120);
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      speed: Math.random() * 0.6 + 0.2,
      opacity: Math.random() * 0.7 + 0.3,
      size: Math.random() * 2 + 1,
      isEmoji: Math.random() > 0.4,
    }));
    let mouseX = -1000;
    let mouseY = -1000;
    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener("mousemove", handleMouseMove);
    const render = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.y -= p.speed;
        if (p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        const dx = mouseX - p.x;
        const dy = mouseY - p.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          p.x -= (dx / dist) * 1.5;
          p.y -= (dy / dist) * 1.5;
        }
        ctx.globalAlpha = p.opacity;
        if (p.isEmoji) {
          ctx.font = `${p.size * 5 + 8}px sans-serif`;
          ctx.fillText("✨", p.x, p.y);
        } else {
          ctx.fillStyle = "#facc15";
          ctx.fillRect(p.x, p.y, p.size * 2, p.size * 2);
        }
      });
      animationFrameId = requestAnimationFrame(render);
    };
    render();
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  useEffect(() => {
    let interval;
    if (activeTrackPlaying) {
      interval = setInterval(() => {
        setEqHeights((prev) => prev.map(() => Math.floor(Math.random() * 70) + 15));
      }, 120);
    }
    return () => clearInterval(interval);
  }, [activeTrackPlaying]);

  useEffect(() => {
    teaserAudioRef.current = new Audio(teaserTrack.file);
    mainAudioRef.current = new Audio(mainTrack.file);
    teaserAudioRef.current.loop = true;
    mainAudioRef.current.loop = true;
    teaserAudioRef.current.volume = 0.8;
    mainAudioRef.current.volume = 0.8;
    const unlockAndPlayAudio = () => {
      if (teaserAudioRef.current) {
        teaserAudioRef.current
          .play()
          .then(() => {
            setActiveTrackPlaying("teaser");
            setLastActiveTrack("teaser");
            setHasUserInteracted(true);
          })
          .catch((err) => console.log("Autoplay prevented:", err));
      }
      window.removeEventListener("touchstart", unlockAndPlayAudio);
      window.removeEventListener("click", unlockAndPlayAudio);
    };
    teaserAudioRef.current
      .play()
      .then(() => {
        setActiveTrackPlaying("teaser");
        setLastActiveTrack("teaser");
        setHasUserInteracted(true);
      })
      .catch(() => {
        window.addEventListener("touchstart", unlockAndPlayAudio, { once: true });
        window.addEventListener("click", unlockAndPlayAudio, { once: true });
      });
    return () => {
      teaserAudioRef.current?.pause();
      mainAudioRef.current?.pause();
      window.removeEventListener("touchstart", unlockAndPlayAudio);
      window.removeEventListener("click", unlockAndPlayAudio);
    };
  }, []);

  const playSpecificTrack = (trackType) => {
    if ("vibrate" in navigator) navigator.vibrate(10);
    const targetAudio = trackType === "teaser" ? teaserAudioRef.current : mainAudioRef.current;
    const otherAudio = trackType === "teaser" ? mainAudioRef.current : teaserAudioRef.current;
    if (otherAudio && !otherAudio.paused) {
      otherAudio.pause();
    }
    if (targetAudio) {
      if (activeTrackPlaying === trackType && !targetAudio.paused) {
        targetAudio.pause();
        setActiveTrackPlaying(null);
      } else {
        targetAudio
          .play()
          .then(() => {
            setActiveTrackPlaying(trackType);
            setLastActiveTrack(trackType);
          })
          .catch((err) => console.log("Playback error:", err));
      }
    }
  };

  const handleHeaderAudioToggle = () => {
    const trackToToggle = activeTrackPlaying || lastActiveTrack || "teaser";
    playSpecificTrack(trackToToggle);
  };

  const handleNumberClick = (num) => {
    if ("vibrate" in navigator) navigator.vibrate(15);
    playRetroSound("click");
    if (passcode.length < 4) {
      setPasscode((prev) => prev + num);
      setError(false);
    }
  };

  const handleDelete = () => {
    if ("vibrate" in navigator) navigator.vibrate(15);
    playRetroSound("click");
    setPasscode((prev) => prev.slice(0, -1));
    setError(false);
  };

  const handleUnlock = () => {
    if (passcode === correctCode) {
      if ("vibrate" in navigator) navigator.vibrate([40, 60, 40]);
      playRetroSound("unlock");
      setError(false);
      setShowClue(false);
      setStage("SUCCESS");
      canvasConfetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.6 },
        colors: ["#4f46e5", "#ea580c", "#a855f7"],
      });
      setTimeout(() => {
        setStage("WELCOME");
        if (teaserAudioRef.current) {
          teaserAudioRef.current.pause();
        }
        mainAudioRef.current?.play().then(() => {
          setActiveTrackPlaying("main");
          setLastActiveTrack("main");
        }).catch(() => {});
      }, 1800);
    } else {
      if ("vibrate" in navigator) navigator.vibrate([100, 50, 100]);
      setError(true);
      setShowClue(true);
      setAttemptCount((prev) => prev + 1);
      setPasscode("");
    }
  };

  const letterText = `Happy Birthday to my favourite person in the entire world!🥹💝🫶😭🫂✨🕺🥳
I wanted to build something really special for you because you deserve all the happiness in the world.
Thank you for always being there.
Thank you for listening to my problems when you also had alot on your table
Thank you soo much for everything aki words can't express the amount of gratitude i have towards you
Arigatoooo🥹😭😭🫂💝✨
Lemme say sth real quick...First I hope this changes your view on people doing tech courses🥲🙂...Alafu you know I was deeply hurt knowing that you are being bullied like that shii ain't nice I too i'm a victim alafu to put matters worse yours ni for sth that ain't even true like even a blind person needs to lockin alafu ataona how beautiful you are...Even if the whole world says you ain't to me you are who you think you are and I ain't saying that ndioo uskie poa i'm just stating facts...I haven't thanked you enough...Thank you soo much for being there for me when i needed someone to talk to...Because of that talk I'm a bit better...Hata kama we didn't have that talk I'd still say "Ancy I'll always be here for you call me anytime like anything for you" Today I personally celebrate you for being you and not giving up,you fighting tough shii and winning and even when you lose imma be here to cheer you on till you back on your feet...Team Ancy forever and ever💝💝💝🫶🫂✨🥹...Happy birthday @justt.hyiapiness🥂🥹💝🫶🫂✨...Endea soda kwa bill yangu😂😂🙂
Ningwendete Mwendwa Wakwa🥹💝🫶🫂✨ `;

  // Fill in your memories letter text here later
  const memoriesText = `Write your memories letter here...

[Add your favorite memories, inside jokes, and moments together here]`;

  return (
    <main className="flex min-h-screen w-screen flex-col items-center justify-center bg-purple-950 text-white font-mono relative p-4 overflow-hidden">
      {!hasUserInteracted && (
        <div
          onClick={() => playSpecificTrack("teaser")}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-purple-950/90 border-2 border-pink-400 text-yellow-300 px-4 py-2 rounded-full text-xs font-mono shadow-lg flex items-center gap-2 cursor-pointer animate-bounce"
        >
          <span>🎵</span>
          <span>Tap here to enable music💖💝</span>
        </div>
      )}
     
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0 w-full h-full" />
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/40 via-purple-950 to-purple-950 -z-10" />

      {/* Audio Status Toggle */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
        <button
          onClick={handleHeaderAudioToggle}
          className="bg-pink-500 hover:bg-pink-600 text-white font-bold py-1 px-3 rounded-full border-2 border-purple-900 text-xs shadow-lg flex items-center gap-2 cursor-pointer"
        >
          <span className={`w-2 h-2 rounded-full ${activeTrackPlaying ? "bg-green-400 animate-ping" : "bg-red-400"}`} />
          <span>{activeTrackPlaying ? "PLAYING 🎵" : "PAUSED 🔇"}</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {/* === EARLY LOCK STAGE === */}
        {stage === "EARLY_LOCK" && (
          <motion.div
            key="early_lock"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="z-10 flex flex-col items-center text-center max-w-xl w-full bg-purple-950/80 border-2 border-pink-400 p-6 rounded-2xl shadow-2xl backdrop-blur-md"
          >
            <h2 className="text-xl md:text-2xl font-bold text-pink-300 mb-2">
              It's justt hyiapiness😝😝❤️🫶
            </h2>
            <p className="text-xs text-purple-200 mb-6 leading-relaxed">
              As much as I love you sooooo much💯🫶❤️ I can't allow you to see this before the right time🥲... ✨
            </p>
            <div className="flex items-center justify-center gap-4 mb-6">
              <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="relative w-16 h-16">
                <img src="/tanjiro.gif" alt="Tanjiro" className="w-full h-full object-contain" />
              </motion.div>
              <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1.5 }} className="relative w-16 h-16">
                <img src="/nezuko.gif" alt="Nezuko" className="w-full h-full object-contain" />
              </motion.div>
            </div>
            <div className="text-xs text-yellow-300 font-bold mb-2">
              Guys the best thing that ever happened to me is about to have an anniversary😝🥳 🎉 ✨ 💕...Like fr fr
            </div>
            <div className="grid grid-cols-4 gap-2 w-full max-w-sm mb-4">
              {Object.entries(timeLeft).map(([label, val]) => (
                <div key={label} className="bg-purple-900/60 border border-pink-400 p-2 rounded text-center">
                  <span className="block text-base font-bold text-yellow-300">{val}</span>
                  <span className="text-[9px] text-pink-200 uppercase">{label}</span>
                </div>
              ))}
            </div>
            {isCountdownAvailable ? (
              <button
                onClick={handleReplayCountdown}
                className="mb-6 bg-pink-500 hover:bg-pink-400 border border-pink-300 text-white font-bold py-1.5 px-4 rounded-full text-xs shadow-md transition-all active:scale-95 animate-pulse"
              >
                START COUNTDOWN ⏳
              </button>
            ) : (
              <p className="mb-6 text-[10px] text-pink-300/70 border border-pink-400/30 px-3 py-1 rounded-full bg-purple-900/40">
                🔒 Countdown Mode Unlocks December 16, 11:59 PM
              </p>
            )}
            <p className="text-[15px] text-purple-300 mb-6 leading-relaxed">
              Before that time arrives, take this time and admire your beautiful self😝😍🥰🤗😚
            </p>
            <p className="text-[18px] text-purple-300 mb-6 leading-relaxed">It's almost time aki fr✨💝🫶🥹🫰🫂☺️</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 w-full mb-4">
              {earlyPhotos.map((photo) => (
                <button
                  key={photo.id}
                  onClick={() => {
                    playRetroSound("click");
                    setSelectedPhoto(photo);
                  }}
                  className="bg-purple-900 border border-pink-400 p-1 rounded overflow-hidden group hover:border-yellow-300 transition-all text-left"
                >
                  <div className="relative w-full aspect-square overflow-hidden bg-purple-950">
                    <img src={photo.image} alt={photo.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  </div>
                  <p className="text-[9px] text-pink-200 mt-1 truncate">{photo.caption}</p>
                </button>
              ))}
            </div>
      

          </motion.div>
        )}

        {/* === 60-SECOND FINAL ANIMATED COUNTDOWN STAGE === */}
        {stage === "FINAL_COUNTDOWN" && isCountdownAvailable && (
          <motion.div
            key="final_countdown"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.2 }}
            className="z-20 flex flex-col items-center justify-center text-center max-w-md w-full bg-purple-950/90 border-4 border-yellow-400 p-8 rounded-3xl shadow-[0_0_60px_rgba(250,204,21,0.6)] backdrop-blur-xl"
          >
            <h2 className="text-lg font-bold text-pink-300 mb-2 uppercase tracking-wider">
              DECEMBER 16TH 11:59 PM ⏰
            </h2>
            <p className="text-xs text-yellow-200 mb-6 font-semibold">GET READY FOR justt hyiapiness'S SPECIAL MOMENT!</p>
            <div className="relative flex items-center justify-center w-40 h-40 mb-6">
              <motion.div
                key={countdownSeconds}
                initial={{ scale: 1.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="text-6xl font-extrabold text-yellow-300 drop-shadow-[0_0_20px_rgba(250,204,21,0.8)]"
              >
                {countdownSeconds}
              </motion.div>
              <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  className="stroke-purple-900 fill-none stroke-[6]"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  className="stroke-yellow-400 fill-none stroke-[6] transition-all duration-1000 ease-linear"
                  strokeDasharray={440}
                  strokeDashoffset={440 - (440 * countdownSeconds) / 60}
                />
              </svg>
            </div>
            <p className="text-xs text-pink-200 animate-pulse">Counting down to Midnight... ✨</p>
          </motion.div>
        )}

        {/* === MIDNIGHT CELEBRATION BURST STAGE === */}
        {stage === "CELEBRATION_BURST" && (
          <motion.div
            key="celebration_burst"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="z-10 text-center border-4 border-yellow-400 bg-purple-950/90 rounded-xl p-8 shadow-[0_0_50px_rgba(250,204,21,0.5)]"
          >
            <h1 className="text-3xl font-extrabold text-yellow-300 mb-2 animate-bounce">
              🎉 IT'S TIME! 🎉
            </h1>
            <p className="text-pink-300 text-sm font-bold">
              Welcome to justt hyiapiness's Special modi-fied place😝😂...
            </p>
          </motion.div>
        )}

        {/* === MIDNIGHT WELCOME STAGE === */}
        {stage === "MIDNIGHT_WELCOME" && (
          <motion.div
            key="midnight_welcome"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="z-10 text-center max-w-lg w-full bg-purple-950/90 border-2 border-pink-400 p-8 rounded-xl shadow-[0_0_30px_rgba(244,114,182,0.3)]"
          >
            <h1 className="text-2xl md:text-3xl font-bold text-pink-300 mb-4">
              Happy Birthday & Anniversary justt hyiapiness! 🎉
            </h1>
            <p className="text-xs text-purple-200 mb-6 leading-relaxed">
              The countdown has completed. Your modi-fied experience is ready to be unlocked!
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => {
                  playRetroSound("click");
                  setStage("LOCK");
                }}
                className="bg-yellow-400 hover:bg-yellow-300 text-purple-950 font-bold py-2.5 px-6 rounded-full shadow-[0_0_15px_rgba(250,204,21,0.5)] transition-all transform hover:scale-105"
              >
                Enter Passcode Screen 🔑
              </button>
              {isCountdownAvailable && (
                <button
                  onClick={handleReplayCountdown}
                  className="bg-purple-900 hover:bg-purple-800 text-pink-300 border border-pink-400 font-bold py-2.5 px-4 rounded-full transition-all text-xs"
                >
                  REPLAY COUNTDOWN 🔁
                </button>
              )}
            </div>
          </motion.div>
        )}

        {/* === PASSCODE LOCK STAGE === */}
        {stage === "LOCK" && (
          <motion.div
            key="lock"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="z-10 flex flex-col items-center justify-center max-w-m w-full bg-purple-950/90 border-2 border-pink-400 p-6 rounded-2xl shadow-[0_0_30px_rgba(244,114,182,0.3)] relative"
          >
            <div className="flex items-center justify-center gap-4 mb-4">
              <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="relative w-12 h-12">
                <img src="/tanjiro.gif" alt="Tanjiro" className="w-full h-full object-contain" />
              </motion.div>
              <motion.div animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 2, delay: 0.3 }} className="relative w-12 h-12">
                <img src="/nezuko.gif" alt="Nezuko" className="w-full h-full object-contain" />
              </motion.div>
            </div>
            <p className="text-[10px] text-purple-200 mb-4">GUESS THE PASSWORD 🔑🔑🔑</p>

            {/* --- MULTI-STAGE ANIMATED CLUE CLOUD --- */}
            <AnimatePresence>
              {showClue && (
                <motion.div
                  key={attemptCount >= 2 ? "clue-final" : "clue-first"}
                  initial={{ opacity: 0, scale: 0.3, y: 15 }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    y: [0, -6, 0],
                  }}
                  exit={{ opacity: 0, scale: 0.3, y: 10 }}
                  transition={{
                    y: { repeat: Infinity, duration: 2.5, ease: "easeInOut" },
                    duration: 0.4,
                    type: "spring",
                    stiffness: 260,
                    damping: 18,
                  }}
                  className="mb-4 relative bg-white/95 text-purple-950 px-5 py-3 rounded-[2rem] shadow-[0_0_20px_rgba(255,255,255,0.4)] border-2 border-pink-300 max-w-[260px] text-center z-10"
                >
                  <div className="absolute -top-3 left-4 w-7 h-7 bg-white/95 rounded-full border-t-2 border-pink-300 -z-10" />
                  <div className="absolute -top-4 right-6 w-9 h-9 bg-white/95 rounded-full border-t-2 border-pink-300 -z-10" />
                  <div className="absolute -bottom-2 left-6 w-6 h-6 bg-white/95 rounded-full -z-10" />
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[8px] border-t-white/95" />
                  <p className="text-[11px] font-extrabold text-purple-900 leading-tight">
                    💡 <span className="text-pink-600 font-bold">
                      {attemptCount === 1 ? "FIRST CLUE:" : "FINAL CLUE:"}
                    </span>{" "}
                    {attemptCount === 1 ? firstClue : finalClue} ☁️✨
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex justify-center gap-2 mb-4">
              {[0, 1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className={`w-8 h-8 border-2 flex items-center justify-center text-sm font-bold ${
                    error
                      ? "border-red-500 bg-red-950/50 text-red-400 animate-bounce"
                      : "border-pink-400 bg-purple-900/60 text-pink-300"
                  }`}
                >
                  {passcode[idx] ? "•" : ""}
                </div>
              ))}
            </div>
            {error && (
              <p className="text-[9px] text-red-400 mb-3 font-bold">❌ WRONG CODE! TRY AGAIN</p>
            )}
            <div className="grid grid-cols-3 gap-2 max-w-[200px] w-full mb-4">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  onClick={() => handleNumberClick(num.toString())}
                  className="bg-purple-900/80 hover:bg-red-500 text-white font-bold py-2 rounded border border-pink-400/50 active:scale-95 transition-all"
                >
                  {num}
                </button>
              ))}
              <button
                onClick={handleDelete}
                className="bg-purple-900/80 hover:bg-red-500 text-white font-bold py-2 rounded border border-pink-400/50 active:scale-95 transition-all text-xs"
              >
                DEL
              </button>
              <button
                onClick={() => handleNumberClick("0")}
                className="bg-purple-900/80 hover:bg-red-500 text-white font-bold py-2 rounded border border-pink-400/50 active:scale-95 transition-all"
              >
                0
              </button>
              <button
                onClick={handleUnlock}
                className="bg-purple-900/80 hover:bg-green-500 text-yellow-300 font-bold py-2 rounded border border-yellow-400 active:scale-95 transition-all text-xs"
              >
                OK
              </button>
            </div>
          </motion.div>
        )}

        {/* === SUCCESS UNLOCK STAGE === */}
        {stage === "SUCCESS" && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="z-10 text-center border-4 border-yellow-400 bg-purple-950/90 rounded-xl p-8 shadow-[0_0_50px_rgba(244,114,182,0.6)]"
          >
            <h1 className="text-2xl font-bold text-yellow-300 mb-2 animate-bounce">
              YOU GOT IT! 🎉 🎉 🎉
            </h1>
            <div className="flex justify-center gap-2">
              {passcode.split("").map((char, i) => (
                <span key={i} className="w-8 h-8 border-2 border-pink-400 bg-purple-900 font-bold flex items-center justify-center">
                  {char}
                </span>
              ))}
            </div>
          </motion.div>
        )}

        {/* === WELCOME INTRO STAGE === */}
        {stage === "WELCOME" && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="z-10 flex flex-col items-center justify-center text-center max-w-md w-full bg-purple-950/90 border-2 border-pink-400 p-6 rounded-2xl shadow-2xl"
          >
            <div className="flex justify-center items-center gap-4 mb-4">
              <div className="w-16 h-16 relative">
                <img src="/tanjiro.gif" alt="Tanjiro" className="w-full h-full object-contain" />
              </div>
              <div className="w-16 h-16 relative">
                <img src="/nezuko.gif" alt="Nezuko" className="w-full h-full object-contain" />
              </div>
            </div>
            <h1 className="text-xl font-bold text-pink-300 mb-2 leading-relaxed">
              HAPPY BIRTHDAY,ANCY 🎉
            </h1>
            <p className="text-xs text-purple-200 mb-6">Are you ready for your present😝🕺🥳</p>
            <button
              onClick={() => {
                playRetroSound("click");
                setStage("DIALOGUE");
              }}
              className="w-full py-2.5 bg-pink-500 hover:bg-pink-400 text-white font-bold rounded border-2 border-pink-300 shadow-lg transition-all transform hover:scale-105"
            >
              YES! 💖
            </button>
          </motion.div>
        )}

        {/* === DIALOGUE STAGE === */}
        {stage === "DIALOGUE" && (
          <motion.div
            key="dialogue"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="z-10 flex flex-col items-center justify-center text-center max-w-md w-full bg-purple-950/90 border-2 border-pink-400 p-6 rounded-2xl shadow-2xl"
          >
            <div className="flex justify-center items-center gap-4 mb-4">
              <div className="w-16 h-16 relative">
                <img src="/tanjiro.gif" alt="Tanjiro" className="w-full h-full object-contain" />
              </div>
            </div>
            <div className="bg-purple-900/80 border border-pink-400 p-4 rounded mb-6 text-left">
              <p className="text-xs text-pink-200 leading-relaxed">
                Hey Ancy! I prepared this special modi-fied birthday experience/present just for you. Ready to explore your presents? ✨
              </p>
            </div>
            <button
              onClick={() => {
                playRetroSound("click");
                setStage("GIFTS");
              }}
              className="w-full py-2.5 bg-yellow-400 hover:bg-yellow-300 text-purple-950 font-bold rounded border-2 border-yellow-300 shadow-lg transition-all transform hover:scale-105"
            >
              NEXT ➡️
            </button>
          </motion.div>
        )}

        {/* === GIFTS SELECTION STAGE === */}
        {stage === "GIFTS" && (
          <motion.div
            key="gifts"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="z-10 flex flex-col items-center max-w-xl w-full"
          >
            <div className="text-center mb-4 bg-purple-900/80 border border-pink-400 p-4 rounded w-full backdrop-blur-md flex flex-col items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-bold text-pink-300 uppercase tracking-widest mb-1">CHOOSE YOUR GIFTS 🎁</h2>
                <p className="text-[10px] text-purple-200">TAP A GIFT BOX TO UNWRAP IT 🎁</p>
              </div>
              {isCountdownAvailable && (
                <button
                  onClick={handleReplayCountdown}
                  className="bg-purple-950 hover:bg-pink-500 border border-pink-400 text-yellow-300 px-3 py-1 rounded text-[10px] transition-all font-mono"
                >
                  REPLAY COUNTDOWN 🔁
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mb-6">
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  playRetroSound("click");
                  setActiveGift("letter");
                }}
                className="cursor-pointer bg-purple-900/80 border-2 border-pink-400 p-4 rounded text-center shadow-lg hover:border-yellow-300 transition-all"
              >
                <span className="text-2xl block mb-1">💌</span>
                <p className="text-xs font-bold text-pink-300">A LETTER FOR YOU ML</p>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  playRetroSound("click");
                  setActiveGift("photos");
                }}
                className="cursor-pointer bg-purple-900/80 border-2 border-pink-400 p-4 rounded text-center shadow-lg hover:border-yellow-300 transition-all"
              >
                <span className="text-2xl block mb-1">📸</span>
                <p className="text-xs font-bold text-pink-300">📸 JUSTT HYIAPINESS MANENOZ 📸</p>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  playRetroSound("click");
                  setActiveGift("music");
                }}
                className="cursor-pointer bg-purple-900/80 border-2 border-pink-400 p-4 rounded text-center shadow-lg hover:border-yellow-300 transition-all"
              >
                <span className="text-2xl block mb-1">🎵</span>
                <p className="text-xs font-bold text-pink-300"> modify premium🥲🙂🎵</p>
              </motion.div>
              <motion.div
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  playRetroSound("click");
                  setActiveGift("wishes");
                }}
                className="cursor-pointer bg-purple-900/80 border-2 border-blue-400 p-4 rounded text-center shadow-lg hover:border-yellow-300 transition-all"
              >
                <span className="text-2xl block mb-1">✨</span>
                <p className="text-xs font-bold text-blue-300">UDAKU😂🥲</p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* === GIFT POPUP MODALS === */}
      <AnimatePresence>
        {activeGift && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-purple-950 border-2 border-pink-400 p-6 rounded-lg max-w-xl w-full shadow-2xl overflow-hidden relative max-h-[90vh] flex flex-col"
            >
              {activeGift === "letter" && (
                <div className="overflow-y-auto pr-2">
                  <h3 className="text-sm font-bold text-yellow-300 mb-4 text-center">💌 A LETTER FOR YOU ML 💌</h3>
                  <div className="bg-purple-900/60 border border-pink-400/50 p-4 rounded text-xs text-pink-200 leading-relaxed whitespace-pre-line font-serif">
                    {letterText}
                  </div>
                </div>
              )}

              {activeGift === "photos" && (
                <div className="flex flex-col flex-1 overflow-hidden">
                  <h3 className="text-sm font-bold text-yellow-300 mb-2 text-center">📸 JUSTT HYIAPINESS MANENOZ 📸</h3>
                  <p className="text-[10px] text-pink-300 text-center mb-4">TAP ANY PHOTO TO VIEW FULLSCREEN 🖼️</p>
                  <div className="flex justify-center mb-4">
                    <button
                      onClick={() => {
                        playRetroSound("click");
                        setShowAllSitePhotos(!showAllSitePhotos);
                      }}
                      className="bg-purple-900 hover:bg-yellow-300 border border-pink-400 text-yellow-300 hover:text-purple-950 font-bold px-4 py-1.5 rounded text-[10px] transition-all"
                    >
                      {showAllSitePhotos ? "SHOW '📸 JUSTT HYIAPINESS MANENOZ 📸'" : "VIEW ALL SITE PHOTOS 🖼️"}
                    </button>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 overflow-y-auto pr-2 max-h-[350px]">
                    {(showAllSitePhotos ? allSitePhotos : scrapbookPhotos).map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          playRetroSound("click");
                          setSelectedPhoto(item);
                        }}
                        className="bg-purple-900 border border-pink-400 p-1.5 rounded text-left hover:border-yellow-300 transition-all group"
                      >
                        <div className="relative aspect-square overflow-hidden bg-purple-950 w-full">
                          <img src={item.image} alt={item.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        </div>
                        <p className="text-[9px] text-pink-300 font-bold truncate mt-1">{item.caption}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeGift === "music" && (
                <div className="overflow-y-auto pr-2">
                  <p className="text-xs text-pink-300 text-center mb-4">🎵 modify premium🥲🙂 🎵</p>
                  <h3 className="text-sm font-bold text-yellow-300 mb-4 text-center">🎵 modify premium🥲🙂 🎵</h3>
                  <div className="flex items-end justify-center gap-1 h-10 w-full mb-6 bg-purple-950 border border-pink-400/40 p-2 rounded">
                    {eqHeights.map((h, i) => (
                      <div
                        key={i}
                        className="w-3 bg-pink-400 rounded-t transition-all duration-100 ease-out"
                        style={{ height: activeTrackPlaying ? `${h}%` : "15%" }}
                      />
                    ))}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-purple-900/80 border border-pink-400 p-4 rounded flex flex-col items-center">
                      <p className="text-center text-xs text-white">{teaserTrack.title}</p>
                      <p className="text-[9px] text-pink-300 mb-3">{teaserTrack.artist}</p>
                      <button
                        onClick={() => {
                          playRetroSound("click");
                          setSelectedPhoto(cassettePhotoTeaser);
                        }}
                        className="relative w-14 h-14 mb-3 border border-pink-400 rounded overflow-hidden cursor-pointer"
                      >
                        <img src={cassettePhotoTeaser.image} alt="Teaser Cover" className="w-full h-full object-cover" />
                      </button>
                      <button
                        onClick={() => playSpecificTrack("teaser")}
                        className="w-full py-1.5 bg-purple-500 hover:bg-pink-400 text-white font-bold rounded text-[10px] transition-all"
                      >
                        {activeTrackPlaying === "teaser" ? "PAUSE ⏸" : "PLAY ▶"}
                      </button>
                    </div>
                    <div className="bg-purple-900/80 border border-pink-400 p-4 rounded flex flex-col items-center">
                      <p className="text-center text-xs text-pink-200">{mainTrack.title}</p>
                      <p className="text-[9px] text-pink-300 mb-3">{mainTrack.artist}</p>
                      <button
                        onClick={() => {
                          playRetroSound("click");
                          setSelectedPhoto(cassettePhotoMain);
                        }}
                        className="relative w-14 h-14 mb-3 border border-pink-400 rounded overflow-hidden cursor-pointer"
                      >
                        <img src={cassettePhotoMain.image} alt="Main Cover" className="w-full h-full object-cover" />
                      </button>
                      <button
                        onClick={() => playSpecificTrack("main")}
                        className="w-full py-1.5 bg-pink-500 hover:bg-pink-400 text-white font-bold rounded text-[10px] transition-all"
                      >
                        {activeTrackPlaying === "main" ? "PAUSE ⏸" : "PLAY ▶"}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeGift === "wishes" && (
                <div className="overflow-y-auto pr-2">
                  <h3 className="text-sm font-bold text-yellow-300 mb-4 text-center">✨ UDAKU ✨</h3>
                  <div className="bg-purple-900/60 border border-pink-400/50 p-4 rounded text-xs text-pink-200 leading-relaxed whitespace-pre-line font-serif">
                    {`I know you love udaku so I made sure to include some udaku vibes in this web app for you😝🫶.The urge to put Don Toliver in this web app was super strong khaii hadi si amini hayuko hapa😂😂🥲
                    But anyways happy birthday and enjoy your special day🥹🫶💝😝✨
                    Sasa for the udaku part...(For more udaku you know where to find me😝😂🥲)
                   My phone disappointed me big time...Aki I lost most of your pics zingine sexy sexy😝😝wacha tuh🥲😂😂...Yenye imeniuma sana ni zile za detective Cate🥲😂 na the mini Ancy with the soda😭😭😭😭...Ig umeponea but anyways enjoy your day and have fun with this web app I made for you🥹🫶💝😝✨Happy birthday and happy anniversary to you 🥹🫶💝😝✨
                   alafu try to catch the stars kwa this webapp😂😂 `}
                  </div>
                </div>
              )}

              <button
                onClick={() => {
                  playRetroSound("click");
                  setActiveGift(null);
                  setShowAllSitePhotos(false);
                }}
                className="mt-6 w-full py-2 bg-red-500 hover:bg-red-400 text-white font-bold rounded text-xs transition-all"
              >
                CLOSE PRESENT ✖
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* === FULLSCREEN LIGHTBOX MODAL === */}
      <AnimatePresence>
        {selectedPhoto && (
          <LightboxModal
            selectedPhoto={selectedPhoto}
            setSelectedPhoto={setSelectedPhoto}
            showAllSitePhotos={showAllSitePhotos}
            allSitePhotos={allSitePhotos}
            earlyPhotos={earlyPhotos}
            scrapbookPhotos={scrapbookPhotos}
            playRetroSound={playRetroSound}
          />
        )}
      </AnimatePresence>

      <footer className="mt-auto pt-4 text-[15px] text-pink-400 z-10 flex flex-col items-center gap-1">
        <span>To ml❤️🫶😝🤗💕</span>
      </footer>
    </main>
  );
}

function LightboxModal({
  selectedPhoto,
  setSelectedPhoto,
  showAllSitePhotos,
  allSitePhotos,
  earlyPhotos,
  scrapbookPhotos,
  playRetroSound,
}) {
  const [toastMessage, setToastMessage] = useState("");
  const rawPool = earlyPhotos?.some((p) => p.id === selectedPhoto.id)
    ? earlyPhotos
    : scrapbookPhotos?.some((p) => p.id === selectedPhoto.id)
    ? scrapbookPhotos
    : showAllSitePhotos
    ? allSitePhotos
    : [selectedPhoto];
  const photoPool = rawPool.filter((p) => p && (p.image || p.src));
  if (photoPool.length === 0) return null;
  const foundIndex = photoPool.findIndex((p) => p.id === selectedPhoto.id);
  const currentIndex = foundIndex !== -1 ? foundIndex : 0;
  const currentPhoto = photoPool[currentIndex];

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 2500);
  };

  const handleNext = (e) => {
    e.stopPropagation();
    playRetroSound("click");
    if (currentIndex === photoPool.length - 1) {
      triggerToast("End of gallery! Looping back to the first photo...");
    }
    const nextIndex = (currentIndex + 1) % photoPool.length;
    setSelectedPhoto(photoPool[nextIndex]);
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    playRetroSound("click");
    if (currentIndex === 0) {
      triggerToast("Start of gallery! Jumping to the last photo...");
    }
    const prevIndex = (currentIndex - 1 + photoPool.length) % photoPool.length;
    setSelectedPhoto(photoPool[prevIndex]);
  };

  const currentImage = currentPhoto.image || currentPhoto.src;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => {
        playRetroSound("click");
        setSelectedPhoto(null);
      }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 backdrop-blur-md select-none"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 15 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.8, opacity: 0, y: 15 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-purple-950 border-2 border-pink-400 max-w-xl max-h-[85vh] w-auto h-auto min-w-[280px] min-h-[350px] relative flex flex-col rounded-lg overflow-hidden p-4 shadow-2xl"
      >
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="absolute top-4 border-2 border-yellow-400 text-yellow-300 font-mono text-[10px] px-3 py-1 bg-purple-950/90 z-20 rounded shadow-md text-center"
            >
              {toastMessage}
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={() => {
            playRetroSound("click");
            setSelectedPhoto(null);
          }}
          className="absolute top-3 right-3 bg-purple-950/80 hover:bg-red-500 border border-pink-400 text-pink-300 hover:text-white rounded px-2 py-1 text-xs transition-all z-10"
          aria-label="Close photo"
        >
          ✖
        </button>
        {photoPool.length > 1 && (
          <button
            onClick={handlePrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 bg-purple-950/80 hover:bg-pink-500 border border-pink-400 text-pink-300 hover:text-white rounded-full w-8 h-8 flex items-center justify-center text-sm transition-all z-10"
            aria-label="Previous photo"
          >
            ◀
          </button>
        )}
        {photoPool.length > 1 && (
          <button
            onClick={handleNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-purple-950/80 hover:bg-pink-500 border border-pink-400 text-pink-300 hover:text-white rounded-full w-8 h-8 flex items-center justify-center text-sm transition-all z-10"
            aria-label="Next photo"
          >
            ▶
          </button>
        )}
        <div className="relative max-h-[75vh] max-w-full flex items-center justify-center overflow-hidden min-h-[280px] my-auto">
          {currentImage ? (
            <motion.img
              key={currentPhoto.id || currentIndex}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.15 }}
              src={currentImage}
              alt={currentPhoto.caption || "Photo"}
              className="max-h-[75vh] w-auto max-w-full object-contain block"
            />
          ) : (
            <div className="p-8 text-center text-pink-300 text-xs font-mono">
              Image Unavailable
            </div>
          )}
        </div>
        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-purple-950 via-purple-950/80 to-transparent p-4 pt-8 text-center pointer-events-none">
          <p className="text-xs font-bold text-yellow-300 tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
            {currentPhoto.caption || ""}
          </p>
          {photoPool.length > 1 && (
            <p className="text-[8px] text-pink-300/80 font-mono mt-1">
              {currentIndex + 1} / {photoPool.length}
            </p>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}