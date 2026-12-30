import React, { useEffect, useRef, useState } from 'react';
import { PartyPopper } from 'lucide-react';
import { getNewYearState } from '../../utils/newYear';
import { createFireworks } from './fireworksEngine';

const CELEBRATE_EVENT = 'new-year:celebrate';
const celebrate = () => window.dispatchEvent(new Event(CELEBRATE_EVENT));
const prefersReducedMotion = () => Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

export const NewYearFireworks = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = !prefersReducedMotion() && canvas.getContext('2d');
    if (!context) return undefined;

    const show = createFireworks(canvas, context);
    const stage = canvas.parentElement;

    const handlePointerDown = (event) => {
      if (event.button !== 0 || event.target.closest('a, button, input, textarea')) return;
      const { left, top } = canvas.getBoundingClientRect();
      show.launch(event.clientX - left, event.clientY - top);
    };

    const resizeObserver = new ResizeObserver(show.resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) show.start();
      else show.stop();
    });

    resizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    stage.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener(CELEBRATE_EVENT, show.celebrate);

    return () => {
      show.stop();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      stage.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener(CELEBRATE_EVENT, show.celebrate);
    };
  }, []);

  return <canvas ref={canvasRef} className="new-year-fireworks" aria-hidden="true" />;
};

export const NewYearGarland = () => {
  const swags = 6;
  const bulbsPerSwag = 5;
  const wire = Array.from({ length: swags }, (_, index) => `Q ${index * 100 + 50} 40 ${(index + 1) * 100} 4`).join(' ');

  return (
    <div className="new-year-garland" aria-hidden="true">
      <svg viewBox={`0 0 ${swags * 100} 40`} preserveAspectRatio="none">
        <path d={`M 0 4 ${wire}`} vectorEffect="non-scaling-stroke" />
      </svg>
      {Array.from({ length: swags * bulbsPerSwag }, (_, index) => {
        const position = ((index % bulbsPerSwag) + 0.5) / bulbsPerSwag;

        return (
          <span
            key={index}
            className="new-year-bulb"
            style={{
              left: `${((index + 0.5) / (swags * bulbsPerSwag)) * 100}%`,
              top: `${4 + 72 * position * (1 - position)}px`,
              animationDelay: `${(index % 3) * -0.8}s`
            }}
          />
        );
      })}
    </div>
  );
};

export const NewYearCountdown = () => {
  const [countdown, setCountdown] = useState(getNewYearState);
  const wasCelebrating = useRef(countdown.isCelebrating);

  useEffect(() => {
    const timer = window.setInterval(() => setCountdown(getNewYearState()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (countdown.isCelebrating && !wasCelebrating.current) celebrate();
    wasCelebrating.current = countdown.isCelebrating;
  }, [countdown.isCelebrating]);

  const units = [
    { value: countdown.days, label: 'dni' },
    { value: countdown.hours, label: 'godz.' },
    { value: countdown.minutes, label: 'min' },
    { value: countdown.seconds, label: 'sek' }
  ];

  return (
    <div className="new-year-countdown">
      {countdown.isCelebrating ? (
        <p className="new-year-greeting" role="status">Szczęśliwego Nowego Roku {countdown.year}!</p>
      ) : (
        <div className="new-year-countdown-timer" role="timer" aria-label="Odliczanie do Nowego Roku">
          <span className="new-year-countdown-label">Do nowego roku</span>
          <div className="new-year-countdown-units">
            {units.map(({ value, label }) => (
              <span className="new-year-countdown-unit" key={label}>
                <strong>{String(value).padStart(2, '0')}</strong>
                <span>{label}</span>
              </span>
            ))}
          </div>
        </div>
      )}
      {!prefersReducedMotion() && (
        <button type="button" className="new-year-celebrate" onClick={celebrate}>
          <PartyPopper size={15} aria-hidden="true" />
          Odpal fajerwerki
        </button>
      )}
    </div>
  );
};
