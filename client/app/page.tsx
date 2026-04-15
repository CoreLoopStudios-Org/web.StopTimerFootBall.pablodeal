'use client';
import React from 'react';
import { useRouter } from 'next/navigation';

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen w-full bg-[#0a0a0a] flex items-center justify-center overflow-auto p-10">
      {/* 1080x2160 Container to match game dimensions */}
      <div
        className="relative flex flex-col items-center justify-center text-white font-mono overflow-hidden bg-cover bg-center shadow-[0_0_150px_rgba(0,0,0,1)] transition-all duration-700 origin-center"
        style={{
          width: '1080px',
          height: '2160px',
          backgroundImage: `url('/Splash.png')`,
          flexShrink: 0,
          transform: 'scale(0.4)'
        }}
      >
        {/* Dark overlay for text contrast */}
        <div className="absolute inset-0 bg-black/30 z-0"></div>

        <div className="relative z-10 flex flex-col items-center text-center">
          <button
            onClick={() => router.push('/player')}
            className="mt-320 group relative px-24 py-10 bg-yellow-400 text-black text-6xl font-black rounded-3xl shadow-[0_15px_0_rgb(180,130,0)] hover:shadow-[0_10px_0_rgb(180,130,0)] hover:translate-y-[5px] active:translate-y-[15px] active:shadow-none transition-all italic tracking-tighter"
          >
            LET'S PLAY
          </button>
        </div>
      </div>
    </div>
  );
}