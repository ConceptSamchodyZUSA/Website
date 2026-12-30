const COLORS = {
  gold: '#ffc04d',
  champagne: '#ffe6a3',
  emerald: '#3fe08f',
  ruby: '#ff4d68',
  ice: '#55b8ff'
};
const BURST_COLORS = Object.values(COLORS);
const SHELLS = ['peony', 'chrysanthemum', 'ring', 'crackle', 'willow'];
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const MAX_SPARKS = 800;
const FLASH_TIME = 0.45;

const random = (min, max) => min + Math.random() * (max - min);
const pick = (items) => items[Math.floor(Math.random() * items.length)];

const createGlow = (color) => {
  const sprite = document.createElement('canvas');
  sprite.width = 64;
  sprite.height = 64;
  const context = sprite.getContext('2d');
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(0.12, color);
  gradient.addColorStop(0.35, `${color}55`);
  gradient.addColorStop(1, `${color}00`);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return sprite;
};

export const createFireworks = (canvas, context) => {
  const glows = Object.fromEntries(BURST_COLORS.map((color) => [color, createGlow(color)]));
  const whiteGlow = createGlow('#fff6dc');
  const stars = Array.from({ length: 80 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.85,
    size: random(0.4, 1.3),
    phase: random(0, Math.PI * 2),
    speed: random(0.8, 2.4)
  }));

  let width = 0;
  let height = 0;
  let frame = null;
  let lastTime = 0;
  let clock = 0;
  let nextLaunch = 0.2;
  let rockets = [];
  let sparks = [];
  let flashes = [];
  let confetti = [];
  let queue = [];

  const isNarrow = () => width < 1024;
  const skyHeight = () => Math.min(height, 820);

  const resize = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  // Most shells burst over the artwork so they don't fight with the headline.
  const randomTarget = () => {
    if (isNarrow()) {
      return { x: random(0.15, 0.85) * width, y: random(0.08, 0.32) * skyHeight() };
    }
    if (Math.random() < 0.15) {
      return { x: random(0.12, 0.42) * width, y: random(0.08, 0.18) * skyHeight() };
    }
    return { x: random(0.5, 0.9) * width, y: random(0.18, 0.5) * skyHeight() };
  };

  const launch = (x, y) => {
    const target = x === undefined ? randomTarget() : { x, y };
    const startX = target.x + random(-60, 60);
    const startY = Math.min(height, Math.max(target.y + 240, skyHeight()));

    rockets.push({
      startX,
      startY,
      targetX: target.x,
      targetY: target.y,
      x: startX,
      y: startY,
      age: 0,
      duration: random(0.7, 1.05),
      color: pick(BURST_COLORS),
      shell: pick(SHELLS),
      trail: []
    });
  };

  const addSpark = (x, y, vx, vy, color, style) => {
    sparks.push({
      ...style,
      x,
      y,
      vx,
      vy,
      color,
      age: 0,
      life: random(...style.life),
      trail: [{ x, y, time: clock }]
    });
  };

  // Points of a sphere projected onto the screen, so sparks bunch at the rim like a real shell.
  const burstSphere = (x, y, count, radius, color, style) => {
    const spin = random(0, Math.PI * 2);

    for (let index = 0; index < count; index += 1) {
      const z = 1 - (2 * (index + 0.5)) / count;
      const ring = Math.sqrt(1 - z * z);
      const theta = index * GOLDEN_ANGLE + spin;
      const speed = radius * style.drag * random(0.9, 1.08);
      addSpark(x, y, Math.cos(theta) * ring * speed, z * speed, color, style);
    }
  };

  const burstRing = (x, y, count, radius, color, style) => {
    const tilt = random(0.35, 0.8);
    const rotation = random(-0.8, 0.8);

    for (let index = 0; index < count; index += 1) {
      const angle = (index / count) * Math.PI * 2;
      const speed = radius * style.drag;
      const flatX = Math.cos(angle) * speed;
      const flatY = Math.sin(angle) * speed * tilt;
      addSpark(
        x,
        y,
        flatX * Math.cos(rotation) - flatY * Math.sin(rotation),
        flatX * Math.sin(rotation) + flatY * Math.cos(rotation),
        color,
        style
      );
    }
  };

  const explode = ({ targetX: x, targetY: y, shell, color }) => {
    const density = isNarrow() ? 0.65 : 1;
    const radius = random(120, 175) * (isNarrow() ? 0.65 : 1);
    const count = (amount) => Math.round(amount * density);
    const accent = pick(BURST_COLORS.filter((candidate) => candidate !== color));
    const peony = { drag: 2.4, gravity: 55, life: [1.3, 1.9], trailTime: 0.13, width: 1.8, glow: 13 };

    flashes.push({ x, y, color: shell === 'willow' ? COLORS.gold : color, radius: radius * 1.5, age: 0 });

    if (shell === 'willow') {
      burstSphere(x, y, count(80), radius * 0.9, COLORS.gold, {
        drag: 1.6, gravity: 70, life: [2.4, 3.3], trailTime: 0.6, width: 1.3, glow: 7
      });
    } else if (shell === 'ring') {
      burstRing(x, y, count(60), radius, color, peony);
      burstSphere(x, y, count(30), radius * 0.4, COLORS.champagne, peony);
    } else if (shell === 'chrysanthemum') {
      burstSphere(x, y, count(100), radius, color, { ...peony, drag: 2.1, life: [1.6, 2.3], trailTime: 0.32 });
      burstSphere(x, y, count(40), radius * 0.5, accent, peony);
    } else {
      burstSphere(x, y, count(110), radius, color, { ...peony, crackle: shell === 'crackle' });
    }
  };

  const fireConfetti = () => {
    const amount = isNarrow() ? 90 : 180;
    const power = Math.max(0.6, Math.min(width / 1280, 1.3));

    for (let index = 0; index < amount; index += 1) {
      const direction = index % 2 === 0 ? 1 : -1;
      confetti.push({
        x: direction === 1 ? 0 : width,
        y: skyHeight() * 0.8,
        vx: direction * random(150, 900) * power,
        vy: -random(250, 850),
        size: random(5, 10),
        rotation: random(0, Math.PI * 2),
        spin: random(-7, 7),
        phase: random(0, Math.PI * 2),
        color: pick(BURST_COLORS),
        age: 0
      });
    }
  };

  const celebrate = () => {
    fireConfetti();
    for (let index = 0; index < 9; index += 1) {
      queue.push(clock + index * 0.24);
    }
  };

  const update = (delta) => {
    clock += delta;
    nextLaunch -= delta;

    if (nextLaunch <= 0) {
      if (sparks.length < MAX_SPARKS) launch();
      nextLaunch = random(0.7, 1.6);
    }

    queue = queue.filter((time) => {
      if (time > clock) return true;
      launch();
      return false;
    });

    rockets = rockets.filter((rocket) => {
      rocket.age += delta;
      const progress = Math.min(rocket.age / rocket.duration, 1);
      rocket.x = rocket.startX + (rocket.targetX - rocket.startX) * progress;
      rocket.y = rocket.startY + (rocket.targetY - rocket.startY) * (1 - (1 - progress) ** 2);
      rocket.trail.push({ x: rocket.x, y: rocket.y, time: clock });
      rocket.trail = rocket.trail.filter((point) => clock - point.time <= 0.18);

      if (progress < 1) return true;
      explode(rocket);
      return false;
    });

    sparks = sparks.filter((spark) => {
      const decay = Math.exp(-spark.drag * delta);
      spark.vx *= decay;
      spark.vy = spark.vy * decay + spark.gravity * delta;
      spark.x += spark.vx * delta;
      spark.y += spark.vy * delta;
      spark.age += delta;
      spark.trail.push({ x: spark.x, y: spark.y, time: clock });
      while (clock - spark.trail[0].time > spark.trailTime) spark.trail.shift();
      return spark.age < spark.life;
    });

    flashes = flashes.filter((flash) => {
      flash.age += delta;
      return flash.age < FLASH_TIME;
    });

    confetti = confetti.filter((piece) => {
      piece.age += delta;
      piece.vx *= Math.exp(-1.4 * delta);
      piece.vy = Math.min(piece.vy + 620 * delta, 130);
      piece.x += (piece.vx + Math.sin(piece.age * 3 + piece.phase) * 35) * delta;
      piece.y += piece.vy * delta;
      piece.rotation += piece.spin * delta;
      return piece.age < 6 && piece.y < height;
    });
  };

  const drawGlow = (sprite, x, y, size, alpha) => {
    context.globalAlpha = alpha;
    context.drawImage(sprite, x - size / 2, y - size / 2, size, size);
  };

  const drawLine = (points, from, color, lineWidth, alpha) => {
    if (points.length - from < 2) return;
    context.globalAlpha = alpha;
    context.strokeStyle = color;
    context.lineWidth = lineWidth;
    context.beginPath();
    context.moveTo(points[from].x, points[from].y);
    for (let index = from + 1; index < points.length; index += 1) {
      context.lineTo(points[index].x, points[index].y);
    }
    context.stroke();
  };

  const drawTrail = (points, color, lineWidth, alpha) => {
    drawLine(points, 0, color, lineWidth * 0.7, alpha * 0.35);
    drawLine(points, Math.floor(points.length / 2), color, lineWidth, alpha * 0.9);
  };

  const draw = () => {
    context.clearRect(0, 0, width, height);
    context.globalCompositeOperation = 'source-over';
    context.lineCap = 'round';
    context.lineJoin = 'round';

    context.fillStyle = '#fff4d6';
    stars.forEach((star) => {
      context.globalAlpha = 0.12 + 0.3 * (1 + Math.sin(clock * star.speed + star.phase));
      context.beginPath();
      context.arc(star.x * width, star.y * height, star.size, 0, Math.PI * 2);
      context.fill();
    });

    context.globalCompositeOperation = 'lighter';

    flashes.forEach((flash) => {
      const fade = (1 - flash.age / FLASH_TIME) ** 2;
      drawGlow(glows[flash.color], flash.x, flash.y, flash.radius * 2, fade * 0.55);
      drawGlow(whiteGlow, flash.x, flash.y, flash.radius * 0.7, fade);
    });

    rockets.forEach((rocket) => {
      drawTrail(rocket.trail, COLORS.champagne, 2.4, 0.85);
      drawGlow(whiteGlow, rocket.x, rocket.y, 18, 1);
    });

    sparks.forEach((spark) => {
      const progress = spark.age / spark.life;
      let alpha = progress < 0.6 ? 1 : Math.max(0, (1 - progress) / 0.4);
      if (progress > 0.68 && Math.random() < 0.35) alpha *= 0.2;

      // Young sparks burn white-hot before settling into their colour.
      const color = spark.age < 0.14 ? '#fff6dc' : spark.color;
      drawTrail(spark.trail, color, spark.width, alpha);
      drawGlow(glows[spark.color], spark.x, spark.y, spark.glow * (1 - progress * 0.45), alpha);

      if (spark.crackle && progress > 0.55 && Math.random() < 0.045) {
        drawGlow(whiteGlow, spark.x + random(-9, 9), spark.y + random(-9, 9), 16, 1);
      }
    });

    context.globalCompositeOperation = 'source-over';
    confetti.forEach((piece) => {
      context.save();
      context.globalAlpha = Math.min(1, (6 - piece.age) / 1.5);
      context.translate(piece.x, piece.y);
      context.rotate(piece.rotation);
      context.scale(1, Math.cos(piece.age * 9 + piece.phase));
      context.fillStyle = piece.color;
      context.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
      context.restore();
    });
    context.globalAlpha = 1;
  };

  const tick = (time) => {
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
    lastTime = time;
    update(delta);
    draw();
    frame = window.requestAnimationFrame(tick);
  };

  const start = () => {
    if (frame !== null) return;
    lastTime = 0;
    frame = window.requestAnimationFrame(tick);
  };

  const stop = () => {
    if (frame === null) return;
    window.cancelAnimationFrame(frame);
    frame = null;
  };

  resize();

  return { start, stop, resize, launch, celebrate };
};
