import React from "react";
import { motion } from "motion/react";

interface BrockLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showText?: boolean;
}

export default function BrockLogo({ size = "md", showText = true }: BrockLogoProps) {
  const sizeMap = {
    sm: { logo: "w-8 h-8", text: "text-md", sub: "text-[9px]" },
    md: { logo: "w-12 h-12", text: "text-xl", sub: "text-[10px]" },
    lg: { logo: "w-16 h-16", text: "text-2xl", sub: "text-xs" },
    xl: { logo: "w-24 h-24", text: "text- 4xl", sub: "text-sm" },
  };

  const config = sizeMap[size];

  return (
    <div className="flex items-center gap-3 select-none">
      <div className={`relative ${config.logo} flex items-center justify-center`}>
        {/* Pulsing Backglow depicting Gemini style fluid energy */}
        <motion.div
          animate={{
            scale: [1, 1.25, 0.95, 1.1, 1],
            rotate: [0, 90, 180, 270, 360],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute inset-0 bg-gradient-to-tr from-cyan-500/30 via-indigo-500/20 to-purple-500/30 rounded-full blur-lg opacity-75"
        />

        {/* Orbit Rings mimicking super AI models */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute inset-0 border border-t-cyan-400/50 border-r-indigo-500/30 border-b-purple-500/40 border-l-transparent rounded-full pointer-events-none"
        />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -inset-1.5 border border-dashed border-cyan-400/15 rounded-full pointer-events-none"
        />

        {/* Unique Premium Hologram Core - Created via next-level 3D neural core design elements */}
        <motion.div
          whileHover={{ scale: 1.18, rotate: 8 }}
          className="relative w-full h-full flex items-center justify-center bg-slate-950 border border-cyan-500/50 rounded-2xl p-0.5 shadow-[0_0_25px_rgba(34,211,238,0.35)] overflow-hidden cursor-pointer"
        >
          {/* Gorgeous futuristic high-fidelity Unsplash cyber orb render */}
          <img
            src="https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=200&q=80"
            alt="Brock Core Logo"
            className="w-full h-full object-cover rounded-xl select-none"
            referrerPolicy="no-referrer"
          />

          {/* Holographic light wash overlay */}
          <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/10 via-transparent to-purple-500/20 mix-blend-color-dodge opacity-80 pointer-events-none" />

          {/* Scanning dynamic sweep laser line */}
          <motion.div
            animate={{
              y: ["-100%", "100%"],
            }}
            transition={{
              duration: 2.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_10px_#22d3ee] pointer-events-none"
          />

          {/* Inner monogram brand overlay: A stylish premium translucent glowing B design badge */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/25 backdrop-blur-[0.5px]">
            <span className="text-white font-display text-[16px] sm:text-[18px] font-black tracking-widest drop-shadow-[0_0_8px_rgba(255,255,255,0.8)] opacity-95 select-none text-center">
              B
            </span>
          </div>
        </motion.div>
      </div>

      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5 font-sans">
            <span className={`font-black tracking-tight text-white ${config.text}`}>
              BROCK
            </span>
            <span className="text-cyan-400 font-extrabold font-mono text-[10px] bg-cyan-950/85 border border-cyan-800/50 px-1.5 py-0.5 rounded-md animate-pulse">
              AI v2.5
            </span>
          </div>
          <div className={`font-mono text-slate-400 tracking-widest ${config.sub}`}>
            ENGINEERED BY <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-300 to-purple-400 font-bold">GAURAV</span>
          </div>
        </div>
      )}
    </div>
  );
}
