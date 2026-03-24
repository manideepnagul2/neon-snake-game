import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, TerminalSquare } from 'lucide-react';

const TRACKS = [
  { id: 1, title: "SECTOR_01.WAV", artist: "SYS.OP", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  { id: 2, title: "CORRUPT_DATA.MP3", artist: "UNKNOWN_ENTITY", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
  { id: 3, title: "VOID_SIGNAL.FLAC", artist: "DEEP_NET", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3" }
];

export const MusicPlayer: React.FC = () => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(0);
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const currentTrack = TRACKS[currentTrackIndex];

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && audioRef.current) {
      audioRef.current.play().catch(e => {
        console.error("Audio playback failed:", e);
        setIsPlaying(false);
      });
    } else if (audioRef.current) {
      audioRef.current.pause();
    }
  }, [isPlaying, currentTrackIndex]);

  const togglePlay = () => setIsPlaying(!isPlaying);
  const nextTrack = () => { setCurrentTrackIndex((prev) => (prev + 1) % TRACKS.length); setIsPlaying(true); };
  const prevTrack = () => { setCurrentTrackIndex((prev) => (prev - 1 + TRACKS.length) % TRACKS.length); setIsPlaying(true); };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const current = audioRef.current.currentTime;
      const duration = audioRef.current.duration;
      if (duration) setProgress((current / duration) * 100);
    }
  };

  const handleTrackEnded = () => nextTrack();

  const handleProgressClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (audioRef.current) {
      const bounds = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - bounds.left;
      const percentage = x / bounds.width;
      audioRef.current.currentTime = percentage * audioRef.current.duration;
      setProgress(percentage * 100);
    }
  };

  return (
    <div className="bg-black border-glitch p-6 w-full max-w-md mx-auto font-mono relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-[#ff00ff] animate-pulse" />
      <audio ref={audioRef} src={currentTrack.url} onTimeUpdate={handleTimeUpdate} onEnded={handleTrackEnded} />
      
      <div className="flex items-center justify-between mb-6 border-b-2 border-[#ff00ff] pb-4">
        <div className="flex items-center gap-3">
          <TerminalSquare className="text-[#00ffff]" size={28} />
          <div>
            <h3 className="font-bold text-2xl text-white glitch-text uppercase" data-text={currentTrack.title}>{currentTrack.title}</h3>
            <p className="text-[#ff00ff] text-sm tracking-widest">SRC: {currentTrack.artist}</p>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="text-xs text-[#00ffff] mb-1 flex justify-between tracking-widest">
        <span>DECODING_PROGRESS</span>
        <span>{Math.round(progress)}%</span>
      </div>
      <div 
        className="h-4 bg-gray-900 border border-[#00ffff] mb-6 cursor-pointer relative"
        onClick={handleProgressClick}
      >
        <div 
          className="absolute top-0 left-0 h-full bg-[#ff00ff]"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button onClick={() => setIsMuted(!isMuted)} className="text-[#00ffff] hover:text-[#ff00ff] p-2 bg-gray-900 border border-[#00ffff]">
            {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={isMuted ? 0 : volume}
            onChange={(e) => {
              setVolume(parseFloat(e.target.value));
              if (isMuted) setIsMuted(false);
            }}
            className="w-24 h-2 bg-gray-900 appearance-none cursor-pointer border border-[#00ffff]"
            style={{ accentColor: '#ff00ff' }}
          />
        </div>

        <div className="flex items-center gap-2">
          <button onClick={prevTrack} className="text-[#00ffff] hover:text-black hover:bg-[#00ffff] p-2 border border-[#00ffff] transition-colors">
            <SkipBack size={18} />
          </button>
          
          <button onClick={togglePlay} className="p-3 bg-[#ff00ff] text-black hover:bg-[#00ffff] transition-colors border-2 border-transparent hover:border-white">
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>
          
          <button onClick={nextTrack} className="text-[#00ffff] hover:text-black hover:bg-[#00ffff] p-2 border border-[#00ffff] transition-colors">
            <SkipForward size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
