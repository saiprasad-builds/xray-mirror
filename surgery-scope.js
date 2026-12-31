// Operating-microscope view and live performance metrics.
export function createScope({ camera, renderer, stage, S, beat }) {
  const el = (tag, css, text = "") => { const e = document.createElement(tag); e.style.cssText = css; e.textContent = text; stage.append(e); return e; };
  const mask = el("div", "position:absolute;inset:0;pointer-events:none;display:none;background:radial-gradient(circle closest-side,transparent 74%,#000a 88%,#000 100%)");
  const button = el("button", "position:absolute;right:10px;top:10px;z-index:3", "Microscope view");
  button.type = "button";
  const hud = el("div", "position:absolute;left:10px;top:10px;z-index:3;padding:8px 10px;border-radius:8px;background:#000b;color:#fff;font:12px/1.6 system-ui,sans-serif;white-space:pre;pointer-events:none");
  let scope = false;
  button.onclick = () => {
    scope = !scope; mask.style.display = scope ? "block" : "none";
    button.textContent = scope ? "Normal view" : "Microscope view";
    camera.zoom = scope ? 2.2 : 1; camera.updateProjectionMatrix();
  };

  // Steadiness: how far the pointer travels while an instrument is working.
  let last = null, travel = 0, working = 0, time = 0, prev = 0, caseRef = null;
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (S.hold.on && last) travel += Math.hypot(e.clientX - last[0], e.clientY - last[1]);
    last = [e.clientX, e.clientY];
  });
  const reset = () => { travel = working = time = 0; };
  for (const id of ["retryButton", "replayButton"]) document.getElementById(id)?.addEventListener("click", reset);

  function update(now) {
    const dt = prev ? Math.min((now - prev) / 1000, 0.1) : 0; prev = now;
    // Heartbeat at 72 beats a minute moves the artery walls.
    beat.value = Math.pow(Math.max(0, Math.sin(now / 1000 * Math.PI * 2 * 1.2)), 6);
    if (S.c !== caseRef) { caseRef = S.c; reset(); }
    hud.hidden = !S.c || S.phase === "lobby";
    if (hud.hidden) return;
    const done = /done|complete|debrief|fail|result|summary/.test(S.phase);
    if (!done) { time += dt; if (S.hold.on) working += dt; }
    const speed = working > 0.5 ? travel / working : 0;
    const steady = Math.max(0, Math.round(100 - speed / 3));
    const score = Math.round(Math.max(0, 100 - S.penalty) * 0.7 + steady * 0.3);
    hud.textContent = `Time        ${Math.floor(time / 60)}:${String(Math.floor(time % 60)).padStart(2, "0")}\nErrors      ${S.mistakes.length}\nSteadiness  ${steady}%\nPerformance ${score}/100`;
    hud.style.fontFamily = "ui-monospace,monospace";
  }
  return { update };
}
