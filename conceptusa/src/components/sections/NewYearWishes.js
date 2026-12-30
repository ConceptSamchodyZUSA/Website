import React from 'react';
import { ArrowRight } from 'lucide-react';
import { getNewYearState } from '../../utils/newYear';

const ChampagneGlass = ({ side }) => (
  <svg className={`new-year-glass new-year-glass--${side}`} viewBox="0 0 60 160">
    <path className="new-year-glass-drink" d="M14 34h32c-1 30-6 48-16 48S15 64 14 34Z" />
    <path className="new-year-glass-outline" d="M13 8h34c2 46-3 76-17 76S11 54 13 8ZM30 84v62M13 150c8-5 26-5 34 0" />
    <circle cx="25" cy="66" r="1.8" />
    <circle cx="34" cy="52" r="1.4" />
    <circle cx="28" cy="41" r="1.1" />
  </svg>
);

const NewYearWishes = ({ scrollToSection }) => {
  const { year } = getNewYearState();

  return (
    <section id="wishes" className="new-year-wishes" aria-labelledby="wishes-heading">
      <div className="new-year-bubbles" aria-hidden="true">
        {Array.from({ length: 18 }, (_, index) => (
          <span
            key={index}
            style={{
              left: `${(index * 53 + 7) % 100}%`,
              width: `${4 + (index % 4) * 3}px`,
              height: `${4 + (index % 4) * 3}px`,
              animationDuration: `${7 + (index % 5) * 1.6}s`,
              animationDelay: `${-(index * 1.3)}s`
            }}
          />
        ))}
      </div>

      <div className="new-year-toast" aria-hidden="true">
        <ChampagneGlass side="left" />
        <ChampagneGlass side="right" />
        <span className="new-year-clink" />
      </div>

      <h2 id="wishes-heading" className="new-year-wishes-heading">Do siego {year} roku!</h2>
      <p className="new-year-wishes-copy">
        Szerokiej drogi, pełnego baku i samych zielonych świateł. A jeśli w Twoich postanowieniach
        jest auto zza oceanu — pomożemy je spełnić.
      </p>
      <button
        type="button"
        onClick={() => scrollToSection('order')}
        className="neon-cta inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-concept-red px-7 text-sm font-semibold text-white"
      >
        Spełnij postanowienie
        <ArrowRight size={17} aria-hidden="true" />
      </button>
    </section>
  );
};

export default NewYearWishes;
