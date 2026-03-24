import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useInterval } from 'usehooks-ts';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };

type Point = { x: number; y: number };

const generateFood = (snake: Point[]): Point => {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    if (!snake.some((segment) => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
};

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
}

export const SnakeGame: React.FC<SnakeGameProps> = ({ onScoreChange }) => {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);

  const directionRef = useRef(direction);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setScore(0);
    onScoreChange(0);
    setGameOver(false);
    setIsPaused(false);
    setFood(generateFood(INITIAL_SNAKE));
  };

  useEffect(() => {
    setFood(generateFood(snake));
  }, []);

  const moveSnake = useCallback(() => {
    if (gameOver || isPaused) return;

    const head = snake[0];
    const newHead = {
      x: head.x + directionRef.current.x,
      y: head.y + directionRef.current.y,
    };

    if (
      newHead.x < 0 ||
      newHead.x >= GRID_SIZE ||
      newHead.y < 0 ||
      newHead.y >= GRID_SIZE
    ) {
      setGameOver(true);
      return;
    }

    if (snake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
      setGameOver(true);
      return;
    }

    const newSnake = [newHead, ...snake];

    if (newHead.x === food.x && newHead.y === food.y) {
      const newScore = score + 10;
      setScore(newScore);
      onScoreChange(newScore);
      setFood(generateFood(newSnake));
      setSnake(newSnake);
    } else {
      newSnake.pop();
      setSnake(newSnake);
    }
  }, [snake, food, gameOver, isPaused, score, onScoreChange]);

  useInterval(moveSnake, gameOver || isPaused ? null : 70);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ') {
        if (gameOver) {
          resetGame();
        } else {
          setIsPaused((p) => !p);
        }
        return;
      }

      if (gameOver || isPaused) return;

      const currentDir = directionRef.current;
      
      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (currentDir.y !== 1) directionRef.current = { x: 0, y: -1 };
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (currentDir.y !== -1) directionRef.current = { x: 0, y: 1 };
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (currentDir.x !== 1) directionRef.current = { x: -1, y: 0 };
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (currentDir.x !== -1) directionRef.current = { x: 1, y: 0 };
          break;
      }
      setDirection(directionRef.current);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameOver, isPaused]);

  return (
    <div className="relative flex flex-col items-center justify-center p-4">
      <div 
        className="relative bg-black border-glitch overflow-hidden"
        style={{
          width: `${GRID_SIZE * 20}px`,
          height: `${GRID_SIZE * 20}px`,
        }}
      >
        {/* Grid Background */}
        <div 
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: 'linear-gradient(#00ffff 1px, transparent 1px), linear-gradient(90deg, #00ffff 1px, transparent 1px)',
            backgroundSize: '20px 20px'
          }}
        />

        {/* Food */}
        <div
          className="absolute bg-[#ff00ff] animate-pulse"
          style={{
            left: `${food.x * 20}px`,
            top: `${food.y * 20}px`,
            width: '20px',
            height: '20px',
            border: '2px solid #ffffff',
          }}
        />

        {/* Snake */}
        {snake.map((segment, index) => {
          const isHead = index === 0;
          return (
            <div
              key={`${segment.x}-${segment.y}-${index}`}
              className="absolute"
              style={{
                left: `${segment.x * 20}px`,
                top: `${segment.y * 20}px`,
                width: '20px',
                height: '20px',
                backgroundColor: isHead ? '#ffffff' : '#00ffff',
                border: '1px solid #ff00ff',
                zIndex: 100 - index,
              }}
            />
          );
        })}

        {/* Overlays */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center z-10 gap-6 border-4 border-[#ff00ff]">
            <h2 className="text-6xl font-mono text-white glitch-text uppercase tracking-widest text-center leading-none" data-text="SYSTEM FAILURE">SYSTEM<br/>FAILURE</h2>
            <p className="text-[#00ffff] font-mono text-xl bg-black px-2">DATA_CORRUPTED</p>
            <button
              onClick={resetGame}
              className="mt-4 px-6 py-3 bg-[#ff00ff] text-white font-mono uppercase font-bold hover:bg-[#00ffff] hover:text-black transition-colors border-2 border-white"
            >
              INITIATE_REBOOT
            </button>
          </div>
        )}

        {isPaused && !gameOver && (
          <div className="absolute inset-0 bg-black/90 flex items-center justify-center z-10 border-4 border-[#00ffff]">
            <h2 className="text-5xl font-mono text-white glitch-text uppercase tracking-widest text-center leading-none" data-text="CONNECTION LOST">CONNECTION<br/>LOST</h2>
          </div>
        )}
      </div>
      
      <div className="mt-6 flex gap-4 text-xs text-[#00ffff] uppercase font-mono bg-black p-2 border border-[#ff00ff]">
        <span>&gt; INPUT: [W,A,S,D] OR [ARROWS]</span>
        <span>&gt; INTERRUPT: [SPACE]</span>
      </div>
    </div>
  );
};
