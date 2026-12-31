export const SORT_OPTIONS = [
  { id: 'newest', label: 'Najnowsze oferty' },
  { id: 'price-asc', label: 'Cena: od najniższej' },
  { id: 'price-desc', label: 'Cena: od najwyższej' },
  { id: 'year-desc', label: 'Rocznik: od najnowszego' },
  { id: 'mileage-asc', label: 'Przebieg: od najmniejszego' }
];

const normalize = (text) => String(text)
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/ł/g, 'l');

// Cars without a comparable value go last in either direction.
const compareBy = (getValue, direction) => (a, b) => {
  const first = getValue(a);
  const second = getValue(b);
  if (first === null || second === null) return (first === null) - (second === null);
  return (first - second) * direction;
};

const toNumber = (value) => (value === null || value === undefined || value === '' ? null : Number(value));

// Prices of sold cars are not shown, so they must not influence the order either.
const visiblePrice = (car) => (car.status === 'available' ? toNumber(car.price) : null);

const COMPARATORS = {
  newest: () => 0,
  'price-asc': compareBy(visiblePrice, 1),
  'price-desc': compareBy(visiblePrice, -1),
  'year-desc': compareBy((car) => toNumber(car.year), -1),
  'mileage-asc': compareBy((car) => toNumber(car.mileage), 1)
};

export const selectCars = (cars, { status = 'all', query = '', brand = '', sortBy = 'newest' } = {}) => {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  const compare = COMPARATORS[sortBy] || COMPARATORS.newest;

  return cars
    .filter((car) => {
      if (status !== 'all' && car.status !== status) return false;
      if (brand && normalize(car.brand) !== normalize(brand)) return false;
      const haystack = normalize(`${car.brand} ${car.model} ${car.year}`);
      return words.every((word) => haystack.includes(word));
    })
    // Available cars always come first; `cars` arrives newest first and the sort is stable.
    .sort((a, b) => (b.status === 'available') - (a.status === 'available') || compare(a, b));
};

export const getBrands = (cars) => {
  const brands = new Map();
  cars.forEach((car) => {
    const name = car.brand?.trim();
    if (name && !brands.has(normalize(name))) {
      brands.set(normalize(name), name.charAt(0).toUpperCase() + name.slice(1));
    }
  });
  return [...brands.values()].sort((a, b) => a.localeCompare(b, 'pl'));
};

export const formatCarCount = (count) => {
  const lastDigit = count % 10;
  const lastTwo = count % 100;
  if (count === 1) return '1 auto';
  if (lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14)) return `${count} auta`;
  return `${count} aut`;
};
