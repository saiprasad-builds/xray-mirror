// Bleeding on the operative field and a heart-monitor beep.
import * as THREE from "three";

export function createFx({ scene, camera, renderer, stage, S, meshes }) {
  const drops = [], ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const geo = new THREE.SphereGeometry(1, 12, 8);
  const blood = new THREE.MeshPhysicalMaterial({ color: 0x6e0207, roughness: 0.12, clearcoat: 1 });
  const up = new THREE.Vector3(0, 0, 1);
  let last = 0, nextBeep = 0, caseRef = null, audio = null;

  renderer.domElement.addEventListener("pointermove", track);
  renderer.domElement.addEventListener("pointerdown", track);
  function track(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ptr.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
  }
  const clear = () => { for (const d of drops) scene.remove(d); drops.length = 0; };
  for (const id of ["retryButton", "replayButton"]) document.getElementById(id)?.addEventListener("click", clear);

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Sound on";
  button.style.cssText = "position:absolute;right:10px;top:52px;z-index:3";
  button.onclick = () => {
    if (audio) { audio.close(); audio = null; } else audio = new AudioContext();
    button.textContent = audio ? "Sound off" : "Sound on";
    nextBeep = 0;
  };
  stage.append(button);

  function beep(low) {
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.frequency.value = low ? 520 : 880;
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    o.connect(g).connect(audio.destination);
    o.start(t); o.stop(t + 0.13);
  }

  function update(now) {
    if (S.c !== caseRef) { caseRef = S.c; clear(); }
    const active = S.phase === "surgery";
    if (S.phase === "lobby") clear();
    // Heart rate rises as the patient becomes less stable.
    if (audio && active && now > nextBeep) {
      beep(S.stability < 40);
      nextBeep = now + 60000 / (72 + (100 - S.stability) * 0.6);
    }
    // Drops grow after they appear.
    for (const d of drops) if (d.userData.grow < 1) {
      d.userData.grow += 0.03;
      const s = d.userData.size * d.userData.grow;
      d.scale.set(s, s, s * 0.3);
    }
    if (!active || !S.hold.on || now - last < 90) return;
    last = now;
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(meshes.filter((m) => m.visible && m.parent.visible), false)[0];
    if (!hit) return;
    const size = hit.distance * 0.006;
    if (S.armed === "suction" || S.armed === "bipolar") {
      for (let i = drops.length - 1; i >= 0; i--) if (drops[i].position.distanceTo(hit.point) < size * 6) {
        scene.remove(drops[i]); drops.splice(i, 1);
      }
    } else if (S.armed === "scalpel" || S.armed === "drill" || S.armed === "dissector") {
      const d = new THREE.Mesh(geo, blood);
      d.position.copy(hit.point);
      d.position.x += (Math.random() - 0.5) * size;
      d.position.y += (Math.random() - 0.5) * size;
      const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      d.quaternion.setFromUnitVectors(up, n);
      d.userData = { grow: 0.2, size: size * (0.5 + Math.random()) };
      d.scale.setScalar(0.001);
      scene.add(d); drops.push(d);
      if (drops.length > 120) scene.remove(drops.shift());
    }
  }
  return { update };
}
