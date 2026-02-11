import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ChevronRight, RotateCcw, Play, PlusCircle, Trash2 } from 'lucide-react';
import logo from './assets/els_logo.jpg';
import './App.css';

const stages = {
  SPLASH: 'splash',
  PARTITIONS: 'partitions',
  ELEMENTS: 'elements',
  SPIN: 'spin',
  RESULT: 'result'
};

const Wheel = ({ options, onFinished }) => {
  const canvasRef = useRef(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const rotationRef = useRef(0);
  const animationRef = useRef(null);

  const colors = [
    '#6366f1', '#a855f7', '#ec4899', '#f43f5e',
    '#f59e0b', '#10b981', '#06b6d4', '#3b82f6'
  ];

  const drawWheel = (rotation) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const center = size / 2;
    const radius = center - 10;
    const sliceAngle = (2 * Math.PI) / options.length;

    ctx.clearRect(0, 0, size, size);

    options.forEach((opt, i) => {
      const angle = i * sliceAngle + rotation;
      ctx.beginPath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, angle, angle + sliceAngle);
      ctx.lineTo(center, center);
      ctx.fill();

      // Text
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(angle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = 'white';
      ctx.font = 'bold 16px Inter';
      ctx.fillText(opt, radius - 20, 5);
      ctx.restore();
    });

    // Center circle
    ctx.beginPath();
    ctx.arc(center, center, 20, 0, 2 * Math.PI);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 4;
    ctx.stroke();
  };

  useEffect(() => {
    drawWheel(0);
  }, [options]);

  const spin = () => {
    if (isSpinning) return;
    setIsSpinning(true);

    const extraRounds = 5 + Math.random() * 5;
    const targetRotation = rotationRef.current + extraRounds * 2 * Math.PI + Math.random() * 2 * Math.PI;
    const startRotation = rotationRef.current;
    const duration = 4000;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Quart easing out
      const easeOut = 1 - Math.pow(1 - progress, 4);
      const currentRotation = startRotation + (targetRotation - startRotation) * easeOut;

      rotationRef.current = currentRotation;
      drawWheel(currentRotation);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        // Calculate winner
        const normalizedRotation = rotationRef.current % (2 * Math.PI);
        const sliceAngle = (2 * Math.PI) / options.length;
        // The pointer is at the top (3*Math.PI/2 or -Math.PI/2)
        // We need to find which slice is at that position
        let winningIndex = Math.floor((1.5 * Math.PI - normalizedRotation) / sliceAngle) % options.length;
        if (winningIndex < 0) winningIndex += options.length;

        onFinished(options[winningIndex]);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  };

  return (
    <div className="wheel-container">
      <div className="wheel-pointer">
        <svg viewBox="0 0 24 24" fill="#ef4444">
          <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
        </svg>
      </div>
      <canvas
        ref={canvasRef}
        width={400}
        height={400}
        className="wheel"
        onClick={spin}
      />
      <div
        className="wheel-center-logo"
        onClick={spin}
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 20,
          cursor: 'pointer',
          width: '80px',
          height: '80px',
          borderRadius: '50%',
          overflow: 'hidden',
          border: '4px solid white',
          boxShadow: '0 0 15px rgba(0,0,0,0.3)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          background: 'white'
        }}
      >
        <motion.img
          src={logo}
          alt="ELC Logo"
          animate={isSpinning ? { rotate: 360 } : { rotate: 0 }}
          transition={isSpinning ? { repeat: Infinity, duration: 2, ease: "linear" } : {}}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
    </div>
  );
};

export default function App() {
  const [stage, setStage] = useState(stages.SPLASH);
  const [count, setCount] = useState(5);
  const [options, setOptions] = useState([]);
  const [winner, setWinner] = useState(null);
  const [remainingOptions, setRemainingOptions] = useState([]);

  useEffect(() => {
    if (stage === stages.SPLASH) {
      const timer = setTimeout(() => {
        setStage(stages.PARTITIONS);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [stage]);

  const handlePartitionsNext = () => {
    setOptions(Array(parseInt(count)).fill('').map((_, i) => `Option ${i + 1}`));
    setStage(stages.ELEMENTS);
  };

  const handleElementsNext = () => {
    setRemainingOptions([...options]);
    setStage(stages.SPIN);
  };

  const handleSpinFinished = (selected) => {
    setWinner(selected);
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#6366f1', '#a855f7', '#ec4899']
    });
    setTimeout(() => {
      setStage(stages.RESULT);
    }, 1000);
  };

  const handleSpinAgain = () => {
    setStage(stages.SPIN);
    setWinner(null);
  };

  const handleNextSpin = () => {
    const newOptions = remainingOptions.filter(opt => opt !== winner);
    if (newOptions.length === 0) {
      alert("No more options left! Starting over.");
      setStage(stages.PARTITIONS);
    } else {
      setRemainingOptions(newOptions);
      setWinner(null);
      setStage(stages.SPIN);
    }
  };

  const handleSpinFromStart = () => {
    setRemainingOptions([...options]);
    setWinner(null);
    setStage(stages.SPIN);
  };

  const handleNewWheel = () => {
    setCount(5);
    setOptions([]);
    setWinner(null);
    setRemainingOptions([]);
    setStage(stages.PARTITIONS);
  };

  return (
    <div className="app-container">
      <AnimatePresence mode="wait">
        {stage === stages.SPLASH && (
          <motion.div
            key="splash"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="splash-screen"
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2rem' }}
          >
            <motion.img
              src={logo}
              alt="Logo"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              style={{ width: '150px', borderRadius: '50%', boxShadow: '0 0 30px rgba(99, 102, 241, 0.4)' }}
            />
            <div className="splash-text">Welcome els fam</div>
          </motion.div>
        )}

        {stage === stages.PARTITIONS && (
          <motion.div
            key="partitions"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="card"
          >
            <h2 className="winner-text" style={{ fontSize: '1.5rem', textAlign: 'left' }}>How many partitions?</h2>
            <input
              type="number"
              value={count}
              onChange={(e) => setCount(e.target.value)}
              placeholder="Enter number (e.g. 5)"
              min="2"
              max="50"
              style={{ fontSize: '1.5rem', textAlign: 'center' }}
            />
            <button className="primary-button" onClick={handlePartitionsNext}>
              Next <ChevronRight size={20} style={{ verticalAlign: 'middle' }} />
            </button>
          </motion.div>
        )}

        {stage === stages.ELEMENTS && (
          <motion.div
            key="elements"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="card"
          >
            <h2 className="winner-text" style={{ fontSize: '1.5rem', textAlign: 'left' }}>Name your options</h2>
            <div className="partition-list">
              {options.map((opt, i) => (
                <div key={i} style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    value={opt}
                    onChange={(e) => {
                      const newOptions = [...options];
                      newOptions[i] = e.target.value;
                      setOptions(newOptions);
                    }}
                    placeholder={`Name for #${i + 1}`}
                  />
                </div>
              ))}
            </div>
            <div className="button-group">
              <button className="secondary-button" onClick={() => setStage(stages.PARTITIONS)}>
                Back
              </button>
              <button className="primary-button" onClick={handleElementsNext} style={{ flex: 2 }}>
                Start Spinning <Play size={20} style={{ verticalAlign: 'middle', marginLeft: '0.5rem' }} />
              </button>
            </div>
          </motion.div>
        )}

        {stage === stages.SPIN && (
          <motion.div
            key="spin"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}
          >
            <Wheel options={remainingOptions} onFinished={handleSpinFinished} />
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <button className="secondary-button" onClick={() => setStage(stages.ELEMENTS)} style={{ padding: '0.5rem 1rem' }}>
                Edit Names
              </button>
              <p style={{ opacity: 0.6, margin: 0 }}>Click wheel to spin!</p>
            </div>
          </motion.div>
        )}

        {stage === stages.RESULT && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="card result-screen"
          >
            <div style={{ fontSize: '1.2rem', opacity: 0.7 }}>We have a winner!</div>
            <motion.div
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', damping: 10 }}
              className="winner-text"
            >
              {winner}
            </motion.div>
            <div className="button-group-grid">
              <button className="secondary-button" onClick={handleSpinAgain}>
                <RotateCcw size={18} /> Spin Again
              </button>
              <button className="primary-button" onClick={handleNextSpin}>
                Next Spin
              </button>
              <button className="outline-button" onClick={handleSpinFromStart}>
                <Play size={18} /> Spin from Start
              </button>
              <button className="text-button" onClick={handleNewWheel}>
                New Wheel
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
