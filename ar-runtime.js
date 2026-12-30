import * as THREE from "three";
import {
  FaceLandmarker,
  FilesetResolver,
  HandLandmarker,
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";

const stage = document.querySelector("#visualStage");
const video = document.querySelector("#cameraFeed");
const canvas = document.querySelector("#skullCanvas");
const sizeFactor = 1.05;
const anatomyGroups = new Map();
const structureByName = new Map();
const structureColors = {
  "Skull and bones": 0xe3d6b8,
  Teeth: 0xf4f1e6,
  Brain: 0xc99a94,
  Nerves: 0xe0c35a,
  Arteries: 0xb52a24,
  Muscles: 0x9c3f36,
  Eyes: 0xd9e2e6,
  Ventricles: 0x6fa8c9,
  "Cartilage and ligaments": 0xa9c2bd,
  "Soft tissue": 0xc8807c,
};
const wasmUrl = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const modelBaseUrl = "https://storage.googleapis.com/mediapipe-models/";
const grayTint = 0xd4dfe4;

let renderer;
let scene;
let camera;
let head;
let anatomyRoot;
let anatomyPromise;
let selectedMesh = null;
let selectedHighlight = null;
let faceLandmarker;
let handLandmarker;
let animationFrame = 0;
let lastVideoTime = -1;
let isTracking = false;
let followFace = true;
let callbacks = {};
let lastFaceFound = false;
let lastSlice = -1;
let activeStyle = "xray";
let activeOpacity = 0.72;

function setStatus(message) {
  if (callbacks.onStatus) callbacks.onStatus(message);
}

function resizeRenderer() {
  if (!renderer || !camera) return;
  const { width, height } = stage.getBoundingClientRect();
  if (!width || !height) return;
  renderer.setSize(width, height, false);
  camera.left = 0;
  camera.right = width;
  camera.top = height;
  camera.bottom = 0;
  camera.updateProjectionMatrix();
}

function createRenderer() {
  if (renderer) return;

  renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.setClearColor(0x000000, 0);
  scene = new THREE.Scene();
  const { width, height } = stage.getBoundingClientRect();
  camera = new THREE.OrthographicCamera(0, width || 1, height || 1, 0, 1, 5000);
  camera.position.z = 2000;
  head = new THREE.Group();
  head.visible = false;
  scene.add(head);
  resizeRenderer();
  let pointerStart = null;
  canvas.addEventListener("pointerdown", (event) => {
    pointerStart = [event.clientX, event.clientY];
  });
  canvas.addEventListener("pointerup", (event) => {
    if (!pointerStart || Math.hypot(event.clientX - pointerStart[0], event.clientY - pointerStart[1]) > 4) {
      pointerStart = null;
      return;
    }
    pointerStart = null;
    selectAtPoint(event);
  });
  canvas.addEventListener("pointercancel", () => { pointerStart = null; });
  window.addEventListener("resize", resizeRenderer);
}

async function loadAnatomy() {
  if (anatomyPromise) return anatomyPromise;
  createRenderer();
  anatomyPromise = (async () => {
    setStatus("LOADING BODY PARTS 3D ANATOMY");
    const [partsResponse, meshResponse] = await Promise.all([
      fetch("./parts.json?v=2"),
      fetch("./parts.bin"),
    ]);
    if (!partsResponse.ok) throw new Error(`Could not load parts.json (${partsResponse.status}).`);
    if (!meshResponse.ok) throw new Error(`Could not load parts.bin (${meshResponse.status}).`);
    const parts = await partsResponse.json();
    const meshBuffer = await meshResponse.arrayBuffer();
    if (!Array.isArray(parts) || parts.length === 0) {
      throw new Error("The anatomy manifest is empty or invalid.");
    }

    anatomyRoot = new THREE.Group();
    for (const part of parts) {
      if (!Array.isArray(part) || part.length !== 7) {
        throw new Error("The anatomy manifest contains an invalid mesh entry.");
      }
      const [name, groupName, positionOffset, positionCount, indexOffset, indexCount, fmaId] = part;
      if (typeof name !== "string" || typeof groupName !== "string" || typeof fmaId !== "string"
        || !structureColors[groupName]
        || ![positionOffset, positionCount, indexOffset, indexCount].every(Number.isInteger)
        || positionOffset < 0 || indexOffset < 0
        || positionCount <= 0 || positionCount % 3 !== 0
        || indexCount <= 0 || indexCount % 3 !== 0
        || positionOffset % 4 !== 0 || indexOffset % 4 !== 0
        || positionOffset + positionCount * 4 > meshBuffer.byteLength
        || indexOffset + indexCount * 4 > meshBuffer.byteLength) {
        throw new Error(`The anatomy manifest has invalid geometry for "${name}".`);
      }

      let group = anatomyGroups.get(groupName);
      if (!group) {
        group = new THREE.Group();
        group.name = groupName;
        group.visible = false;
        anatomyGroups.set(groupName, group);
        anatomyRoot.add(group);
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(new Float32Array(meshBuffer, positionOffset, positionCount), 3),
      );
      geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(meshBuffer, indexOffset, indexCount), 1));
      geometry.computeVertexNormals();
      geometry.computeBoundingSphere();
      const mesh = new THREE.Mesh(geometry, getGroupMaterials(groupName)[activeStyle]);
      mesh.name = name;
      mesh.userData = { groupName, fmaId, baseMaterial: mesh.material };
      group.add(mesh);
      structureByName.set(name, mesh);
    }

    anatomyRoot.updateMatrixWorld(true);
    const bounds = new THREE.Box3().setFromObject(anatomyRoot);
    const width = bounds.getSize(new THREE.Vector3()).x;
    if (!Number.isFinite(width) || width <= 0) {
      throw new Error("The anatomy model has invalid dimensions.");
    }
    const eyeBounds = anatomyGroups.has("Eyes")
      ? new THREE.Box3().setFromObject(anatomyGroups.get("Eyes"))
      : bounds;
    const anchor = new THREE.Vector3(
      bounds.getCenter(new THREE.Vector3()).x,
      eyeBounds.getCenter(new THREE.Vector3()).y,
      eyeBounds.getCenter(new THREE.Vector3()).z,
    );
    anatomyRoot.scale.setScalar(1 / width);
    anatomyRoot.position.set(-anchor.x / width, -anchor.y / width, -anchor.z / width);
    head.add(anatomyRoot);
    for (const group of anatomyGroups.values()) group.visible = true;
  })().catch((error) => {
    anatomyRoot = null;
    anatomyGroups.clear();
    structureByName.clear();
    anatomyPromise = null;
    throw error;
  });
  return anatomyPromise;
}

function getGroupMaterials(groupName) {
  if (!anatomyGroups.has(groupName)) {
    anatomyGroups.set(groupName, new THREE.Group());
  }
  const group = anatomyGroups.get(groupName);
  if (!group.userData.materials) {
    const color = structureColors[groupName];
    group.userData.materials = {
      xray: new THREE.ShaderMaterial({
        uniforms: {
          tint: { value: new THREE.Color(color) },
          opacity: { value: activeOpacity },
        },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        vertexShader: `
          varying vec3 normalView;
          void main() {
            normalView = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 tint;
          uniform float opacity;
          varying vec3 normalView;
          void main() {
            float edge = pow(1.0 - abs(normalize(normalView).z), 1.5);
            gl_FragColor = vec4(tint, opacity * (0.02 + 0.14 * edge));
          }
        `,
      }),
      tissue: new THREE.MeshStandardMaterial({
        color,
        roughness: 0.65,
        transparent: true,
        opacity: activeOpacity,
        side: THREE.DoubleSide,
      }),
      gray: new THREE.MeshStandardMaterial({
        color: grayTint,
        roughness: 0.65,
        transparent: true,
        opacity: activeOpacity,
        side: THREE.DoubleSide,
      }),
    };
  }
  return group.userData.materials;
}

function mapVideoPoint(point, stageWidth, stageHeight) {
  const videoWidth = video.videoWidth || stageWidth;
  const videoHeight = video.videoHeight || stageHeight;
  const scale = Math.max(stageWidth / videoWidth, stageHeight / videoHeight);
  const renderedWidth = videoWidth * scale;
  const renderedHeight = videoHeight * scale;
  const cropX = (renderedWidth - stageWidth) / 2;
  const cropY = (renderedHeight - stageHeight) / 2;
  return {
    x: stageWidth - (point.x * renderedWidth - cropX),
    y: point.y * renderedHeight - cropY,
  };
}

function restoreSelectedMesh() {
  if (!selectedMesh) return;
  selectedMesh.material = selectedMesh.userData.baseMaterial;
  if (selectedHighlight) selectedHighlight.dispose();
  selectedMesh = null;
  selectedHighlight = null;
}

function highlightSelectedMesh() {
  if (!selectedMesh) return;
  selectedHighlight = selectedMesh.userData.baseMaterial.clone();
  if (selectedHighlight.isShaderMaterial) {
    selectedHighlight.uniforms.tint.value.set(0x5de9ff);
  } else {
    selectedHighlight.emissive.set(0x226688);
    selectedHighlight.emissiveIntensity = 0.7;
  }
  selectedMesh.material = selectedHighlight;
}

function selectMesh(mesh) {
  restoreSelectedMesh();
  if (!mesh) {
    if (callbacks.onSelection) callbacks.onSelection(null);
    return;
  }
  selectedMesh = mesh;
  highlightSelectedMesh();
  if (callbacks.onSelection) {
    callbacks.onSelection({
      name: mesh.name,
      groupName: mesh.userData.groupName,
      fmaId: mesh.userData.fmaId,
    });
  }
}

function selectAtPoint(event) {
  if (!head?.visible || !anatomyRoot) return;
  const bounds = canvas.getBoundingClientRect();
  const pointer = new THREE.Vector2(
    ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
    1 - ((event.clientY - bounds.top) / bounds.height) * 2,
  );
  const raycaster = new THREE.Raycaster();
  raycaster.setFromCamera(pointer, camera);
  const visibleMeshes = [...anatomyGroups.values()]
    .filter((group) => group.visible)
    .flatMap((group) => group.children);
  const hit = raycaster.intersectObjects(visibleMeshes, false)[0];
  selectMesh(hit?.object || null);
}

function updateSkull(face, transformMatrix) {
  if (!head || !face || face.length <= 454 || !followFace) {
    if (head) head.visible = false;
    return;
  }

  const rect = stage.getBoundingClientRect();
  const center = mapVideoPoint(face[168], rect.width, rect.height);
  const left = mapVideoPoint(face[234], rect.width, rect.height);
  const right = mapVideoPoint(face[454], rect.width, rect.height);
  const faceWidth = Math.hypot(right.x - left.x, right.y - left.y);
  if (!Number.isFinite(faceWidth) || faceWidth <= 0) {
    head.visible = false;
    return;
  }

  head.visible = true;
  head.position.set(center.x, rect.height - center.y, 0);
  head.scale.setScalar(faceWidth * sizeFactor);

  if (transformMatrix && transformMatrix.length === 16) {
    const matrix = new THREE.Matrix4().fromArray(transformMatrix);
    const rotation = new THREE.Matrix4().extractRotation(matrix);
    const quaternion = new THREE.Quaternion().setFromRotationMatrix(rotation);
    head.quaternion.set(quaternion.x, -quaternion.y, -quaternion.z, quaternion.w);
  }
}

function updatePinch(hand) {
  if (!hand || hand.length <= 8) return;
  const thumb = hand[4];
  const index = hand[8];
  const pinchDistance = Math.hypot(thumb.x - index.x, thumb.y - index.y);
  if (pinchDistance >= 0.05) return;

  const value = Math.max(0, Math.min(100, Math.round((1 - index.y) * 100)));
  if (value !== lastSlice) {
    lastSlice = value;
    if (callbacks.onSliceChange) callbacks.onSliceChange(value);
  }
}

function renderLoop() {
  if (!isTracking) return;
  animationFrame = requestAnimationFrame(renderLoop);
  if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || video.currentTime === lastVideoTime) return;
  lastVideoTime = video.currentTime;

  try {
    const timestamp = performance.now();
    const faceResult = faceLandmarker.detectForVideo(video, timestamp);
    const handResult = handLandmarker.detectForVideo(video, timestamp);
    const face = faceResult.faceLandmarks?.[0];
    const matrix = faceResult.facialTransformationMatrixes?.[0]?.data;
    updateSkull(face, matrix);
    updatePinch(handResult.landmarks?.[0]);
    renderer.render(scene, camera);

    const faceFound = Boolean(face && followFace);
    if (faceFound !== lastFaceFound) {
      lastFaceFound = faceFound;
      setStatus(faceFound ? "FACE TRACKING ACTIVE" : "LOOKING FOR FACE");
    }
  } catch (error) {
    isTracking = false;
    stage.classList.remove("tracking-active");
    if (head) head.visible = false;
    setStatus(`TRACKING ERROR: ${error.message || error}`);
  }
}

async function loadLandmarkers() {
  setStatus("LOADING FACE/HAND MODELS");
  const files = await FilesetResolver.forVisionTasks(wasmUrl);
  faceLandmarker = await FaceLandmarker.createFromOptions(files, {
    baseOptions: {
      modelAssetPath: `${modelBaseUrl}face_landmarker/face_landmarker/float16/1/face_landmarker.task`,
    },
    runningMode: "VIDEO",
    numFaces: 1,
    outputFacialTransformationMatrixes: true,
    outputFaceBlendshapes: true,
  });
  try {
    handLandmarker = await HandLandmarker.createFromOptions(files, {
      baseOptions: {
        modelAssetPath: `${modelBaseUrl}hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task`,
      },
      runningMode: "VIDEO",
      numHands: 1,
    });
  } catch (error) {
    faceLandmarker.close();
    faceLandmarker = null;
    throw error;
  }
}

export async function startTracking(nextCallbacks = {}) {
  callbacks = nextCallbacks;
  if (!video.srcObject) throw new Error("Start the camera before starting tracking.");
  setStatus("LOADING BODY PARTS 3D ANATOMY");
  createRenderer();
  await Promise.all([loadAnatomy(), loadLandmarkers()]);
  for (const [groupName, group] of anatomyGroups) {
    group.visible = nextCallbacks.groupVisibility?.[groupName] ?? true;
  }
  if (callbacks.onStructuresLoaded) {
    const uniqueStructures = new Map();
    for (const mesh of structureByName.values()) {
      if (!uniqueStructures.has(mesh.userData.fmaId)) {
        uniqueStructures.set(mesh.userData.fmaId, {
          name: mesh.name,
          groupName: mesh.userData.groupName,
          fmaId: mesh.userData.fmaId,
        });
      }
    }
    callbacks.onStructuresLoaded([...uniqueStructures.values()]);
  }
  if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
    await new Promise((resolve) => video.addEventListener("loadeddata", resolve, { once: true }));
  }

  isTracking = true;
  lastVideoTime = -1;
  lastFaceFound = false;
  stage.classList.toggle("tracking-active", followFace);
  setStatus("LOOKING FOR FACE");
  renderLoop();
}

export async function stopTracking() {
  isTracking = false;
  cancelAnimationFrame(animationFrame);
  stage.classList.remove("tracking-active");
  if (head) head.visible = false;
  if (faceLandmarker) faceLandmarker.close();
  if (handLandmarker) handLandmarker.close();
  faceLandmarker = null;
  handLandmarker = null;
  lastFaceFound = false;
  selectMesh(null);
}

export function setFollow(value) {
  followFace = Boolean(value);
  stage.classList.toggle("tracking-active", isTracking && followFace);
  if (!followFace && head) head.visible = false;
}

export function setGroupVisible(groupName, value) {
  const group = anatomyGroups.get(groupName);
  if (!group) return;
  group.visible = Boolean(value);
  if (!group.visible && selectedMesh?.parent === group) selectMesh(null);
}

export function setStyle(style) {
  if (!["xray", "tissue", "gray"].includes(style)) return;
  const previousSelection = selectedMesh;
  restoreSelectedMesh();
  activeStyle = style;
  for (const [groupName, group] of anatomyGroups) {
    const material = getGroupMaterials(groupName)[style];
    for (const mesh of group.children) {
      mesh.userData.baseMaterial = material;
      mesh.material = material;
    }
  }
  selectedMesh = previousSelection;
  highlightSelectedMesh();
}

export function setOpacity(value) {
  const previousSelection = selectedMesh;
  restoreSelectedMesh();
  activeOpacity = Math.max(0, Math.min(1, Number(value)));
  for (const [groupName] of anatomyGroups) {
    const materials = getGroupMaterials(groupName);
    materials.xray.uniforms.opacity.value = activeOpacity;
    materials.tissue.opacity = activeOpacity;
    materials.gray.opacity = activeOpacity;
  }
  selectedMesh = previousSelection;
  highlightSelectedMesh();
}

export function selectStructure(name) {
  const mesh = structureByName.get(name);
  if (!mesh) return false;
  const group = anatomyGroups.get(mesh.userData.groupName);
  if (!group.visible) {
    group.visible = true;
    if (callbacks.onGroupVisible) callbacks.onGroupVisible(mesh.userData.groupName);
  }
  selectMesh(mesh);
  return true;
}

export function clearSelection() {
  selectMesh(null);
}
