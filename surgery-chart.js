// Patient chart: history, examination, live monitor, investigations, medicines and action log.
// All values are invented for teaching.
const EXTRA = {
  tumor: { bp: [128, 82], hr: 76, temp: 36.8, wbc: "7.2", ct: "MRI: a well-defined, evenly enhancing mass attached to the dura beside the falx.", meds: ["Dexamethasone (reduce swelling)", "Levetiracetam (seizure prevention)", "Cefazolin (before incision)"] },
  aneurysm: { bp: [168, 96], hr: 92, temp: 37.2, wbc: "11.4", ct: "CT: blood in the basal cisterns. CT angiogram: aneurysm at the anterior communicating artery.", meds: ["Nimodipine (vasospasm)", "Analgesia and antiemetic", "Cefazolin (before incision)"] },
  clot: { bp: [172, 90], hr: 58, temp: 36.6, wbc: "8.9", ct: "CT: crescent-shaped collection over one hemisphere with midline shift.", meds: ["Reverse any anticoagulant", "Levetiracetam (seizure prevention)", "Cefazolin (before incision)"] },
  hydro: { bp: [134, 80], hr: 70, temp: 36.7, wbc: "6.5", ct: "CT: enlarged ventricles out of proportion to the sulci.", meds: ["Review regular medicines", "Cefazolin (before incision)"] },
  abscess: { bp: [118, 72], hr: 108, temp: 38.9, wbc: "17.8", ct: "MRI: ring-enhancing lesion with restricted diffusion and surrounding swelling.", meds: ["Ceftriaxone and metronidazole (ideally after a sample, unless unstable)", "Levetiracetam (seizure prevention)"] },
};
const TABS = ["History", "Exam", "Monitor", "Labs", "Imaging", "Medicines", "Log"];

export function createChart({ S }) {
  const make = (tag, css, parent, text = "") => { const e = document.createElement(tag); e.style.cssText = css; e.textContent = text; parent.append(e); return e; };
  const open = make("button", "position:fixed;right:12px;bottom:12px;z-index:30;padding:10px 16px;border-radius:999px;border:1px solid #5bc0be;background:#0f2b33;color:#fff;font:600 14px system-ui", document.body, "Patient chart");
  const panel = make("aside", "position:fixed;top:0;right:0;bottom:0;width:min(420px,100%);z-index:40;display:none;flex-direction:column;background:#0c161b;color:#e8f1f3;border-left:1px solid #2c4650;font:14px/1.6 system-ui", document.body);
  const head = make("div", "display:flex;justify-content:space-between;align-items:center;gap:8px;padding:12px;background:#112229", panel);
  const name = make("b", "", head);
  const close = make("button", "", head, "Close");
  const bar = make("nav", "display:flex;flex-wrap:wrap;gap:4px;padding:8px", panel);
  const body = make("div", "flex:1;overflow:auto;padding:0 14px 14px;white-space:pre-wrap", panel);
  const wave = make("canvas", "width:100%;height:150px;flex:none;display:none;background:#000", panel);
  wave.width = 400; wave.height = 150;
  let tab = "History", log = [], caseRef = null, x = 0;
  const g = wave.getContext("2d");

  for (const t of TABS) make("button", "padding:5px 9px;border-radius:6px;border:1px solid #35545f;background:#132a32;color:#fff", bar, t).onclick = () => { tab = t; render(); };
  open.onclick = () => { panel.style.display = "flex"; render(); };
  close.onclick = () => { panel.style.display = "none"; };
  const feedback = document.getElementById("feedback");
  if (feedback) new MutationObserver(() => feedback.textContent && log.push(`${new Date().toLocaleTimeString()}  ${feedback.textContent}`)).observe(feedback, { childList: true });

  function vitals() {
    const e = EXTRA[S.c.lesionKind], sick = 100 - S.stability, jitter = Math.round(Math.sin(Date.now() / 1700) * 2);
    return { hr: Math.round(e.hr + sick * 0.5) + jitter, sys: Math.round(e.bp[0] - sick * 0.6) + jitter, dia: Math.round(e.bp[1] - sick * 0.35), spo2: Math.round(99 - sick * 0.08), co2: 36 + jitter, temp: e.temp };
  }
  function render() {
    if (!S.c) { name.textContent = "No patient"; body.textContent = "Choose a case first."; return; }
    const b = S.c.brief, e = EXTRA[S.c.lesionKind];
    name.textContent = b.patient;
    wave.style.display = tab === "Monitor" ? "block" : "none";
    const v = vitals();
    body.textContent = {
      History: b.history, Exam: b.exam,
      Monitor: `Heart rate      ${v.hr} /min\nBlood pressure  ${v.sys}/${v.dia} mmHg\nSpO₂            ${v.spo2} %\nEtCO₂           ${v.co2} mmHg\nTemperature     ${v.temp} °C`,
      Labs: `Haemoglobin   13.4 g/dL\nWhite cells   ${e.wbc} ×10⁹/L\nPlatelets     240 ×10⁹/L\nINR           1.0\nSodium        139 mmol/L\nGlucose       104 mg/dL\nBlood group   cross-matched, 2 units ready`,
      Imaging: e.ct, Medicines: e.meds.join("\n"),
      Log: log.length ? log.join("\n") : "No actions yet.",
    }[tab] + "\n\nFictional teaching data.";
  }
  setInterval(() => {
    if (S.c !== caseRef) { caseRef = S.c; log = []; if (panel.style.display !== "none") render(); }
    if (panel.style.display !== "none" && tab === "Monitor" && S.c) render();
  }, 1000);
  (function sweep() {
    requestAnimationFrame(sweep);
    if (wave.style.display === "none" || panel.style.display === "none" || !S.c) return;
    const beat = vitals().hr, p = (x / 160 * beat / 60) % 1;
    g.fillStyle = "#000"; g.fillRect(x, 0, 14, 150);
    const ecg = p > 0.4 && p < 0.43 ? 40 : p >= 0.43 && p < 0.47 ? -12 : p > 0.65 && p < 0.75 ? 9 : 0;
    g.fillStyle = "#4dff88"; g.fillRect(x, 55 - ecg, 2.5, ecg > 0 ? ecg + 2 : 2);
    g.fillStyle = "#59c8ff"; g.fillRect(x, 125 - Math.max(0, Math.sin(p * 6.28)) * 30, 2.5, 2);
    x = (x + 2) % 400;
  })();
}
