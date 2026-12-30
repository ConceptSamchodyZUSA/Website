import React, { useEffect, useState } from 'react';

const getCountdown = () => {
  const now = new Date();
  const nextNewYear = new Date(now.getFullYear() + 1, 0, 1);
  const remainingSeconds = Math.max(0, Math.floor((nextNewYear - now) / 1000));

  return {
    days: Math.floor(remainingSeconds / 86400),
    hours: Math.floor((remainingSeconds % 86400) / 3600),
    minutes: Math.floor((remainingSeconds % 3600) / 60),
    seconds: remainingSeconds % 60
  };
};

export const NewYearFireworks = () => {
  const fireworks = [
    { top: '20%', left: '64%', delay: '0s', color: 'gold' },
    { top: '39%', left: '88%', delay: '1.1s', color: 'mint' },
    { top: '9%', left: '45%', delay: '2.2s', color: 'rose' },
    { top: '64%', left: '73%', delay: '3.1s', color: 'gold' }
  ];
  const sparkCount = 30;

  return (
    <div className="new-year-fireworks" aria-hidden="true">
      {fireworks.map((firework, index) => (
        <span
          key={index}
          className={`new-year-firework new-year-firework--${firework.color}`}
          style={{
            top: firework.top,
            left: firework.left,
            '--firework-delay': firework.delay
          }}
        >
          {Array.from({ length: sparkCount }, (_, sparkIndex) => {
            const angleSeed = Math.sin((sparkIndex + 1) * 12.9898) * 43758.5453;
            const distanceSeed = Math.sin((sparkIndex + 1) * 39.346) * 19341.17;
            const angleVariation = angleSeed - Math.floor(angleSeed);
            const distanceVariation = distanceSeed - Math.floor(distanceSeed);
            const angle = (sparkIndex * 360) / sparkCount + (angleVariation - 0.5) * 9;
            const angleRadians = (angle * Math.PI) / 180;
            const distance = 56 + distanceVariation * 62;
            const fall = 12 + distanceVariation * 16;
            const sparkX = Math.sin(angleRadians) * distance;
            const sparkY = -Math.cos(angleRadians) * distance;
            const tailLength = 10 + distanceVariation * 12;

            return (
              <span
                key={sparkIndex}
                className="new-year-firework-spark"
                style={{
                  '--spark-angle': `${angle}deg`,
                  '--spark-mid-x': `${Math.round(sparkX * 0.35)}px`,
                  '--spark-mid-y': `${Math.round(sparkY * 0.35)}px`,
                  '--spark-x': `${Math.round(sparkX)}px`,
                  '--spark-y': `${Math.round(sparkY)}px`,
                  '--spark-fall-x': `${Math.round(sparkX * 1.08)}px`,
                  '--spark-fall-y': `${Math.round(sparkY * 1.08 + fall)}px`,
                  '--spark-end-x': `${Math.round(sparkX * 1.14)}px`,
                  '--spark-end-y': `${Math.round(sparkY * 1.14 + fall * 2)}px`,
                  '--spark-tail': `${tailLength}px`,
                  '--spark-delay': `${(angleVariation * 0.12).toFixed(2)}s`
                }}
              />
            );
          })}
        </span>
      ))}
    </div>
  );
};

export const NewYearCountdown = () => {
  const [countdown, setCountdown] = useState(getCountdown);

  useEffect(() => {
    const timer = window.setInterval(() => setCountdown(getCountdown()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const units = [
    { value: countdown.days, label: 'dni' },
    { value: countdown.hours, label: 'godz.' },
    { value: countdown.minutes, label: 'min' },
    { value: countdown.seconds, label: 'sek' }
  ];

  return (
    <div className="new-year-countdown" role="timer" aria-label="Odliczanie do Nowego Roku">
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
  );
};
