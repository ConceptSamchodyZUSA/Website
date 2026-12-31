import React, { useEffect, useRef, useState } from 'react';
import { FileCheck2, Gavel, KeyRound, Ship } from 'lucide-react';
import { PORTS, STAGES } from '../../utils/globe';
import { createGlobe } from './globeEngine';

const ICONS = [Gavel, Ship, FileCheck2, KeyRound];

const RouteGlobe = () => {
  const canvasRef = useRef(null);
  const globeRef = useRef(null);
  const stepsRef = useRef(null);
  const [activeStage, setActiveStage] = useState(0);
  const [activePort, setActivePort] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const globe = createGlobe(canvas, context, {
      animate: !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
      onJourney: ({ stage, progress, port }) => {
        setActiveStage(stage);
        setActivePort(port);
        stepsRef.current?.style.setProperty('--stage-progress', progress.toFixed(3));
      }
    });
    globeRef.current = globe;
    // The static (reduced motion) view is drawn once, so redraw it when the label font arrives.
    document.fonts?.ready.then(() => {
      if (globeRef.current === globe) globe.resize();
    });

    const resizeObserver = new ResizeObserver(globe.resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) globe.start();
      else globe.stop();
    });
    resizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);

    return () => {
      globe.stop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      globeRef.current = null;
    };
  }, []);

  const handlePointerDown = (event) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    globeRef.current?.grab(event.clientX, event.clientY);
  };

  return (
    <div className="route-globe">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label="Glob z trasami transportu aut z portów w USA do Gdyni"
        onPointerDown={handlePointerDown}
        onPointerMove={(event) => globeRef.current?.move(event.clientX, event.clientY)}
        onPointerUp={() => globeRef.current?.release()}
        onPointerCancel={() => globeRef.current?.release()}
      />
      <div className="route-ports" role="group" aria-label="Port załadunku w USA">
        {PORTS.map((port, index) => (
          <button
            key={port.id}
            type="button"
            className="gallery-chip"
            aria-pressed={index === activePort}
            onClick={() => globeRef.current?.selectPort(index)}
          >
            {port.name}
          </button>
        ))}
      </div>
      <ol ref={stepsRef} className="route-steps">
        {STAGES.map((stage, index) => {
          const Icon = ICONS[index];
          return (
            <li key={stage.id}>
              <button
                type="button"
                className={`route-step ${index < activeStage ? 'is-done' : ''}`}
                aria-current={index === activeStage ? 'step' : undefined}
                onClick={() => globeRef.current?.seek(index)}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{stage.label}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className="route-note">Trasy poglądowe — przebieg rejsu i przeładunki zależą od armatora.</p>
    </div>
  );
};

export default RouteGlobe;
