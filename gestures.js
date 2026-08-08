function dist(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function dist2(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function isExtended(lm, tip, pip, mcp) {
  return dist2(lm[tip], lm[mcp]) > dist2(lm[pip], lm[mcp]) * 1.1;
}

function thumbExtended(lm) {
  const palmSize = dist2(lm[0], lm[9]);
  return dist2(lm[4], lm[9]) > palmSize * 0.6;
}

function getFingerState(lm) {
  return {
    thumb: thumbExtended(lm),
    index: isExtended(lm, 8, 7, 5),
    middle: isExtended(lm, 12, 11, 9),
    ring: isExtended(lm, 16, 15, 13),
    pinky: isExtended(lm, 20, 19, 17)
  };
}

function singleFinger(state) {
  const up = ["thumb", "index", "middle", "ring", "pinky"].filter((n) => state[n]);
  return up.length === 1 ? up[0] : null;
}

function classifyGesture(lm) {
  const s = getFingerState(lm);
  const { thumb, index, middle, ring, pinky } = s;
  const count = [index, middle, ring, pinky].filter(Boolean).length;

  const handSize = dist(lm[0], lm[9]);
  const okDist = dist(lm[4], lm[8]);

  if (okDist < handSize * 0.28 && !index && !middle && !ring && !pinky) return "ok";
  if (thumb && index && !middle && !ring && !pinky) return "gun";
  if (index && middle && !ring && !pinky && !thumb) return "peace";
  if (index && middle && ring && !pinky) return "three";
  if (index && pinky && !middle && !ring) return "rock";
  if (thumb && pinky && !index && !middle && !ring) return "callme";
  if (thumb && !index && !middle && !ring && !pinky) return "thumbsup";
  if (middle && !index && !ring && !pinky && !thumb) return "middle";
  if (index && !middle && !ring && !pinky && !thumb) return "point";
  if (ring && !index && !middle && !pinky && !thumb) return "ring";
  if (pinky && !index && !middle && !ring && !thumb) return "pinky";
  if (count === 4 && thumb) return "palm";
  if (count === 4) return "four";
  if (count === 0 && !thumb) return "fist";
  return "unknown";
}
