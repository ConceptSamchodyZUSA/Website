import React from 'react';
import { Anchor, ArrowRight, BadgeDollarSign, Banknote, Check, FileText, Shield, Star, Truck } from 'lucide-react';
import SectionHeading from '../ui/SectionHeading';
import { trackSpotlight } from '../../utils/spotlight';

const REASONS = [
  {
    icon: Shield,
    title: 'Bezpieczeństwo na pierwszy rzut oka',
    text: 'Każdy sprowadzany przez nas samochód posiada sprawdzoną historię CarFax i pełną dokumentację aukcyjną. Nie ma miejsca na domysły.',
    wide: true
  },
  { icon: BadgeDollarSign, title: 'Najlepsze ceny', text: 'Import bezpośrednio z USA bez drogich pośredników krajowych.' },
  { icon: Truck, title: 'Północna logistyka', text: 'Od zakupu po rejestrację - organizujemy transport prosto z portu w Gdyni.' },
  {
    icon: Star,
    title: 'Wieloletnie doświadczenie',
    text: 'Setki zadowolonych klientów i perfekcyjnie sprowadzonych aut, ugruntowane lata na dynamicznym rynku importu aut z za wielkiej wody.',
    wide: true
  }
];

const PLANS = [
  {
    title: 'Auto na gotowo',
    tag: 'Pełna obsługa',
    points: ['Sprowadzone z USA', 'Naprawione i sprawdzone', 'Zarejestrowane w Polsce', 'Wszystkie opłaty uregulowane'],
    highlight: 'Gotowe do jazdy!',
    message: 'Interesuje mnie opcja „Auto na gotowo”.',
    featured: true
  },
  {
    title: 'Samochód pod dom',
    tag: 'Niższa cena',
    points: ['Zakup w USA według Twoich wymagań', 'Transport do Polski', 'Odprawa celna w porcie Gdynia', 'Bez naprawy i rejestracji'],
    highlight: 'Niższa cena - większa elastyczność!',
    message: 'Interesuje mnie opcja „Samochód pod dom”.'
  }
];

const SERVICES = [
  { icon: FileText, title: 'Pełna faktura VAT', text: 'Na każdy sprzedany samochód wystawiamy pełną fakturę VAT. Działamy w pełni legalnie i transparentnie.' },
  { icon: Banknote, title: 'Kredyty i leasingi', text: 'Oferujemy możliwość finansowania zakupu poprzez kredyt lub leasing. Pomożemy dobrać najlepszą opcję!' },
  { icon: Anchor, title: 'Port Gdynia', text: 'Wszystkie odprawy celne realizujemy wyłącznie przez port w Gdyni. Szybko, sprawnie i bezpiecznie!' }
];

const About = ({ isVisible, requestOffer }) => (
  <section id="about" className={`section-block ${isVisible ? 'visible' : ''}`}>
    <div className="section-container">
      <SectionHeading eyebrow="Dlaczego my" title="Dlaczego" accent="CONCEPT?" />

      <div className="grid gap-5 md:grid-cols-3">
        {REASONS.map(({ icon: Icon, title, text, wide }) => (
          <article key={title} className={`surface flex flex-col p-8 ${wide ? 'md:col-span-2' : ''}`} onPointerMove={trackSpotlight}>
            <span className="surface-icon"><Icon size={24} aria-hidden="true" /></span>
            <h3 className="mb-3 mt-10 text-xl font-bold text-white sm:text-2xl">{title}</h3>
            <p className="max-w-xl font-light leading-relaxed text-slate-400">{text}</p>
          </article>
        ))}
      </div>

      <div className="mt-28">
        <h3 className="subsection-title">Nasza specjalizacja</h3>
        <p className="section-lead mx-auto mb-10 text-center">
          Specjalizujemy się głównie w markach grupy <strong className="font-semibold text-white">Stellantis</strong>
        </p>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {['Chrysler', 'Dodge', 'Jeep', 'Fiat', 'Alfa Romeo'].map((brand) => (
            <li key={brand} className="surface brand-tile" onPointerMove={trackSpotlight}>{brand}</li>
          ))}
        </ul>
        <p className="mt-6 text-center text-sm font-light text-slate-400">
          oraz inne prestiżowe marki amerykańskie jak <span className="font-medium text-white">Ford</span> czy <span className="font-medium text-white">Chevrolet</span>
        </p>
      </div>

      <div className="mt-28">
        <h3 className="subsection-title mb-10">Formy zakupu</h3>
        <div className="mx-auto grid max-w-5xl gap-5 md:grid-cols-2">
          {PLANS.map((plan) => (
            <article key={plan.title} className={`surface flex flex-col p-8 sm:p-10 ${plan.featured ? 'surface--featured' : ''}`} onPointerMove={trackSpotlight}>
              <p className="eyebrow mb-3">{plan.tag}</p>
              <h4 className="mb-7 text-3xl font-bold text-white">{plan.title}</h4>
              <ul className="mb-8 space-y-4 font-light text-slate-300">
                {plan.points.map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <Check size={18} className="mt-1 shrink-0 text-concept-red-light" aria-hidden="true" />
                    {point}
                  </li>
                ))}
              </ul>
              <p className="mb-8 mt-auto border-t border-white/10 pt-6 font-semibold text-white">{plan.highlight}</p>
              <button
                type="button"
                onClick={() => requestOffer(plan.message)}
                className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold text-white ${plan.featured
                  ? 'neon-cta bg-concept-red hover:bg-concept-red-dark'
                  : 'neon-outline-cta border border-white/20 bg-white/[0.04] hover:bg-white/10'
                  }`}
              >
                Zapytaj o tę opcję <ArrowRight size={16} aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </div>

      <div className="mt-28">
        <h3 className="subsection-title mb-10">Obsługa finansowa i logistyczna</h3>
        <div className="grid gap-5 md:grid-cols-3">
          {SERVICES.map(({ icon: Icon, title, text }) => (
            <article key={title} className="surface p-8" onPointerMove={trackSpotlight}>
              <span className="surface-icon surface-icon--silver"><Icon size={24} aria-hidden="true" /></span>
              <h4 className="mb-3 mt-6 text-lg font-bold text-white">{title}</h4>
              <p className="text-sm font-light leading-relaxed text-slate-400">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  </section>
);

export default About;
