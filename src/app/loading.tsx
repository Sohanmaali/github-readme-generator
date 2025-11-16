'use client';

import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

export default function Loader() {
  const [screenSize, setScreenSize] = useState({ w: 0, h: 0 });

  useEffect(() => {
    setScreenSize({ w: window.innerWidth, h: window.innerHeight });
  }, []);

  const particleCount = 30;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-black z-[9999] overflow-hidden">
      
      {/* Background particles */}
      {[...Array(particleCount)].map((_, i) => {
        const size = 10 + Math.random() * 50;
        return (
          <motion.div
            key={i}
            className="absolute rounded-full bg-white/10 blur-2xl"
            style={{
              width: `${size}px`,
              height: `${size}px`,
            }}
            initial={{
              x: Math.random() * screenSize.w,
              y: Math.random() * screenSize.h,
              opacity: 0.2 + Math.random() * 0.5,
            }}
            animate={{
              x: `+=${Math.random() * 200 - 100}`,
              y: screenSize.h + 100,
              opacity: [0.3, 0.8, 0.3],
            }}
            transition={{
              duration: 4 + Math.random() * 6,
              repeat: Infinity,
              ease: "linear",
              delay: Math.random() * 2,
            }}
          />
        );
      })}

      {/* Rotating gradient ring */}
      <motion.div
        className="absolute w-[350px] h-[350px] rounded-full border-[6px] border-transparent"
        style={{
          background:
            "conic-gradient(from 0deg, rgba(255,0,150,0.4), rgba(0,150,255,0.4), rgba(255,0,150,0.4))",
          maskImage: "radial-gradient(circle, transparent 60%, black 61%)",
          WebkitMaskImage: "radial-gradient(circle, transparent 60%, black 61%)",
        }}
        animate={{ rotate: 360 }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
      />

      {/* Outer pulse ring */}
      <motion.div
        className="absolute w-[450px] h-[450px] border-4 border-purple-500/20 rounded-full"
        animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Glowing text */}
      <motion.h1
        className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]"
        initial={{ opacity: 0, scale: 0.8, rotateX: -15 }}
        animate={{ opacity: 1, scale: 1, rotateX: 0 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      >
        SOHAN MAALI
      </motion.h1>

      {/* Fading sparkles */}
      {[...Array(12)].map((_, i) => (
        <motion.div
          key={`spark-${i}`}
          className="absolute bg-white rounded-full"
          style={{
            width: `${2 + Math.random() * 4}px`,
            height: `${2 + Math.random() * 4}px`,
            left: `${Math.random() * screenSize.w}px`,
            top: `${Math.random() * screenSize.h}px`,
          }}
          animate={{ opacity: [0, 1, 0] }}
          transition={{
            duration: 2 + Math.random() * 3,
            repeat: Infinity,
            delay: Math.random() * 3,
          }}
        />
      ))}
    </div>
  );
}
