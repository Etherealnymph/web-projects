'use client';

import { useEffect, useRef } from 'react';

import './Threads.css';

import { mountThreads } from './threads-engine';

const Threads = ({ className = '', ...props }) => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const engine = useRef(null);
  const initial = useRef(props);
  useEffect(() => {
    engine.current = mountThreads(containerRef.current, canvasRef.current, initial.current);
    return () => engine.current?.dispose();
  }, []);
  useEffect(() => {
    engine.current?.update(props);
  });

  return (
    <div ref={containerRef} className={`threads-container${className ? ` ${className}` : ''}`}>
      <canvas ref={canvasRef} className="threads-canvas" aria-hidden="true" />
    </div>
  );
};

export default Threads;
