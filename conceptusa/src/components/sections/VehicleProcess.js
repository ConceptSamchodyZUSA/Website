import React, { useState } from 'react';
import { ArrowRight, ClipboardCheck, FileCheck2, Gavel, KeyRound, MessageSquare, Search, Ship, Wrench } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';

const PROCESSES = {
  ready: {
    label: 'Auto na gotowo',
    summaryTitle: 'Pełna obsługa',
    summary: 'Wszystko robimy my - od zakupu w USA, przez naprawę i rejestrację. Auto gotowe do jazdy od pierwszego dnia!',
    message: 'Interesuje mnie opcja „Auto na gotowo”.',
    steps: [
      { icon: Gavel, title: 'Zakup w USA', desc: 'Aukcje w USA' },
      { icon: Ship, title: 'Transport', desc: 'Port Gdynia' },
      { icon: FileCheck2, title: 'Odprawa celna', desc: 'W Gdyni' },
      { icon: Wrench, title: 'Naprawa', desc: 'Pełny serwis' },
      { icon: ClipboardCheck, title: 'Rejestracja', desc: 'W Polsce' },
      { icon: KeyRound, title: 'Odbiór', desc: 'Gotowe z kluczykiem' }
    ]
  },
  custom: {
    label: 'Auto pod dom',
    summaryTitle: 'Niższa cena',
    summary: 'Zajmujemy się zakupem, transportem i odprawą celną. Ty sam decydujesz o naprawie i rejestracji - pełna kontrola kosztów.',
    message: 'Interesuje mnie opcja „Samochód pod dom”.',
    steps: [
      { icon: MessageSquare, title: 'Kontakt', desc: 'Powiedz czego szukasz' },
      { icon: Search, title: 'Wyszukiwanie i zakup', desc: 'Kupujemy auto w USA' },
      { icon: Ship, title: 'Transport i odprawa', desc: 'Odprawa celna w Gdyni' },
      { icon: KeyRound, title: 'Odbiór', desc: 'Odbierasz auto, ty naprawiasz' }
    ]
  }
};

const VehicleProcess = ({ isVisible, requestOffer }) => {
  const [processType, setProcessType] = useState('ready');
  const process = PROCESSES[processType];

  return (
    <section id="process" className={`section-block section-block--raised ${isVisible ? 'visible' : ''}`}>
      <div className="section-container">
        <SectionHeading eyebrow="Od aukcji po kluczyki" title="Jak to" accent="działa?" description="Wybierz opcję, która Cię interesuje" />

        <div className="mb-16 flex justify-center">
          <div className="gallery-segmented">
            {Object.entries(PROCESSES).map(([id, { label }]) => (
              <button key={id} type="button" aria-pressed={processType === id} onClick={() => setProcessType(id)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <ol key={processType} className="timeline" style={{ '--steps': process.steps.length }}>
          {process.steps.map(({ icon: Icon, title, desc }, index) => (
            <li key={title} className="timeline-step" style={{ '--step': index }}>
              <span className="timeline-node"><Icon size={22} aria-hidden="true" /></span>
              <div>
                <p className="timeline-number">Krok {index + 1}</p>
                <h3 className="mb-1 text-base font-bold text-white">{title}</h3>
                <p className="text-sm font-light leading-relaxed text-slate-400">{desc}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="surface mx-auto mt-16 flex max-w-4xl flex-col items-center gap-6 p-8 text-center md:flex-row md:text-left">
          <p className="flex-1 font-light leading-relaxed text-slate-300">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-concept-red-light">{process.summaryTitle}</span>
            {process.summary}
          </p>
          <button
            type="button"
            onClick={() => requestOffer(process.message)}
            className="neon-cta inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-concept-red px-6 text-sm font-semibold text-white"
          >
            Zapytaj o tę opcję <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default VehicleProcess;
