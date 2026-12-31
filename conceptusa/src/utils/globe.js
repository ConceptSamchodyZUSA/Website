import { GRID_STEP, WORLD_MASK } from './worldMask';

export const WATER = 0;
export const USA = 2;
export const POLAND = 3;

const COLS = 360 / GRID_STEP;

export const decodeMask = () => {
  const grid = new Uint8Array(COLS * (150 / GRID_STEP));
  let offset = 0;
  for (const [, count, code] of WORLD_MASK.matchAll(/([0-9a-z]+)([A-D])/g)) {
    const length = parseInt(count, 36);
    grid.fill('ABCD'.indexOf(code), offset, offset + length);
    offset += length;
  }
  return grid;
};

export const terrainAt = (grid, lat, lon) => {
  const row = Math.floor((90 - lat) / GRID_STEP);
  const col = Math.floor((((lon + 180) % 360) + 360) % 360 / GRID_STEP);
  return grid[row * COLS + col] ?? WATER;
};

// Indicative sea lanes of the ports cars from US auctions usually leave from. The exact
// course and any transshipment depend on the carrier. `view` is the camera longitude at departure.
export const PORTS = [
  {
    id: 'ny', name: 'New York', view: -46,
    lane: [[40.5, -73.8], [40.3, -62], [44, -45], [48.5, -25]]
  },
  {
    id: 'savannah', name: 'Savannah', view: -52,
    lane: [[32, -80.7], [32.6, -76], [37, -65], [43, -48], [47.5, -30], [49.2, -18]]
  },
  {
    id: 'houston', name: 'Houston', view: -62,
    lane: [[29.3, -94.7], [27, -89], [24.1, -83.5], [24.2, -81], [25.6, -79.7], [27.5, -79.4], [32, -75], [40, -58], [46, -38], [49.2, -18]]
  },
  {
    id: 'la', name: 'Los Angeles', view: -84,
    lane: [
      [33.6, -118.3], [28, -117], [21, -110], [15, -100], [11, -90], [7, -83], [7.2, -79.8], [9, -79.6], [10, -79.9],
      [15, -76], [20, -73.8], [24, -71], [32, -60], [41, -43], [47.5, -25]
    ]
  }
];

// Every lane joins here: English Channel, North Sea, Kiel Canal, Baltic, Gdynia.
const EUROPE = [
  [49.6, -8], [50.1, -2], [51.1, 1.6], [53.2, 4.5], [54, 8.4], [54.4, 10.2], [54.6, 11.3],
  [54.8, 13], [54.8, 15], [55, 17.5], [54.53, 18.56]
];

const catmullRom = (p0, p1, p2, p3, t) => 0.5 * (
  2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t ** 2 + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3
);

const distance = ([lat1, lon1], [lat2, lon2]) => Math.hypot(
  lat2 - lat1,
  (lon2 - lon1) * Math.cos(((lat1 + lat2) / 2) * (Math.PI / 180))
);

// Evenly spaced [lat, lon] points, so the ship sails at a steady speed.
export const buildRoute = (port, samples = 240) => {
  const waypoints = [...port.lane, ...EUROPE];
  const dense = [];
  for (let i = 0; i < waypoints.length - 1; i += 1) {
    const [p0, p1, p2, p3] = [i - 1, i, i + 1, i + 2].map((index) => waypoints[Math.max(0, Math.min(index, waypoints.length - 1))]);
    for (let step = 0; step < 24; step += 1) {
      const t = step / 24;
      dense.push([catmullRom(p0[0], p1[0], p2[0], p3[0], t), catmullRom(p0[1], p1[1], p2[1], p3[1], t)]);
    }
  }
  dense.push(waypoints[waypoints.length - 1]);

  const lengths = [0];
  for (let i = 1; i < dense.length; i += 1) lengths.push(lengths[i - 1] + distance(dense[i - 1], dense[i]));
  const total = lengths[lengths.length - 1];

  let segment = 1;
  return Array.from({ length: samples }, (_, index) => {
    const target = (total * index) / (samples - 1);
    while (segment < dense.length - 1 && lengths[segment] < target) segment += 1;
    const t = (target - lengths[segment - 1]) / (lengths[segment] - lengths[segment - 1] || 1);
    return [0, 1].map((axis) => dense[segment - 1][axis] + (dense[segment][axis] - dense[segment - 1][axis]) * t);
  });
};

export const STAGES = [
  { id: 'auction', label: 'Aukcja Copart / IAAI', duration: 2.4 },
  { id: 'shipping', label: 'Transport morski', duration: 7.5 },
  { id: 'customs', label: 'Odprawa w Gdyni', duration: 2.4 },
  { id: 'keys', label: 'Kluczyki dla Ciebie', duration: 3 }
];

export const LOOP_DURATION = STAGES.reduce((sum, stage) => sum + stage.duration, 0);

export const stageStart = (index) => STAGES.slice(0, index).reduce((sum, stage) => sum + stage.duration, 0);

const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

// Maps the animation clock to the active stage and the ship position (0 = USA, 1 = Gdynia).
export const getJourney = (time) => {
  let elapsed = ((time % LOOP_DURATION) + LOOP_DURATION) % LOOP_DURATION;
  let stage = 0;
  while (elapsed >= STAGES[stage].duration) {
    elapsed -= STAGES[stage].duration;
    stage += 1;
  }
  const progress = elapsed / STAGES[stage].duration;
  const sail = stage === 0 ? 0 : stage === 1 ? easeInOut(progress) : 1;
  return { stage, progress, sail };
};
