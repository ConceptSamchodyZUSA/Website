import {
  buildRoute, decodeMask, getJourney, LOOP_DURATION, POLAND, PORTS, stageStart, terrainAt, USA, WATER
} from '../../utils/globe';

const RAD = Math.PI / 180;
const DOT_SPACING = 1.15;
const DEPTH_LEVELS = 4;
const DOT_STYLES = {
  land: { color: '141, 162, 186', alpha: 0.6, size: 1 },
  [USA]: { color: '226, 232, 240', alpha: 0.95, size: 1.15 },
  [POLAND]: { color: '248, 80, 80', alpha: 1, size: 1.5 }
};

const lerp = (from, to, t) => from + (to - from) * t;

const toVector = (lat, lon) => ({
  sinLat: Math.sin(lat * RAD),
  cosLat: Math.cos(lat * RAD),
  sinLon: Math.sin(lon * RAD),
  cosLon: Math.cos(lon * RAD)
});

const createDots = () => {
  const grid = decodeMask();
  const groups = { land: [], [USA]: [], [POLAND]: [] };
  const add = (lat, lon) => {
    const terrain = terrainAt(grid, lat, lon);
    if (terrain !== WATER) (groups[terrain] || groups.land).push(toVector(lat, lon));
  };

  for (let lat = -58; lat <= 84; lat += DOT_SPACING) {
    const count = Math.max(1, Math.round((360 * Math.cos(lat * RAD)) / DOT_SPACING));
    for (let index = 0; index < count; index += 1) add(lat, -180 + (index * 360) / count);
  }
  // Poland is small on the globe, so it gets a denser set of dots.
  groups[POLAND] = [];
  for (let lat = 49.2; lat <= 54.8; lat += 0.7) {
    for (let lon = 14.2; lon <= 24; lon += 1.1) {
      if (terrainAt(grid, lat, lon) === POLAND) groups[POLAND].push(toVector(lat, lon));
    }
  }
  return groups;
};

export const createGlobe = (canvas, context, { onJourney, animate = true } = {}) => {
  const dots = createDots();
  const routes = PORTS.map((port) => buildRoute(port).map(([lat, lon]) => toVector(lat, lon)));
  let portIndex = 0;
  let route = routes[portIndex];
  const graticule = [];
  for (let lat = -40; lat <= 80; lat += 20) graticule.push(Array.from({ length: 121 }, (_, i) => toVector(lat, -180 + i * 3)));
  for (let lon = -180; lon < 180; lon += 20) graticule.push(Array.from({ length: 47 }, (_, i) => toVector(-58 + i * 3, lon)));

  let width = 0;
  let height = 0;
  let radius = 0;
  let centerX = 0;
  let centerY = 0;
  let frame = null;
  let lastTime = 0;
  let clock = 0;
  let intro = animate ? 0 : 1;
  let camera = { lat: 0, lon: 0, sin: 0, cos: 1 };
  const view = { lat: 40, lon: PORTS[0].view };
  const drag = { active: false, x: 0, y: 0, lon: 0, lat: 0 };

  const project = ({ sinLat, cosLat, sinLon, cosLon }, lift = 1) => {
    const cosDelta = cosLon * camera.cosLon + sinLon * camera.sinLon;
    const sinDelta = sinLon * camera.cosLon - cosLon * camera.sinLon;
    return {
      x: centerX + cosLat * sinDelta * radius * lift,
      y: centerY - (camera.cos * sinLat - camera.sin * cosLat * cosDelta) * radius * lift,
      z: camera.sin * sinLat + camera.cos * cosLat * cosDelta
    };
  };

  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    radius = Math.min(width, height) * 0.44;
    centerX = width / 2;
    centerY = height / 2 - height * 0.03;
  };

  // Where the camera wants to be: over the departure coast first, then following the ship east.
  const cameraTarget = (sail) => ({
    lat: lerp(40, 48, sail),
    lon: lerp(PORTS[portIndex].view, -8, animate ? sail : 0.5)
  });

  const aimCamera = () => {
    const eased = 1 - (1 - intro) ** 3;
    const lon = view.lon + drag.lon - (1 - eased) * 110;
    const lat = Math.max(-25, Math.min(75, view.lat + drag.lat));
    camera = {
      sin: Math.sin(lat * RAD),
      cos: Math.cos(lat * RAD),
      sinLon: Math.sin(lon * RAD),
      cosLon: Math.cos(lon * RAD)
    };
  };

  const drawSphere = () => {
    const halo = context.createRadialGradient(centerX, centerY, radius * 0.85, centerX, centerY, radius * 1.3);
    halo.addColorStop(0, 'rgba(141, 162, 186, 0)');
    halo.addColorStop(0.33, 'rgba(141, 162, 186, 0.2)');
    halo.addColorStop(0.55, 'rgba(220, 38, 38, 0.07)');
    halo.addColorStop(1, 'rgba(220, 38, 38, 0)');
    context.fillStyle = halo;
    context.beginPath();
    context.arc(centerX, centerY, radius * 1.3, 0, Math.PI * 2);
    context.fill();

    const body = context.createRadialGradient(centerX - radius * 0.45, centerY - radius * 0.5, radius * 0.05, centerX, centerY, radius);
    body.addColorStop(0, '#222a35');
    body.addColorStop(0.55, '#12161c');
    body.addColorStop(1, '#0b0d10');
    context.fillStyle = body;
    context.beginPath();
    context.arc(centerX, centerY, radius, 0, Math.PI * 2);
    context.fill();
    context.lineWidth = 1;
    context.strokeStyle = 'rgba(181, 195, 210, 0.22)';
    context.stroke();

    context.strokeStyle = 'rgba(181, 195, 210, 0.055)';
    context.beginPath();
    graticule.forEach((line) => {
      let drawing = false;
      line.forEach((point) => {
        const { x, y, z } = project(point);
        if (z <= 0) drawing = false;
        else if (drawing) context.lineTo(x, y);
        else {
          context.moveTo(x, y);
          drawing = true;
        }
      });
    });
    context.stroke();
  };

  const drawDots = () => {
    const baseSize = Math.max(1.1, radius / 230);
    Object.entries(dots).forEach(([key, points]) => {
      const style = DOT_STYLES[key];
      const levels = Array.from({ length: DEPTH_LEVELS }, () => []);
      points.forEach((point) => {
        const projected = project(point);
        if (projected.z > 0.02) levels[Math.min(DEPTH_LEVELS - 1, Math.floor(projected.z * DEPTH_LEVELS))].push(projected);
      });
      levels.forEach((level, depth) => {
        const size = baseSize * style.size * (1.1 + depth * 0.3);
        context.fillStyle = `rgba(${style.color}, ${style.alpha * (0.3 + 0.7 * ((depth + 1) / DEPTH_LEVELS)) * intro})`;
        context.beginPath();
        level.forEach(({ x, y }) => context.rect(x - size / 2, y - size / 2, size, size));
        context.fill();
      });
    });
  };

  // Lifts the lane slightly off the surface so it reads as an arc.
  const routePoint = (index, lane = route) => project(lane[index], 1 + Math.sin((Math.PI * index) / (lane.length - 1)) * 0.045);

  const strokeRoute = (from, to, lane = route) => {
    context.beginPath();
    let drawing = false;
    for (let index = from; index <= to; index += 1) {
      const { x, y, z } = routePoint(index, lane);
      if (z <= 0) drawing = false;
      else if (drawing) context.lineTo(x, y);
      else {
        context.moveTo(x, y);
        drawing = true;
      }
    }
    context.stroke();
  };

  const drawRoute = (sail) => {
    const last = route.length - 1;
    const head = Math.round(sail * last);
    context.lineCap = 'round';
    context.lineJoin = 'round';

    // The other ports stay visible as faint lanes.
    context.lineWidth = 1;
    context.strokeStyle = 'rgba(181, 195, 210, 0.2)';
    routes.forEach((lane, index) => {
      if (index === portIndex) return;
      strokeRoute(0, lane.length - 1, lane);
      const { x, y, z } = routePoint(0, lane);
      if (z <= 0) return;
      context.fillStyle = 'rgba(226, 232, 240, 0.7)';
      context.beginPath();
      context.arc(x, y, 2.5, 0, Math.PI * 2);
      context.fill();
    });

    context.setLineDash([2, 7]);
    context.lineWidth = 1.5;
    context.strokeStyle = 'rgba(226, 232, 240, 0.45)';
    strokeRoute(0, last);
    context.setLineDash([]);

    context.shadowColor = '#ef4444';
    context.shadowBlur = 14;
    context.strokeStyle = 'rgba(220, 38, 38, 0.55)';
    context.lineWidth = 2.5;
    strokeRoute(0, head);
    // Bright comet tail just behind the ship.
    for (let step = 0; step < 4; step += 1) {
      const from = Math.max(0, head - 36 + step * 9);
      context.strokeStyle = `rgba(255, ${110 + step * 40}, ${110 + step * 40}, ${0.35 + step * 0.2})`;
      context.lineWidth = 2 + step * 0.7;
      strokeRoute(from, Math.min(head, from + 9));
    }
    context.shadowBlur = 0;
  };

  const drawPulse = (x, y, color, offset = 0) => {
    for (let ring = 0; ring < 2; ring += 1) {
      const phase = (clock * 0.7 + ring * 0.5 + offset) % 1;
      context.strokeStyle = `rgba(${color}, ${(1 - phase) * 0.7})`;
      context.lineWidth = 1.5;
      context.beginPath();
      context.arc(x, y, 5 + phase * 26, 0, Math.PI * 2);
      context.stroke();
    }
  };

  const drawPin = (index, label, active, side) => {
    const { x, y, z } = routePoint(index);
    if (z <= 0.05) return;
    if (active) drawPulse(x, y, '248, 113, 113');

    context.fillStyle = '#fff';
    context.shadowColor = '#ef4444';
    context.shadowBlur = 16;
    context.beginPath();
    context.arc(x, y, 4.5, 0, Math.PI * 2);
    context.fill();
    context.shadowBlur = 0;

    context.font = '700 12px Outfit, sans-serif';
    const boxWidth = context.measureText(label).width + 22;
    const boxX = Math.max(4, Math.min(width - boxWidth - 4, side < 0 ? x - boxWidth - 12 : x + 12));
    const boxY = y - 38;
    context.fillStyle = active ? 'rgba(220, 38, 38, 0.92)' : 'rgba(15, 18, 22, 0.86)';
    context.strokeStyle = active ? 'rgba(254, 202, 202, 0.7)' : 'rgba(255, 255, 255, 0.18)';
    context.lineWidth = 1;
    context.beginPath();
    if (context.roundRect) context.roundRect(boxX, boxY, boxWidth, 26, 13);
    else context.rect(boxX, boxY, boxWidth, 26);
    context.fill();
    context.stroke();
    context.fillStyle = '#fff';
    context.textBaseline = 'middle';
    context.fillText(label, boxX + 11, boxY + 14);
  };

  const drawShip = (sail) => {
    const index = Math.min(route.length - 2, Math.round(sail * (route.length - 1)));
    const here = routePoint(index);
    if (here.z <= 0) return;
    const ahead = routePoint(index + 1);

    const glow = context.createRadialGradient(here.x, here.y, 0, here.x, here.y, 26);
    glow.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
    glow.addColorStop(0.3, 'rgba(248, 113, 113, 0.45)');
    glow.addColorStop(1, 'rgba(220, 38, 38, 0)');
    context.fillStyle = glow;
    context.beginPath();
    context.arc(here.x, here.y, 26, 0, Math.PI * 2);
    context.fill();

    context.save();
    context.translate(here.x, here.y);
    context.rotate(Math.atan2(ahead.y - here.y, ahead.x - here.x));
    context.fillStyle = '#fff';
    context.beginPath();
    context.moveTo(11, 0);
    context.lineTo(3, -5);
    context.lineTo(-9, -5);
    context.lineTo(-9, 5);
    context.lineTo(3, 5);
    context.closePath();
    context.fill();
    context.restore();
  };

  const draw = () => {
    const journey = getJourney(animate ? clock : clock || stageStart(3));
    context.clearRect(0, 0, width, height);
    aimCamera();
    drawSphere();
    drawDots();
    drawRoute(journey.sail);
    drawPin(0, PORTS[portIndex].name.toUpperCase(), journey.stage === 0, -1);
    drawPin(route.length - 1, 'GDYNIA', journey.stage >= 2, 1);
    if (journey.stage === 1) drawShip(journey.sail);
    onJourney?.({ ...journey, port: portIndex });
  };

  const setRoute = (index) => {
    portIndex = index;
    route = routes[index];
  };

  const tick = (time) => {
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
    lastTime = time;
    intro = Math.min(1, intro + delta / 2);
    if (intro > 0.7) clock += delta;

    // Each loop of the journey departs from the next port.
    setRoute(Math.floor(clock / LOOP_DURATION) % PORTS.length);
    const target = cameraTarget(getJourney(clock).sail);
    const ease = Math.min(1, delta * 2.2);
    view.lon += (target.lon - view.lon) * ease;
    view.lat += (target.lat - view.lat) * ease;
    if (!drag.active) {
      drag.lon *= Math.exp(-delta * 1.4);
      drag.lat *= Math.exp(-delta * 1.4);
    }
    draw();
    frame = window.requestAnimationFrame(tick);
  };

  const showStill = () => {
    Object.assign(view, cameraTarget(getJourney(clock || stageStart(3)).sail));
    draw();
  };

  const start = () => {
    if (!animate) {
      showStill();
      return;
    }
    if (frame !== null) return;
    lastTime = 0;
    frame = window.requestAnimationFrame(tick);
  };

  const stop = () => {
    if (frame === null) return;
    window.cancelAnimationFrame(frame);
    frame = null;
  };

  // Jumps to a stage (or a port) within the loop-long slot that belongs to the port.
  const jumpTo = (port, stage) => {
    setRoute(port);
    clock = port * LOOP_DURATION + stageStart(stage) + 0.01;
    if (!animate) {
      if (stage === 1) clock += LOOP_DURATION * 0.25;
      showStill();
    }
  };

  const seek = (stage) => jumpTo(portIndex, stage);
  const selectPort = (port) => jumpTo(port, 1);

  const grab = (x, y) => Object.assign(drag, { active: true, x, y });
  const move = (x, y) => {
    if (!drag.active) return;
    drag.lon -= (x - drag.x) * 0.3;
    drag.lat += (y - drag.y) * 0.2;
    drag.x = x;
    drag.y = y;
    if (!animate) draw();
  };
  const release = () => { drag.active = false; };

  resize();
  if (!animate) Object.assign(view, cameraTarget(1));

  return { start, stop, seek, selectPort, grab, move, release, resize: () => { resize(); draw(); } };
};
