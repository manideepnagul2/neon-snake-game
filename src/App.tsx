import React, { useState } from 'react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { Terminal } from 'lucide-react';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div className="min-h-screen bg-[#050505] text-[#00ffff] font-sans overflow-hidden relative flex flex-col items-center justify-center p-4 scanlines tear">
      <div className="static-bg" />
      
      <header className="w-full max-w-5xl flex items-center justify-between mb-8 z-10 border-b-4 border-[#ff00ff] pb-4">
        <div className="flex items-center gap-3">
          <Terminal className="text-[#ff00ff]" size={36} />
          <h1 className="text-5xl font-mono font-black tracking-tighter uppercase text-white glitch-text" data-text="SYS.SNAKE_PROTOCOL">
            SYS.SNAKE_PROTOCOL
          </h1>
        </div>
        
        <div className="border-glitch bg-black px-6 py-2 flex items-center">
          <span className="text-[#ff00ff] uppercase tracking-widest text-sm font-bold mr-4">DATA_HARVESTED:</span>
          <span 
            className="text-5xl font-mono text-white glitch-text leading-none"
            data-text={score.toString().padStart(4, '0')}
          >
            {score.toString().padStart(4, '0')}
          </span>
        </div>
      </header>

      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start z-10">
        <div className="lg:col-span-7 flex justify-center">
          <SnakeGame onScoreChange={setScore} />
        </div>
        
        <div className="lg:col-span-5 flex flex-col justify-start gap-8">
          <MusicPlayer />
          
          <div className="border-glitch-alt bg-black p-4 text-[#00ffff] font-mono text-sm uppercase">
            <p className="mb-2 text-[#ff00ff]">&gt; STATUS: ONLINE</p>
            <p>&gt; DIRECTIVE: CONSUME DATA PACKETS.</p>
            <p>&gt; WARNING: AVOID SELF-INTERSECTION.</p>
            <p className="mt-4 animate-pulse">&gt; AWAITING INPUT...</p>
          </div>
        </div>
      </main>
    </div>
  );
}
