import { buildRoute, decodeMask, getJourney, POLAND, PORTS, stageStart, terrainAt, USA, WATER } from './globe';

test('decodes the world mask with the USA and Poland marked', () => {
  const grid = decodeMask();
  expect(terrainAt(grid, 39, -98)).toBe(USA);
  expect(terrainAt(grid, 52.2, 21)).toBe(POLAND);
  expect(terrainAt(grid, 45, -35)).toBe(WATER);
});

test.each(PORTS)('sails from $name to Gdynia without crossing a continent', (port) => {
  const grid = decodeMask();
  const route = buildRoute(port, 400);
  expect(route[0]).toEqual(port.lane[0]);
  expect(route[399][0]).toBeCloseTo(54.53);
  expect(route[399][1]).toBeCloseTo(18.56);

  // Open ocean only: ports, the Panama Canal and European straits are narrower than the mask.
  const overland = route.filter(([lat, lon]) => lon < -6
    && Math.hypot(lat - port.lane[0][0], lon - port.lane[0][1]) > 2
    && !(lat > 7 && lat < 11 && lon > -81 && lon < -78)
    && terrainAt(grid, lat, lon) !== WATER);
  expect(overland).toEqual([]);
});

test('keeps the ship in port until sailing and in Gdynia afterwards', () => {
  expect(getJourney(stageStart(1) - 0.01)).toMatchObject({ stage: 0, sail: 0 });
  expect(getJourney(stageStart(3) + 0.01)).toMatchObject({ stage: 3, sail: 1 });
});
