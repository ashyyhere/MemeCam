const fs = require("fs");
eval(fs.readFileSync("gestures.js", "utf8"));

function pt(x, y, z) { return { x, y, z: z || 0 }; }

function hand(fingersUp, thumbUp) {
  const lm = new Array(21);
  lm[0] = pt(0.5, 0.9);
  lm[9] = pt(0.5, 0.6);
  // thumb tucked: tip right next to index MCP; thumb up: tip far above index MCP
  if (thumbUp) {
    lm[1] = pt(0.36, 0.66); lm[2] = pt(0.30, 0.60); lm[3] = pt(0.26, 0.54); lm[4] = pt(0.22, 0.47);
  } else {
    lm[1] = pt(0.36, 0.64); lm[2] = pt(0.40, 0.63); lm[3] = pt(0.41, 0.62); lm[4] = pt(0.41, 0.615);
  }
  const defs = [
    { mcp: pt(0.42, 0.62), pip: pt(0.42, 0.54), tip: pt(0.42, 0.40), idx: [5, 6, 7, 8] },
    { mcp: pt(0.50, 0.60), pip: pt(0.50, 0.52), tip: pt(0.50, 0.38), idx: [9, 10, 11, 12] },
    { mcp: pt(0.58, 0.62), pip: pt(0.58, 0.54), tip: pt(0.58, 0.40), idx: [13, 14, 15, 16] },
    { mcp: pt(0.64, 0.66), pip: pt(0.64, 0.60), tip: pt(0.64, 0.48), idx: [17, 18, 19, 20] }
  ];
  defs.forEach((d, i) => {
    lm[d.idx[0]] = d.mcp;
    if (fingersUp.includes(i)) {
      lm[d.idx[1]] = d.pip;
      lm[d.idx[2]] = pt((d.pip.x + d.tip.x) / 2, (d.pip.y + d.tip.y) / 2);
      lm[d.idx[3]] = d.tip;
    } else {
      lm[d.idx[1]] = pt(d.pip.x + 0.01, d.pip.y + 0.01);
      lm[d.idx[2]] = pt(d.mcp.x + 0.015, d.mcp.y + 0.04);
      lm[d.idx[3]] = pt(d.mcp.x + 0.01, d.mcp.y + 0.03);
    }
  });
  return lm;
}

const fist = hand([], false);
fist[4] = pt(0.48, 0.55);

const okHand = hand([], false);
okHand[4] = pt(0.40, 0.63);
okHand[8] = pt(0.41, 0.62);

const tests = [
  ["1 finger up (index)", hand([0], false), "point"],
  ["1 finger up (middle)", hand([1], false), "middle"],
  ["2 fingers (peace)", hand([0, 1], false), "peace"],
  ["all 4 fingers up", hand([0, 1, 2, 3], false), "four"],
  ["palm (all + thumb)", hand([0, 1, 2, 3], true), "palm"],
  ["fist", fist, "fist"],
  ["ok sign", okHand, "ok"],
  ["thumbs up", hand([], true), "thumbsup"]
];

let ok = true;
for (const [name, lm, want] of tests) {
  const got = classifyGesture(lm);
  const pass = got === want;
  if (!pass) ok = false;
  console.log(`${pass ? "PASS" : "FAIL"}  ${name}: got=${got} want=${want}`);
}
process.exit(ok ? 0 : 1);
