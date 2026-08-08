import { FilesetResolver, HandLandmarker } from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";

const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

const STABLE_FRAMES = 6;

const video = document.getElementById("video");
const overlay = document.getElementById("overlay");
const gestureLabel = document.getElementById("gestureLabel");
const statusEl = document.getElementById("status");
const dModel = document.getElementById("d-model");
const dHands = document.getElementById("d-hands");
const dFps = document.getElementById("d-fps");
const dRaw = document.getElementById("d-raw");

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17]
];

let handLandmarker = null;
let handStates = {};
let waveStates = {};
let frameCount = 0;
let fpsTime = 0;

const oneFingerImg = new Image();
oneFingerImg.src = "onefinger.jpg";

const thumbUpImg = new Image();
thumbUpImg.src = "thumbup.jpg";

const rockImg = new Image();
rockImg.src = "rock.jpg";

const peaceImg = new Image();
peaceImg.src = "peace.jpg";

async function init() {
  window.__MEMECAM_READY__ = true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
      audio: false
    });
    video.srcObject = stream;
    video.muted = true;
    await video.play();
  } catch (e) {
    statusEl.textContent = "Camera denied. Grant access and reload.";
    dModel.textContent = "no camera";
  }

  try {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );
    handLandmarker = await createLandmarker(vision);
    dModel.textContent = "ready";
    statusEl.textContent = "";
    setupOverlay();
    requestAnimationFrame(tick);
  } catch (e) {
    statusEl.textContent = "Hand model failed to load. Check your connection.";
    dModel.textContent = "failed";
    console.error(e);
  }
}

async function createLandmarker(vision) {
  const base = { modelAssetPath: MODEL_URL, delegate: "GPU" };
  try {
    return await HandLandmarker.createFromOptions(vision, {
      baseOptions: base,
      runningMode: "VIDEO",
      numHands: 2
    });
  } catch (e) {
    console.warn("GPU failed, falling back to CPU", e);
    return await HandLandmarker.createFromOptions(vision, {
      baseOptions: { ...base, delegate: "CPU" },
      runningMode: "VIDEO",
      numHands: 2
    });
  }
}

function setupOverlay() {
  const stage = document.querySelector(".stage");
  const resize = () => {
    const dpr = window.devicePixelRatio || 1;
    overlay.width = Math.max(1, Math.floor(stage.clientWidth * dpr));
    overlay.height = Math.max(1, Math.floor(stage.clientHeight * dpr));
  };
  resize();
  new ResizeObserver(resize).observe(stage);
}

function tick(now) {
  if (!handLandmarker || video.readyState < 2 || !video.videoWidth) {
    requestAnimationFrame(tick);
    return;
  }
  try {
    const results = handLandmarker.detectForVideo(video, now);
    const hds = results.handednesses || results.handedness || [];
    const rawParts = [];

    if (results.landmarks && results.landmarks.length > 0) {
      const present = new Set();
      for (let i = 0; i < results.landmarks.length; i++) {
        const lm = results.landmarks[i];
        const side =
          hds[i] && hds[i][0] && hds[i][0].categoryName
            ? hds[i][0].categoryName
            : "Hand" + i;
        const row = side === "Right" ? "right" : "left";
        present.add(row);

        const gesture = classifyGesture(lm);
        rawParts.push(`${row[0]}:${gesture}`);
        updateFingerRow(row, lm);
        trackHand(row, lm, gesture, now);
      }
      setRows(present);
      dHands.textContent = results.landmarks.length;
    } else {
      clearFingerRows();
      setRows(new Set());
      dHands.textContent = 0;
      dRaw.textContent = "–";
    }

    drawHands(results, hds);
    dRaw.textContent = rawParts.join("  ") || "–";
  } catch (e) {
    dModel.textContent = "detect error";
    console.warn(e);
  }

  frameCount++;
  const elapsed = now - fpsTime;
  if (elapsed >= 1000) {
    dFps.textContent = Math.round((frameCount * 1000) / elapsed);
    frameCount = 0;
    fpsTime = now;
  }

  requestAnimationFrame(tick);
}

function trackHand(row, lm, gesture, now) {
  const final = detectWave(row, lm, gesture) ? "wave" : gesture;
  const finger = singleFinger(getFingerState(lm));
  const st = handStates[row] || { stable: null, count: 0, applied: null };
  if (final === st.stable) {
    st.count++;
  } else {
    st.stable = final;
    st.count = 1;
  }
  if (st.count >= STABLE_FRAMES && (final !== st.applied || finger !== st.appliedFinger)) {
    st.applied = final;
    st.appliedFinger = finger;
    applyGesture(final, finger);
  }
  handStates[row] = st;
}

function detectWave(row, lm, gesture) {
  if (gesture !== "palm") {
    waveStates[row] = { dirs: [], lastDir: 0, lastX: null };
    return false;
  }
  const ws = waveStates[row] || { dirs: [], lastDir: 0, lastX: null };
  const x = lm[0].x;
  if (ws.lastX === null) {
    ws.lastX = x;
    waveStates[row] = ws;
    return false;
  }
  const dx = x - ws.lastX;
  if (Math.abs(dx) > 0.04) {
    const dir = dx > 0 ? 1 : -1;
    if (ws.lastDir !== 0 && ws.lastDir !== dir) {
      ws.dirs.push(now);
    }
    ws.lastDir = dir;
  }
  ws.lastX = x;
  ws.dirs = ws.dirs.filter((t) => now - t < 1500);
  waveStates[row] = ws;
  return ws.dirs.length >= 3;
}

let previewTimer = null;

function imageForGesture(gesture, finger) {
  if (finger === "index") return oneFingerImg;
  if (gesture === "thumbsup") return thumbUpImg;
  if (gesture === "rock") return rockImg;
  if (gesture === "peace") return peaceImg;
  return null;
}

function applyGesture(gesture, finger) {
  clearTimeout(previewTimer);
  const img = imageForGesture(gesture, finger);

  if (img) {
    clearPreview();
    previewTimer = setTimeout(() => {
      if (finger === "index") {
        gestureLabel.textContent = "1 Finger · Index";
      } else {
        gestureLabel.textContent = GESTURE_LABELS[gesture] || GESTURE_LABELS.idle;
      }
      drawImagePreview(img);

      const panel = document.getElementById("memePanel");
      panel.classList.remove("pop");
      void panel.offsetWidth;
      panel.classList.add("pop");
    }, 180);
  } else {
    clearPreview();
    if (gesture === "idle" || gesture === "unknown") {
      gestureLabel.textContent = "…";
    } else {
      const key = MEME_POOLS[gesture] ? gesture : "idle";
      gestureLabel.textContent = GESTURE_LABELS[key] || GESTURE_LABELS.idle;
    }
  }
}

function clearPreview() {
  const canvas = document.getElementById("memeCanvas");
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  const paperGrad = ctx.createLinearGradient(0, 0, w, h);
  paperGrad.addColorStop(0, "#fffefb");
  paperGrad.addColorStop(1, "#efece3");
  ctx.fillStyle = paperGrad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#141414";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(6, 6, w - 12, h - 12);
}

function drawImagePreview(img) {
  const canvas = document.getElementById("memeCanvas");
  const rect = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  canvas.width = Math.max(1, Math.floor(rect.width * dpr));
  canvas.height = Math.max(1, Math.floor(rect.height * dpr));
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  ctx.fillStyle = "#141414";
  ctx.fillRect(0, 0, w, h);

  if (img && img.complete && img.naturalWidth > 0) {
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = w / h;
    let sw, sh, sx, sy;
    if (ir > cr) {
      sh = img.naturalHeight;
      sw = sh * cr;
      sx = (img.naturalWidth - sw) / 2;
      sy = 0;
    } else {
      sw = img.naturalWidth;
      sh = sw / cr;
      sy = (img.naturalHeight - sh) / 2;
      sx = 0;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  } else {
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${Math.round(w * 0.06)}px "Playfair Display", Georgia, serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("IMAGE", w / 2, h / 2);
  }
}

function updateFingerRow(row, lm) {
  const state = getFingerState(lm);
  for (const finger of Object.keys(state)) {
    const el = document.querySelector(
      `.finger[data-hand="${row}"][data-finger="${finger}"]`
    );
    if (el) el.classList.toggle("up", state[finger]);
  }
}

function clearFingerRows() {
  document.querySelectorAll(".finger").forEach((el) => el.classList.remove("up"));
}

function setRows(present) {
  document.getElementById("row-left").classList.toggle("active", present.has("left"));
  document.getElementById("row-right").classList.toggle("active", present.has("right"));
}

function drawHands(results, hds) {
  const ctx = overlay.getContext("2d");
  const dpr = window.devicePixelRatio || 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, overlay.width / dpr, overlay.height / dpr);

  if (!results.landmarks || results.landmarks.length === 0) return;

  const w = overlay.width / dpr;
  const h = overlay.height / dpr;
  const lw = Math.max(2, w * 0.0035);

  for (let i = 0; i < results.landmarks.length; i++) {
    const lm = results.landmarks[i];
    const pts = lm.map((p) => ({ x: (1 - p.x) * w, y: p.y * h }));

    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of pts) {
      minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
    }

    ctx.strokeStyle = "rgba(0,0,0,0.85)";
    ctx.lineWidth = lw + 3;
    ctx.strokeRect(minX - 6, minY - 6, maxX - minX + 12, maxY - minY + 12);
    ctx.strokeStyle = "rgba(255,255,255,0.95)";
    ctx.lineWidth = lw;
    ctx.strokeRect(minX - 6, minY - 6, maxX - minX + 12, maxY - minY + 12);

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const [a, b] of HAND_CONNECTIONS) {
      ctx.strokeStyle = "rgba(0,0,0,0.85)";
      ctx.lineWidth = lw + 3;
      ctx.beginPath();
      ctx.moveTo(pts[a].x, pts[a].y);
      ctx.lineTo(pts[b].x, pts[b].y);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.95)";
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(pts[a].x, pts[a].y);
      ctx.lineTo(pts[b].x, pts[b].y);
      ctx.stroke();
    }

    for (const p of pts) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, lw + 2.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.85)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(p.x, p.y, lw * 0.8, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
    }

    const side = hds[i] && hds[i][0] && hds[i][0].categoryName
      ? hds[i][0].categoryName
      : "Hand";
    const labelSide = side === "Right" ? "R" : "L";
    const g = classifyGesture(lm);
    const label = `${labelSide} · ${g === "unknown" ? "?" : (GESTURE_LABELS[g] || g)}`;

    ctx.font = `700 ${Math.max(12, lw * 4)}px "Playfair Display", Georgia, serif`;
    const tw = ctx.measureText(label).width + 14;
    const th = Math.max(16, lw * 4.6);
    const bx = Math.max(4, minX - 6);
    const by = minY - 6 - th - 4 > 4 ? minY - 6 - th - 4 : maxY + 6 + 4;
    ctx.fillStyle = "rgba(0,0,0,0.9)";
    ctx.fillRect(bx, by, tw, th);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, tw, th);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(label, bx + 7, by + th / 2);
  }
}

init();
