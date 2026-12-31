// The patient: 3D head, anaesthesia and preparation, layer-by-layer opening, suturing and bandage.
import * as THREE from "three";
import { tissue } from "./surgery-gear.js";

const TAP = "tap", DRAG = "drag", BTN = "button";
const ring = (n, rx = 200, ry = 140, a0 = Math.PI, arc = Math.PI * 2) =>
  Array.from({ length: n }, (_, i) => [320 + rx * Math.cos(a0 + arc * i / n), 220 + ry * Math.sin(a0 + arc * i / n)]);
const flap = (n) => ring(n, 200, 140, Math.PI, Math.PI * 1.5);
const rows = (n) => Array.from({ length: n }, (_, i) => [150 + (i % 6) * 68, 130 + Math.floor(i / 6) * 60]);

// [title, instruction, kind, points, effect]
const OPEN = [
  ["Pre-operative check", "Confirm identity, consent, allergies, scans and the side to be operated.", BTN],
  ["IV line and monitors", "Place IV access, ECG, blood pressure cuff and pulse oximeter.", BTN],
  ["General anaesthesia", "Pre-oxygenate. The anaesthetist gives fentanyl, propofol and rocuronium.", BTN],
  ["Intubation", "Secure the airway, start the ventilator and protect the eyes.", BTN],
  ["Antibiotic and positioning", "Give the antibiotic before incision. Fix the head in the three-pin Mayfield clamp.", BTN],
  ["Shave", "Drag over the marked points to clip the hair.", DRAG, rows(18), "shave"],
  ["Antiseptic", "Paint the scalp with antiseptic.", DRAG, rows(18), "paint"],
  ["Drape and time-out", "Apply sterile drapes. The whole team pauses to confirm patient and site.", BTN, null, "drape"],
  ["Layer 1: Skin", "Trace the incision with the No. 10 blade.", DRAG, flap(16), "cut"],
  ["Layer 2: Connective tissue", "This vascular layer bleeds. Tap to place Raney clips on the edges.", TAP, flap(8), "open"],
  ["Layer 3: Galea aponeurotica", "Divide the tough tendinous sheet.", DRAG, flap(12), "open"],
  ["Layer 4: Loose areolar tissue", "Sweep under the galea to fold back the scalp flap.", DRAG, rows(12), "open"],
  ["Layer 5: Pericranium", "Lift the periosteum off the bone with the elevator.", DRAG, rows(12), "open"],
  ["Skull: burr holes", "Tap to drill four burr holes.", TAP, ring(4, 140, 95), "holes"],
  ["Skull: bone flap", "Join the holes with the craniotome, then lift the flap.", DRAG, ring(20, 140, 95), "open"],
  ["Meninges: dura mater", "Open the dura with scissors.", DRAG, ring(12, 110, 76), "open"],
  ["Meninges: arachnoid and pia", "Under the microscope, open the thin arachnoid. The pia stays on the brain.", DRAG, ring(8, 80, 55), "open"]];
const CLOSE = [
  ["Haemostasis and count", "Confirm no bleeding. Count swabs, needles and instruments.", BTN],
  ["Close the dura", "Tap each point to tie a fine watertight stitch.", TAP, ring(12, 110, 76), "dura"],
  ["Replace the bone flap", "Fix it with titanium plates and screws.", TAP, ring(4, 140, 95), "bone"],
  ["Close the galea", "Place buried absorbable stitches.", TAP, flap(9), "galea"],
  ["Close the skin", "Tie each interrupted nylon stitch.", TAP, flap(16), "skin"],
  ["Dressing and bandage", "Wrap the head.", DRAG, rows(18), "bandage"],
  ["Wake the patient", "Reverse the muscle relaxant, remove the tube, check pupils and limb movement, move to neuro ICU.", BTN]];
// Exposed tissue colour by depth: scalp layers, bone, dura, arachnoid, brain.
const TISSUE = ["#c99278", "#e2b45f", "#d9d3c4", "#e7a392", "#b9655c", "#e8dcc0", "#cfc6b4", "#dfc0c0", "#d59a98"];

export function createPatient({ root, stage }) {
  const skin = new THREE.Group(); skin.visible = false; root.add(skin); let geometry, bandage;
  (async () => {
    const [n, buf] = await Promise.all([fetch("headskin.json").then((r) => r.json()), fetch("headskin.bin").then((r) => r.arrayBuffer())]);
    geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(buf, 0, n[0]), 3));
    geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, n[0] * 4, n[1]), 1));
    geometry.computeVertexNormals();
    skin.add(new THREE.Mesh(geometry, tissue("Skin", 0xc99278)));
  })().catch((e) => console.error("Patient head not loaded:", e));

  const box = document.createElement("div");
  box.style.cssText = "position:absolute;inset:0;z-index:5;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:8px;background:#0d1b20;color:#fff;text-align:center;overflow:auto";
  box.innerHTML = '<b></b><span></span><canvas width="640" height="440"></canvas><button type="button">Done</button>';
  stage.append(box);
  const [title, info, canvas, button] = box.children;
  canvas.style.cssText = "width:min(100%,640px);height:auto;flex:none;touch-action:none;border-radius:10px";
  const g = canvas.getContext("2d");
  let list, i, hit, s, done, down = false;

  const ellipse = (rx, ry, fill, stroke, w = 1) => { g.beginPath(); g.ellipse(320, 220, rx, ry, 0, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.stroke(); } };
  const dot = (x, y, r, c) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); };
  const rnd = (k) => { const v = Math.sin(k * 91.7) * 43758.5; return v - Math.floor(v); };
  function grain(n, rx, ry, color, len) {
    g.strokeStyle = color; g.lineWidth = 1.2;
    for (let k = 0; k < n; k++) {
      const a = rnd(k) * 7, q = Math.sqrt(rnd(k + 999)), x = 320 + Math.cos(a) * rx * q, y = 220 + Math.sin(a) * ry * q;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + len, y + rnd(k + 5) * len - len / 2, x + len * 1.6, y + rnd(k + 9) * len); g.stroke();
    }
  }
  function draw() {
    g.fillStyle = s.drape ? "#1f6b66" : "#16282e"; g.fillRect(0, 0, 640, 440);
    ellipse(270, 200, s.paint ? "#a96a2c" : "#c99278");
    if (!s.shave) grain(2200, 260, 195, "#2a1a10", 9);
    grain(600, 265, 195, "#0000001c", 3);
    // Each opened layer is a smaller window, so the edges of the layers above stay visible.
    for (let d = 1; d <= s.depth; d++) {
      const rx = d < 6 ? 212 - d * 10 : d === 6 ? 140 : d === 7 ? 110 : 80, ry = rx * 0.69;
      ellipse(rx, ry, TISSUE[d], "#7a1418", 5);
      if (d === s.depth) grain(d >= 7 ? 90 : 420, rx - 6, ry - 6, d >= 7 ? "#8c1c20" : "#ffffff40", d >= 7 ? 16 : 7);
    }
    const shade = g.createRadialGradient(270, 170, 20, 320, 220, 280);
    shade.addColorStop(0, "#ffffff2a"); shade.addColorStop(1, "#00000066"); ellipse(270, 200, shade);
    for (const [x, y] of s.holes) { dot(x, y, 11, "#8d7b5c"); dot(x, y, 6, "#3a2a20"); }
    for (const [type, x, y] of s.marks) {
      if (type === "cut") dot(x, y, 6, "#8b0f14");
      else if (type === "bone") { g.fillStyle = "#aeb8c0"; g.fillRect(x - 18, y - 5, 36, 10); dot(x - 11, y, 3, "#444"); dot(x + 11, y, 3, "#444"); }
      else {
        const a = Math.atan2(y - 220, x - 320), c = Math.cos(a) * 14, d = Math.sin(a) * 14;
        g.strokeStyle = type === "skin" ? "#101c33" : type === "dura" ? "#2a4fa0" : "#6a3d8f"; g.lineWidth = type === "skin" ? 3 : 2;
        g.beginPath(); g.moveTo(x - c, y - d); g.quadraticCurveTo(x + d * 0.5, y - c * 0.5, x + c, y + d); g.stroke();
        dot(x + c, y + d, 3, g.strokeStyle); g.beginPath(); g.moveTo(x + c, y + d); g.lineTo(x + c + d * 0.6, y + d - c * 0.6); g.stroke();
      }
    }
    if (s.bandage) { g.lineWidth = 46; g.strokeStyle = "#eee9dd"; for (let k = 0; k < s.bandage; k++) { g.beginPath(); g.moveTo(40, 60 + k * 19); g.quadraticCurveTo(320, 10 + k * 26, 600, 80 + k * 17); g.stroke(); g.lineWidth = 1; g.strokeStyle = "#bbb4a4"; g.stroke(); g.lineWidth = 46; g.strokeStyle = "#eee9dd"; } }
    const [, , kind, pts] = list[i];
    if (kind !== BTN) pts.forEach(([x, y], k) => { if (!hit.has(k)) dot(x, y, 7, kind === DRAG && k !== hit.size ? "#7fe8ff66" : "#7fe8ff"); });
  }
  function load() {
    hit = new Set(); const [t, text, kind, , effect] = list[i];
    title.textContent = `${i + 1}/${list.length}  ${t}`; info.textContent = text;
    button.hidden = kind !== BTN; canvas.hidden = i < 5 && list === OPEN;
    if (effect === "drape") s.drape = true;
    draw();
  }
  function next() {
    const [, , , , effect] = list[i];
    if (effect === "shave") s.shave = true;
    if (effect === "paint") s.paint = true;
    if (effect === "cut") { s.depth = 1; s.marks = []; }
    if (effect === "open") s.depth++;
    if (effect === "holes") s.depth = 5;
    if (effect === "dura") { s.depth = 6; s.marks = []; s.holes = []; }
    if (effect === "bone") { s.depth = 4; s.marks = []; }
    if (effect === "galea") { s.depth = 0; s.marks = []; }
    if (++i < list.length) return load();
    box.style.display = "none"; done();
  }
  function act(e) {
    const [, , kind, pts, effect] = list[i]; if (kind === BTN) return;
    const r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) * 640 / r.width, y = (e.clientY - r.top) * 440 / r.height;
    const k = pts.findIndex(([px, py], n) => !hit.has(n) && Math.hypot(px - x, py - y) < 30 && (kind === TAP || n === hit.size));
    if (k < 0) return;
    hit.add(k);
    if (effect === "holes") s.holes.push(pts[k]);
    else if (["cut", "dura", "bone", "galea", "skin"].includes(effect)) s.marks.push([effect, ...pts[k]]);
    if (effect === "bandage") s.bandage = hit.size;
    if (hit.size === pts.length) next(); else draw();
  }
  canvas.onpointerdown = (e) => { down = true; canvas.setPointerCapture(e.pointerId); act(e); };
  canvas.onpointermove = (e) => { if (down && list[i][2] === DRAG) act(e); };
  canvas.onpointerup = canvas.onpointercancel = () => { down = false; };
  button.onclick = () => next();

  function run(steps, state, after) { list = steps; i = 0; s = state; done = after; box.style.display = "flex"; load(); }
  const api = {
    closed: false,
    open(after) {
      api.closed = false; skin.visible = true; if (bandage) skin.remove(bandage);
      run(OPEN, { depth: 0, holes: [], marks: [] }, () => { skin.visible = false; after(); });
    },
    close(after) {
      run(CLOSE, { depth: 7, holes: [], marks: [], shave: true, paint: true, drape: true }, () => {
        api.closed = true; skin.visible = true;
        if (geometry) {
          const m = new THREE.MeshStandardMaterial({ color: 0xeee9dd, roughness: 0.95, clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, 1, 0), -((1.635 * 100) - 159))] });
          bandage = new THREE.Mesh(geometry, m); bandage.scale.set(1.035, 1.012, 1.025); bandage.position.set(0, -0.019, 0); skin.add(bandage);
        }
        after();
      });
    },
    show() { skin.visible = true; if (bandage) skin.remove(bandage); box.style.display = "none"; },
    hide() { skin.visible = false; box.style.display = "none"; },
  };
  return api;
}
