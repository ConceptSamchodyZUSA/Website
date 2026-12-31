import React from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import CarCard from '../ui/CarCard';
import SectionHeading from '../ui/SectionHeading';
import { formatCarCount, SORT_OPTIONS } from '../../utils/carFilters';

const CarGallery = ({
  isVisible,
  activeFilter,
  setActiveFilter,
  query,
  setQuery,
  brandFilter,
  setBrandFilter,
  brands,
  sortBy,
  setSortBy,
  resetFilters,
  requestOffer,
  loading,
  filteredCars,
  currentCars,
  getCarImages,
  openCarModal,
  getDrivetrainIcon,
  getDrivetrainLabel,
  totalPages,
  currentPage,
  setCurrentPage,
  scrollToSection
}) => {
  const wanted = [brandFilter, query.trim()].filter(Boolean).join(' ');
  const isNarrowed = Boolean(wanted) || activeFilter !== 'all';

  return (
    <section id="portfolio" className={`section-block section-block--raised ${isVisible ? 'visible' : ''}`}>
      <div className="section-container">
        <SectionHeading
          eyebrow="Nasza oferta"
          title="Auta z"
          accent="charakterem."
          description="Sprawdzone samochody z USA, gotowe na kolejnego właściciela."
          align="left"
        />

        <div className="gallery-toolbar">
          <div className="gallery-segmented">
            {[
              { id: 'all', label: 'Wszystkie' },
              { id: 'available', label: 'Dostępne' },
              { id: 'sold', label: 'Sprzedane' }
            ].map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveFilter(filter.id)}
                aria-pressed={activeFilter === filter.id}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <label className="gallery-field gallery-search">
            <Search size={17} aria-hidden="true" />
            <span className="sr-only">Szukaj auta</span>
            <input
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Szukaj: marka, model, rocznik"
            />
            {query && (
              <button type="button" aria-label="Wyczyść wyszukiwanie" onClick={() => setQuery('')}>
                <X size={15} />
              </button>
            )}
          </label>

          <label className="gallery-field">
            <span className="sr-only">Sortowanie</span>
            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              {SORT_OPTIONS.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {brands.length > 1 && brands.map((brand) => (
              <button
                key={brand}
                type="button"
                className="gallery-chip"
                aria-pressed={brandFilter === brand}
                onClick={() => setBrandFilter(brandFilter === brand ? '' : brand)}
              >
                {brand}
              </button>
            ))}
          </div>
          {!loading && (
            <p className="ml-auto text-sm text-slate-500" role="status">{formatCarCount(filteredCars.length)}</p>
          )}
        </div>

        {/* Loading Skeletons */}
        {loading && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8" role="status" aria-label="Ładowanie samochodów">
            <span className="sr-only">Ładowanie listy samochodów...</span>
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="glass rounded-2xl overflow-hidden border border-white/5" aria-hidden="true">
                <div className="h-56 animate-[shimmer_2s_infinite] bg-gradient-to-r from-white/5 via-white/10 to-white/5 bg-[length:400%_100%]"></div>
                <div className="p-6 space-y-4">
                  <div className="h-6 animate-[shimmer_2s_infinite] bg-white/10 rounded w-3/4"></div>
                  <div className="flex gap-4">
                    <div className="h-4 animate-[shimmer_2s_infinite] bg-white/10 rounded w-20"></div>
                    <div className="h-4 animate-[shimmer_2s_infinite] bg-white/10 rounded w-24"></div>
                  </div>
                  <div className="flex gap-4">
                    <div className="h-4 animate-[shimmer_2s_infinite] bg-white/10 rounded w-16"></div>
                    <div className="h-4 animate-[shimmer_2s_infinite] bg-white/10 rounded w-20"></div>
                  </div>
                  <div className="h-10 animate-[shimmer_2s_infinite] bg-white/10 rounded w-1/2 mt-6"></div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* No cars message */}
        {!loading && filteredCars.length === 0 && (
          <div className="text-center px-6 py-20 glass-panel rounded-3xl">
            {isNarrowed ? (
              <>
                <p className="text-2xl text-slate-200 font-light tracking-wide">
                  {wanted ? `Nie mamy teraz w ofercie: ${wanted}` : 'Brak samochodów w tej kategorii'}
                </p>
                <p className="text-slate-400 mt-4">Możemy znaleźć i sprowadzić je dla Ciebie z USA.</p>
                <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <button
                    type="button"
                    className="neon-cta inline-flex items-center gap-2 rounded-full bg-concept-red px-6 py-3 text-sm font-semibold text-white"
                    onClick={() => requestOffer(wanted ? `Szukam: ${wanted}. Proszę o propozycje.` : '')}
                  >
                    Zamów to auto <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <button type="button" className="gallery-chip" onClick={resetFilters}>
                    Wyczyść filtry
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="text-2xl text-slate-300 font-light tracking-wide">Brak samochodów w ofercie</p>
                <p className="text-slate-500 mt-4">Wróć później lub napisz do nas, czego szukasz.</p>
              </>
            )}
          </div>
        )}

        {/* Cars Grid */}
        {!loading && filteredCars.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {currentCars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                getCarImages={getCarImages}
                openCarModal={openCarModal}
                getDrivetrainIcon={getDrivetrainIcon}
                getDrivetrainLabel={getDrivetrainLabel}
              />
            ))}
          </div>
        )}

        {/* Modern Pagination */}
        {!loading && totalPages > 1 && (
          <div className="flex justify-center items-center gap-3 mt-16">
            <button
              onClick={() => {
                setCurrentPage(prev => Math.max(1, prev - 1));
                scrollToSection('portfolio');
              }}
              disabled={currentPage === 1}
              className={`p-3 rounded-xl transition-all duration-300 ${currentPage === 1
                ? 'bg-white/5 opacity-50 cursor-not-allowed text-slate-500'
                : 'bg-white/10 hover:bg-concept-red text-white'
                }`}
            >
              <ChevronLeft size={20} />
            </button>

            {[...Array(totalPages)].map((_, index) => {
              const pageNum = index + 1;
              if (
                pageNum === 1 ||
                pageNum === totalPages ||
                (pageNum >= currentPage - 1 && pageNum <= currentPage + 1)
              ) {
                return (
                  <button
                    key={pageNum}
                    onClick={() => {
                      setCurrentPage(pageNum);
                      scrollToSection('portfolio');
                    }}
                    className={`min-w-[44px] h-[44px] rounded-xl font-semibold transition-all duration-300 ${currentPage === pageNum
                      ? 'bg-concept-red text-white shadow-[0_0_15px_rgba(220,38,38,0.4)] scale-110'
                      : 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/5'
                      }`}
                  >
                    {pageNum}
                  </button>
                );
              } else if (
                pageNum === currentPage - 2 ||
                pageNum === currentPage + 2
              ) {
                return <span key={pageNum} className="text-slate-500 px-2">...</span>;
              }
              return null;
            })}

            <button
              onClick={() => {
                setCurrentPage(prev => Math.min(totalPages, prev + 1));
                scrollToSection('portfolio');
              }}
              disabled={currentPage === totalPages}
              className={`p-3 rounded-xl transition-all duration-300 ${currentPage === totalPages
                ? 'bg-white/5 opacity-50 cursor-not-allowed text-slate-500'
                : 'bg-white/10 hover:bg-concept-red text-white'
                }`}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

export default CarGallery;
