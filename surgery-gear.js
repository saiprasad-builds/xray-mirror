import * as THREE from "three";

// Realistic surface per tissue: wet sheen on brain and vessels, grain on bone.
export const beat = { value: 0 };

export function tissue(group, color) {
  const wet = ["Brain", "Arteries", "Eyes", "Muscles"].includes(group);
  const m = new THREE.MeshPhysicalMaterial({ color, side: THREE.DoubleSide,
    roughness: wet ? 0.42 : 0.7, clearcoat: wet ? 0.7 : 0.05, clearcoatRoughness: 0.25 });
  const grain = group === "Skull and bones" ? "0.22" : "0.14";
  m.onBeforeCompile = (s) => {
    s.uniforms.beat = beat;
    s.vertexShader = "uniform float beat;\nvarying vec3 vP;\n" + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvP = position * 900.0;" + (group === "Arteries" ? "\ntransformed += normal * beat * 0.00045;" : ""));
    s.fragmentShader = `varying vec3 vP;
      float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
      float nz(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
          mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      ` + s.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>\ndiffuseColor.rgb *= 1.0 + ${grain} * (nz(vP) + 0.5 * nz(vP * 3.0) - 0.75);` + (group === "Brain" ? `\nfloat vein = 1.0 - smoothstep(0.008, 0.03, abs(nz(vP * 0.45) - 0.5));\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.28, 0.015, 0.02), vein * 0.75);` : ""));
  };
  m.customProgramCacheKey = () => "tissue" + group;
  return m;
}

const NAMES = { scalpel: "Scalpel, No. 10 blade", drill: "High-speed cranial drill", scissors: "Metzenbaum dural scissors",
  suction: "Frazier suction tip", bipolar: "Bipolar coagulation forceps", dissector: "Penfield No. 4 dissector",
  clip: "Aneurysm clip applier", catheter: "Ventricular shunt catheter", microscope: "Operating microscope", suture: "Needle holder with curved needle" };

const mat = (color, metalness = 1, roughness = 0.22) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
const steel = mat(0xd5dbe0), dark = mat(0x333b44, 0.7, 0.4), blue = mat(0x2f6fa8, 0.2, 0.4), gold = mat(0xd6ae55);

// Instruments are modelled with the working tip at the origin and the handle along +Y.
function rod(g, a, b, r, m = steel, r2 = r) {
  const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A);
  const o = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, d.length(), 16), m);
  o.position.copy(A).addScaledVector(d, 0.5);
  o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  g.add(o); return o;
}
function ring(g, pos, r, tube = 0.05, m = steel, arc = Math.PI * 2) {
  const o = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 10, 28, arc), m);
  o.position.set(...pos); g.add(o); return o;
}
function arm(g, side, m = steel) {
  const a = new THREE.Group(); a.position.y = 1.1; g.add(a);
  rod(a, [0, -1.1, 0], [0, 0, 0], 0.015, m, 0.07);
  rod(a, [0, 0, 0], [side * 0.45, 1.6, 0], 0.07, m);
  ring(a, [side * 0.55, 1.85, 0], 0.25, 0.06, m);
  return a;
}
function build(id) {
  const g = new THREE.Group(); g.userData.arms = [];
  if (id === "scalpel") {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(0.42, 0.3, 0.16, 1); s.lineTo(-0.08, 1); s.lineTo(0, 0);
    g.add(new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), steel));
    rod(g, [0.03, 0.9, 0], [0.03, 3.6, 0], 0.11);
    for (let y = 1.6; y < 2.6; y += 0.18) ring(g, [0.03, y, 0], 0.115, 0.02, dark).rotation.x = Math.PI / 2;
  } else if (id === "drill") {
    const bit = new THREE.Group(); g.add(bit); g.userData.spin = bit;
    bit.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), mat(0xaab0b6, 1, 0.6)));
    rod(bit, [0, 0, 0], [0, 0.8, 0], 0.06);
    rod(g, [0, 0.7, 0], [0, 1.6, 0], 0.14, steel, 0.28);
    rod(g, [0, 1.6, 0], [0, 3, 0], 0.32, dark);
    rod(g, [0, 3, 0], [1.2, 4.2, 0], 0.11, blue);
  } else if (id === "scissors" || id === "bipolar" || id === "suture" || id === "clip") {
    for (const side of [-1, 1]) g.userData.arms.push([arm(g, side, id === "bipolar" ? dark : steel), side]);
    if (id !== "bipolar") rod(g, [0, 1.1, -0.1], [0, 1.1, 0.1], 0.09, gold);
    if (id === "bipolar") rod(g, [0, 2.9, 0], [0.5, 4, 0], 0.07, blue);
    if (id === "suture") ring(g, [0.25, 0, 0], 0.28, 0.025, gold, Math.PI);
    if (id === "clip") ring(g, [0, 0.05, 0], 0.16, 0.05, gold, Math.PI * 1.5);
  } else if (id === "catheter") {
    const c = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 1.4, 0], [0.5, 2.5, 0], [1.6, 2.7, 0.4]].map((p) => new THREE.Vector3(...p)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.09, 12), mat(0xe8e4d8, 0, 0.35)));
    for (let y = 0.15; y < 0.7; y += 0.15) ring(g, [0, y, 0], 0.095, 0.02, dark).rotation.x = Math.PI / 2;
  } else if (id === "microscope") {
    rod(g, [0, 1.6, 0], [0, 2.9, 0], 0.5, dark, 0.7);
    ring(g, [0, 1.6, 0], 0.5, 0.07).rotation.x = Math.PI / 2;
    for (const x of [-0.3, 0.3]) rod(g, [x, 2.8, 0], [x * 1.8, 3.9, 0.5], 0.17);
    rod(g, [0, 2.6, 0], [1.8, 3.6, -0.4], 0.14, blue);
  } else {
    rod(g, [0, 0, 0], [0, 0.9, 0], 0.03, steel, 0.08);
    rod(g, [0, 0.9, 0], [0, 3.6, 0], 0.09);
    if (id === "suction") { rod(g, [0, 3.6, 0], [0.9, 4.5, 0], 0.16, mat(0xbfe3ee, 0.1, 0.1)); ring(g, [0, 2.4, 0], 0.16, 0.06); }
    else ring(g, [0.08, 0, 0], 0.08, 0.035);
  }
  return g;
}

export function createGear({ scene, camera, renderer, stage, S, meshes }) {
  // Surgical lamp: warm key from above, cool fill from the side.
  const lamp = new THREE.DirectionalLight(0xfff1dc, 1.1); lamp.position.set(2, 8, 4);
  const fill = new THREE.DirectionalLight(0x9fc4ff, 0.5); fill.position.set(-6, 1, -3);
  scene.add(lamp, fill);
  stage.style.background = "radial-gradient(ellipse at 50% 35%, #24434a, #060b0e 75%)";
  renderer.setClearColor(0x000000, 0);

  const tag = document.createElement("div");
  tag.style.cssText = "position:absolute;left:50%;bottom:10px;transform:translateX(-50%);padding:6px 12px;border-radius:6px;background:#000c;color:#fff;font-weight:600;pointer-events:none;white-space:nowrap";
  tag.hidden = true; stage.append(tag);

  const N = 90, pos = new Float32Array(N * 3), vel = Array.from({ length: N }, () => new THREE.Vector3());
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(geo, new THREE.PointsMaterial({ size: 4, sizeAttenuation: false }));
  dust.frustumCulled = false; scene.add(dust);

  const ptr = new THREE.Vector2(0.25, -0.1), ray = new THREE.Raycaster(), cache = {};
  const move = (e) => { const r = renderer.domElement.getBoundingClientRect();
    ptr.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); };
  renderer.domElement.addEventListener("pointermove", move);
  renderer.domElement.addEventListener("pointerdown", move);
  const tip = new THREE.Vector3(); let current = null, last = 0, n = 0;

  function update(now) {
    const id = S.armed, t = now / 1000;
    const model = id && NAMES[id] ? (cache[id] ??= build(id)) : null;
    if (model !== current) { if (current) scene.remove(current); if (model) scene.add(model); current = model; last = 0; }
    tag.hidden = !model; dust.visible = !!model && S.hold.on && (id === "drill" || id === "suction" || id === "bipolar");
    if (!model) return;
    tag.textContent = NAMES[id];
    // Raycast at most 20 times a second: the head has hundreds of meshes.
    if (now - last > 50) {
      last = now; ray.setFromCamera(ptr, camera);
      const hit = ray.intersectObjects(meshes.filter((m) => m.visible && m.parent.visible), false)[0];
      tip.copy(ray.ray.origin).addScaledVector(ray.ray.direction, hit ? hit.distance : camera.position.length());
    }
    const size = camera.position.distanceTo(tip) * 0.03, on = S.hold.on;
    model.position.copy(tip); model.scale.setScalar(size);
    model.quaternion.copy(camera.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.4, 0, -0.7)));
    if (on && id !== "drill") model.translateX(Math.sin(t * 9) * size * 0.25);
    if (model.userData.spin && on) model.userData.spin.rotation.y += 1.3;
    for (const [a, side] of model.userData.arms) a.rotation.z = side * (on ? 0 : 0.05 + 0.05 * Math.sin(t * 2));
    if (dust.visible) {
      dust.material.color.set(id === "drill" ? 0xf1e3c2 : id === "suction" ? 0xa3161a : 0x9fd8ff);
      for (let k = 0; k < 4; k++, n = (n + 1) % N) {
        tip.toArray(pos, n * 3);
        vel[n].randomDirection().multiplyScalar(size * 0.06);
      }
      const inward = id === "suction" ? -1 : 1;
      for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) pos[i * 3 + j] += vel[i].getComponent(j) * inward;
      geo.attributes.position.needsUpdate = true;
    }
  }
  return { update };
}
