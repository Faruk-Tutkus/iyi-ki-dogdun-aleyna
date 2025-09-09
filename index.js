let musicToggle = document.getElementById("music");
let audioPlayer = document.getElementById("player");
let musicLabelText = document.querySelector("label.music .music-text");
let releaseGate = document.getElementById("release-gate");
let countdownEl = document.getElementById("countdown");

audioPlayer.volume = 0.9;

function setLabelPlaying(isPlaying) {
  if (musicLabelText) {
    musicLabelText.textContent = isPlaying ? "Pause Music" : "Play Music";
  }
}

function handleToggle() {
  // Block if before release
  if (!isReleased()) {
    if (musicToggle.checked) musicToggle.checked = false;
    audioPlayer.pause();
    setLabelPlaying(false);
    showGate();
    return;
  }
  if (musicToggle.checked) {
    if (audioPlayer.paused) {
      audioPlayer.currentTime = 0;
    }
    audioPlayer.play().then(() => {
      setLabelPlaying(true);
      startConfetti();
    }).catch(() => {
      musicToggle.checked = false;
      setLabelPlaying(false);
    });
  } else {
    audioPlayer.pause();
    setLabelPlaying(false);
    stopConfetti();
  }
}

musicToggle.addEventListener("change", handleToggle);
audioPlayer.addEventListener("play", () => setLabelPlaying(true));
audioPlayer.addEventListener("pause", () => setLabelPlaying(false));

setLabelPlaying(!audioPlayer.paused);

// Confetti animation
const canvas = document.getElementById("confetti");
const ctx = canvas.getContext("2d");
let animationId = null;
let confettiParticles = [];
let spawnIntervalId = null;

function resizeCanvas() {
  const dpr = Math.max(window.devicePixelRatio || 1, 1);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = window.innerWidth + "px";
  canvas.style.height = window.innerHeight + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function random(min, max) {
  return Math.random() * (max - min) + min;
}

const COLORS = [
  "#ff7aa2", "#ffd166", "#70d6ff", "#caffbf", "#bdb2ff", "#ffc6ff", "#fff"
];

function spawnConfettiBurst(x, y, count = 120) {
  for (let i = 0; i < count; i++) {
    const angle = random(0, Math.PI * 2);
    const speed = random(2, 7);
    confettiParticles.push({
      x: x + random(-10, 10),
      y: y + random(-10, 10),
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3,
      size: random(2, 5),
      color: COLORS[(Math.random() * COLORS.length) | 0],
      rotation: random(0, Math.PI * 2),
      angularVelocity: random(-0.2, 0.2),
      life: random(60, 140)
    });
  }
}

function drawConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let i = confettiParticles.length - 1; i >= 0; i--) {
    const p = confettiParticles[i];
    p.vy += 0.06; // gravity
    p.vx *= 0.995; // air drag
    p.vy *= 0.995;
    p.x += p.vx;
    p.y += p.vy;
    p.rotation += p.angularVelocity;
    p.life -= 1;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.size, -p.size, p.size * 2, p.size * 2.2);
    ctx.restore();

    if (p.y > window.innerHeight + 20 || p.life <= 0) {
      confettiParticles.splice(i, 1);
    }
  }

  if (confettiParticles.length > 0) {
    animationId = requestAnimationFrame(drawConfetti);
  } else {
    animationId = null;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

function startConfetti() {
  const centerX = window.innerWidth / 2;
  const centerY = window.innerHeight / 3;
  spawnConfettiBurst(centerX, centerY, 160);

  if (spawnIntervalId) clearInterval(spawnIntervalId);
  spawnIntervalId = setInterval(() => {
    spawnConfettiBurst(random(0.3, 0.7) * window.innerWidth, random(0.2, 0.5) * window.innerHeight, 50);
    if (!animationId) animationId = requestAnimationFrame(drawConfetti);
  }, 1200);

  if (!animationId) animationId = requestAnimationFrame(drawConfetti);
}

function stopConfetti() {
  if (spawnIntervalId) {
    clearInterval(spawnIntervalId);
    spawnIntervalId = null;
  }
}

// If user reloads with checkbox already checked, ensure state
if (musicToggle.checked && audioPlayer.paused) {
  handleToggle();
}

// ---------------------------
// Release gate and countdown
// ---------------------------
// Target: 10 August 2025, local time at 00:00
const releaseDate = new Date(2025, 8, 10, 0, 0, 0, 0);

function isReleased() {
  return Date.now() >= releaseDate.getTime();
}

function showGate() {
  if (releaseGate) {
    releaseGate.hidden = false;
  }
}

function hideGate() {
  if (releaseGate) {
    releaseGate.hidden = true;
  }
}

function formatTwo(n) { return n.toString().padStart(2, '0'); }

function updateCountdown() {
  const now = Date.now();
  const diff = releaseDate.getTime() - now;
  if (diff <= 0) {
    hideGate();
    if (countdownTimerId) {
      clearInterval(countdownTimerId);
      countdownTimerId = null;
    }
    return;
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (countdownEl) {
    countdownEl.textContent = `${days} gün ${formatTwo(hours)} saat ${formatTwo(minutes)} dakika ${formatTwo(seconds)} saniye`;
  }
}

let countdownTimerId = null;

function initGate() {
  if (isReleased()) {
    hideGate();
    return;
  }
  // Before release: show overlay, pause/disable media
  showGate();
  audioPlayer.pause();
  if (musicToggle.checked) musicToggle.checked = false;
  setLabelPlaying(false);
  updateCountdown();
  countdownTimerId = setInterval(updateCountdown, 1000);
}

initGate();