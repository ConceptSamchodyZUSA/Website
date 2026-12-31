import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useCountUp } from '../../hooks/useAnimations';
import RouteGlobe from '../ui/RouteGlobe';

const Hero = ({ isVisible, scrollToSection }) => {
  const { ref: carsCountRef, count: carsCount } = useCountUp(2000, 2200);
  const { ref: safetyCountRef, count: safetyCount } = useCountUp(100, 1800);
  const stats = [
    { ref: carsCountRef, value: `+${carsCount}`, label: 'sprowadzonych aut' },
    { ref: safetyCountRef, value: `${safetyCount}%`, label: 'pełna dokumentacja' },
    { value: '24h', label: 'czas odpowiedzi' }
  ];

  return (
    <section id="home" className={`hero-section ${isVisible ? 'visible' : ''}`}>
      <div className="hero-backdrop" aria-hidden="true" />

      <div className="hero-layout">
        <div className="hero-copy hero-intro">
          <p className="eyebrow">Amerykańska motoryzacja · import od A do Z</p>

          <h1 className="hero-heading">
            Ikony z Ameryki
            <span className="hero-heading-accent">na Twoich zasadach.</span>
          </h1>
        </div>

        {/* Sits between the headline and the details so phones show it on the first screen. */}
        <RouteGlobe />

        <div className="hero-copy hero-details">
          <p className="mb-9 max-w-lg text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            Znajdziemy, sprawdzimy i dostarczymy auto, którego naprawdę chcesz. Ty wybierasz samochód — my zajmujemy się całą resztą.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => scrollToSection('portfolio')}
              className="neon-cta group inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-concept-red px-7 text-sm font-semibold text-white transition-colors hover:bg-red-700"
            >
              Zobacz dostępne auta
              <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => scrollToSection('order')}
              className="neon-outline-cta inline-flex min-h-14 items-center justify-center gap-3 rounded-full border border-white/20 bg-white/[0.04] px-7 text-sm font-semibold text-white transition-colors hover:bg-white/[0.1]"
            >
              Zapytaj o import
              <ArrowRight size={17} />
            </button>
          </div>

          <dl className="hero-stats">
            {stats.map(({ ref, value, label }) => (
              <div key={label} ref={ref}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
};

export default Hero;
