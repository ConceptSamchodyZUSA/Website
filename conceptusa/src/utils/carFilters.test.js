import { formatCarCount, getBrands, selectCars } from './carFilters';

const cars = [
  { id: 1, brand: 'Dodge', model: 'Challenger', year: 2019, price: 150000, mileage: 30000, status: 'sold' },
  { id: 2, brand: 'Jeep', model: 'Wrangler', year: 2021, price: 200000, mileage: 10000, status: 'available' },
  { id: 3, brand: 'dodge', model: 'Charger', year: 2018, price: 90000, mileage: 50000, status: 'available' }
];
const ids = (options) => selectCars(cars, options).map((car) => car.id);

test('keeps available cars first and ignores hidden prices of sold ones', () => {
  expect(ids()).toEqual([2, 3, 1]);
  expect(ids({ sortBy: 'price-asc' })).toEqual([3, 2, 1]);
  expect(ids({ sortBy: 'price-desc' })).toEqual([2, 3, 1]);
  expect(ids({ sortBy: 'mileage-asc' })).toEqual([2, 3, 1]);
});

test('combines every search word with the brand and status filters', () => {
  expect(ids({ query: '  CHALL 2019 ' })).toEqual([1]);
  expect(ids({ brand: 'Dodge' })).toEqual([3, 1]);
  expect(ids({ brand: 'Dodge', status: 'available', query: 'wrangler' })).toEqual([]);
  expect(getBrands(cars)).toEqual(['Dodge', 'Jeep']);
});

test('uses Polish plural forms', () => {
  expect([1, 3, 5, 12, 22].map(formatCarCount)).toEqual(['1 auto', '3 auta', '5 aut', '12 aut', '22 auta']);
});
