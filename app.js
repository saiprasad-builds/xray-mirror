const stage = document.querySelector("#visualStage");
const anchor = document.querySelector("#anatomyAnchor");
const cameraFeed = document.querySelector("#cameraFeed");
const cameraButton = document.querySelector("#cameraButton");
const cameraButtonLabel = document.querySelector("#cameraButtonLabel");
const trackingLabel = document.querySelector("#trackingLabel");
const toast = document.querySelector("#toast");
const sliceSlider = document.querySelector("#sliceSlider");
const opacitySlider = document.querySelector("#opacitySlider");
const cutPlane = document.querySelector("#cutPlane");
const volumePlane = document.querySelector("#volumePlane");
const sliceValue = document.querySelector("#sliceValue");
const opacityValue = document.querySelector("#opacityValue");
const structureSearch = document.querySelector("#structureSearch");
const structureOptions = document.querySelector("#structureOptions");
const structureInfo = document.querySelector("#structureInfo");
const detailName = document.querySelector("#detailName");
const detailFma = document.querySelector("#detailFma");
const detailIntro = document.querySelector(".details-intro");
const quizPrompt = document.querySelector("#quizPrompt");
const quizNextButton = document.querySelector("#quizNextButton");
const quizFeedback = document.querySelector("#quizFeedback");
let cameraStream = null;
let toastTimer = 0;
let dragState = null;
let trackingRuntime = null;
let trackingRuntimePromise = null;
let volumeRuntime = null;
let volumeRuntimePromise = null;
let activeStyle = "xray";
let quizStructures = [];
let quizTarget = null;
let quizAnswered = false;
let quizScore = 0;

function getTrackingRuntime() {
  if (!trackingRuntimePromise) {
    trackingRuntimePromise = import("./ar-runtime.js")
      .then((runtime) => {
        trackingRuntime = runtime;
        return runtime;
      })
      .catch((error) => {
        trackingRuntimePromise = null;
        throw error;
      });
  }
  return trackingRuntimePromise;
}

function getVolumeRuntime() {
  if (!volumeRuntimePromise) {
    volumeRuntimePromise = import("./volume-runtime.js")
      .then((runtime) => {
        volumeRuntime = runtime;
        return runtime;
      })
      .catch((error) => {
        volumeRuntimePromise = null;
        throw error;
      });
  }
  return volumeRuntimePromise;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("show"), 3400);
}

function clearStructureDetails() {
  detailName.textContent = "No selection";
  detailFma.textContent = "Not yet verified";
  detailIntro.textContent = "Select a structure in the model to view its available identifiers and references.";
}

function updateDataCard() {
  if (stage.classList.contains("volume-mode")) {
    document.querySelector("#dataTitle").textContent = "Demo MRI volume";
    document.querySelector("#dataSource").textContent = "Chris Rorden · CC BY-NC 4.0";
  } else if (cameraStream && document.querySelector("#followToggle").checked) {
    document.querySelector("#dataTitle").textContent = "BodyParts3D head anatomy";
    document.querySelector("#dataSource").textContent = "540 structures · tracked locally";
  } else {
    document.querySelector("#dataTitle").textContent = "Illustrative fallback";
    document.querySelector("#dataSource").textContent = "SVG shown until camera tracking starts";
  }
}

function setRangeFill(input) {
  const percent = ((Number(input.value) - Number(input.min)) / (Number(input.max) - Number(input.min))) * 100;
  input.style.setProperty("--range-value", `${percent}%`);
}

function updateSlice() {
  const value = Number(sliceSlider.value);
  sliceValue.textContent = `${value}%`;
  cutPlane.setAttribute("d", `M52 ${72 + value * 1.84}h196`);
  volumePlane.style.top = `${15 + value * 0.7}%`;
  setRangeFill(sliceSlider);
  if (volumeRuntime) volumeRuntime.setCutPercent(value);
}

function updateOpacity() {
  const value = Number(opacitySlider.value);
  opacityValue.textContent = `${value}%`;
  stage.style.setProperty("--anatomy-opacity", value / 100);
  setRangeFill(opacitySlider);
  if (trackingRuntime) trackingRuntime.setOpacity(value / 100);
}

document.querySelectorAll(".style-option").forEach((button) => {
  button.addEventListener("click", () => {
    activeStyle = button.dataset.style;
    document.querySelectorAll(".style-option").forEach((option) => {
      const active = option === button;
      option.classList.toggle("active", active);
      option.setAttribute("aria-pressed", String(active));
    });
    stage.classList.remove("tissue-mode", "gray-mode");
    if (button.dataset.style === "tissue") stage.classList.add("tissue-mode");
    if (button.dataset.style === "gray") stage.classList.add("gray-mode");
    if (trackingRuntime) trackingRuntime.setStyle(activeStyle);
    if (volumeRuntime) volumeRuntime.setStyle(activeStyle);
  });
});

function selectView(view) {
  const isVolume = view === "volume";
  stage.classList.toggle("volume-mode", isVolume);
  document.querySelector("#overlayTab").classList.toggle("selected", !isVolume);
  document.querySelector("#overlayTab").setAttribute("aria-selected", String(!isVolume));
  document.querySelector("#volumeTab").classList.toggle("selected", isVolume);
  document.querySelector("#volumeTab").setAttribute("aria-selected", String(isVolume));
  document.querySelector("#viewLabel").textContent = isVolume ? "DETACHED 3D VOLUME" : "CRANIAL OVERLAY";
  document.querySelector("#footerView").textContent = isVolume ? "ISOMETRIC" : "ANTERIOR";
  updateDataCard();
  if (isVolume) {
    document.querySelector("#trackingLabel").textContent = "LOADING DEMO MRI";
    getVolumeRuntime()
      .then((runtime) => runtime.loadVolume())
      .then(() => {
        volumeRuntime.setCutPercent(Number(sliceSlider.value));
        volumeRuntime.setStyle(activeStyle);
      })
      .catch((error) => {
        document.querySelector("#trackingLabel").textContent = "MRI LOAD FAILED";
        showToast(`Could not load demo MRI: ${error.message || error}`);
      });
  }
}
document.querySelector("#overlayTab").addEventListener("click", () => selectView("overlay"));
document.querySelector("#volumeTab").addEventListener("click", () => selectView("volume"));

sliceSlider.addEventListener("input", updateSlice);
opacitySlider.addEventListener("input", updateOpacity);
const anatomyGroupInputs = [...document.querySelectorAll("[data-anatomy-group]")];
function getGroupVisibility() {
  return Object.fromEntries(anatomyGroupInputs.map((input) => [input.dataset.anatomyGroup, input.checked]));
}
anatomyGroupInputs.forEach((input) => {
  input.addEventListener("change", () => {
    if (input.dataset.anatomyGroup === "Skull and bones") {
      stage.classList.toggle("hide-skull", !input.checked);
    }
    if (input.dataset.anatomyGroup === "Brain") {
      stage.classList.toggle("hide-brain", !input.checked);
    }
    if (trackingRuntime) {
      trackingRuntime.setGroupVisible(input.dataset.anatomyGroup, input.checked);
    }
  });
});
structureSearch.addEventListener("change", () => {
  if (!trackingRuntime) return;
  if (!trackingRuntime.selectStructure(structureSearch.value)) {
    structureInfo.textContent = "No exact match. Choose a structure from the suggestions.";
  }
});
function nextQuizQuestion() {
  if (!trackingRuntime || quizStructures.length === 0) return;
  trackingRuntime.clearSelection();
  const choices = quizStructures.filter((structure) => structure.fmaId !== quizTarget?.fmaId);
  const pool = choices.length > 0 ? choices : quizStructures;
  quizTarget = pool[Math.floor(Math.random() * pool.length)];
  quizAnswered = false;
  quizPrompt.textContent = `Find "${quizTarget.name}" in the head model, then click it.`;
  quizFeedback.textContent = `Score: ${quizScore}`;
  quizNextButton.textContent = "Next target";
  const groupInput = anatomyGroupInputs.find((input) => input.dataset.anatomyGroup === quizTarget.groupName);
  if (groupInput && !groupInput.checked) {
    groupInput.checked = true;
    if (quizTarget.groupName === "Skull and bones") stage.classList.remove("hide-skull");
    if (quizTarget.groupName === "Brain") stage.classList.remove("hide-brain");
    trackingRuntime.setGroupVisible(quizTarget.groupName, true);
  }
}
quizNextButton.addEventListener("click", nextQuizQuestion);
document.querySelector("#frameToggle").addEventListener("change", (event) => stage.classList.toggle("hide-frame", !event.target.checked));
document.querySelector("#followToggle").addEventListener("change", (event) => {
  if (trackingRuntime) trackingRuntime.setFollow(event.target.checked);
  updateDataCard();
});

async function toggleCamera() {
  if (cameraStream) {
    structureSearch.disabled = true;
    quizNextButton.disabled = true;
    clearStructureDetails();
    quizTarget = null;
    quizAnswered = false;
    quizScore = 0;
    if (trackingRuntime) await trackingRuntime.stopTracking();
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
    cameraFeed.srcObject = null;
    cameraFeed.classList.remove("visible");
    cameraButton.classList.remove("is-active");
    cameraButtonLabel.textContent = "Enable camera";
    quizPrompt.textContent = "Start camera tracking to load the anatomy quiz.";
    quizFeedback.textContent = "";
    updateDataCard();
    trackingLabel.textContent = volumeRuntime ? "MRI READY" : "DEMO ALIGNMENT";
    showToast("Camera stopped. Camera frames were processed locally.");
    return;
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showToast("Camera access requires HTTPS or localhost in a supported browser.");
    return;
  }

  cameraButton.disabled = true;
  cameraButtonLabel.textContent = "Requesting…";
  let stream = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
    });
    cameraStream = stream;
    cameraFeed.srcObject = stream;
    await cameraFeed.play();
    cameraFeed.classList.add("visible");
    cameraButton.classList.add("is-active");
    cameraButtonLabel.textContent = "Loading tracking…";
    trackingLabel.textContent = "LOADING TRACKERS";
    const runtime = await getTrackingRuntime();
    await runtime.startTracking({
      groupVisibility: getGroupVisibility(),
      onStructuresLoaded: (structures) => {
        const options = document.createDocumentFragment();
        [...new Set(structures.map((structure) => structure.name))].forEach((name) => {
          const option = document.createElement("option");
          option.value = name;
          options.append(option);
        });
        structureOptions.replaceChildren(options);
        quizStructures = structures;
        structureSearch.disabled = false;
        structureInfo.textContent = "Click the model or search by name to select.";
        quizNextButton.disabled = false;
        quizPrompt.textContent = "Start an anatomy-only identification quiz.";
      },
      onSelection: (selection) => {
        if (!selection) {
          structureSearch.value = "";
          clearStructureDetails();
          structureInfo.textContent = structureSearch.disabled
            ? "Start camera tracking to load and select 3D structures."
            : "Click the model or search by name to select.";
          return;
        }
        structureSearch.value = selection.name;
        detailName.textContent = selection.name;
        detailFma.textContent = selection.fmaId;
        detailIntro.textContent = selection.groupName;
        structureInfo.textContent = `${selection.groupName}\nFMA ID: ${selection.fmaId}`;
        if (quizTarget && !quizAnswered) {
          if (selection.fmaId === quizTarget.fmaId) {
            quizAnswered = true;
            quizScore += 1;
            quizFeedback.textContent = `Correct. Score: ${quizScore}`;
          } else {
            quizFeedback.textContent = "Not that structure. Keep looking.";
          }
        }
      },
      onGroupVisible: (groupName) => {
        const input = anatomyGroupInputs.find((groupInput) => groupInput.dataset.anatomyGroup === groupName);
        if (!input) return;
        input.checked = true;
        if (groupName === "Skull and bones") stage.classList.remove("hide-skull");
        if (groupName === "Brain") stage.classList.remove("hide-brain");
      },
      onStatus: (status) => { trackingLabel.textContent = status.toUpperCase(); },
      onSliceChange: (value) => {
        sliceSlider.value = String(value);
        updateSlice();
      },
    });
    trackingRuntime.setStyle(activeStyle);
    trackingRuntime.setFollow(document.querySelector("#followToggle").checked);
    trackingRuntime.setOpacity(Number(opacitySlider.value) / 100);
    cameraButtonLabel.textContent = "Stop camera";
    updateDataCard();
    showToast("Face-aligned anatomy and pinch slicing are active. Video stays in this browser.");
  } catch (error) {
    structureSearch.disabled = true;
    quizNextButton.disabled = true;
    clearStructureDetails();
    quizTarget = null;
    quizAnswered = false;
    quizScore = 0;
    if (trackingRuntime) await trackingRuntime.stopTracking();
    if (stream) stream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
    cameraFeed.srcObject = null;
    cameraFeed.classList.remove("visible");
    cameraButton.classList.remove("is-active");
    trackingLabel.textContent = volumeRuntime ? "MRI READY" : "DEMO ALIGNMENT";
    cameraButtonLabel.textContent = "Enable camera";
    updateDataCard();
    const messages = {
      NotAllowedError: "Camera permission was denied. Allow access in the browser and try again.",
      NotFoundError: "No camera was found on this device.",
      NotReadableError: "The camera is busy or unavailable. Close other apps using it and retry.",
      OverconstrainedError: "The requested camera is unavailable.",
    };
    showToast(messages[error.name] || `Could not start tracking: ${error.message || error.name}.`);
  } finally {
    cameraButton.disabled = false;
  }
}
cameraButton.addEventListener("click", toggleCamera);

function moveAnchor(event) {
  if (!dragState) return;
  const bounds = stage.getBoundingClientRect();
  const x = Math.max(12, Math.min(bounds.width - 12, event.clientX - dragState.offsetX - bounds.left));
  const y = Math.max(45, Math.min(bounds.height - 38, event.clientY - dragState.offsetY - bounds.top));
  anchor.style.left = `${(x / bounds.width) * 100}%`;
  anchor.style.top = `${(y / bounds.height) * 100}%`;
}
anchor.addEventListener("pointerdown", (event) => {
  const bounds = anchor.getBoundingClientRect();
  dragState = { offsetX: event.clientX - (bounds.left + bounds.width / 2), offsetY: event.clientY - (bounds.top + bounds.height / 2) };
  anchor.setPointerCapture(event.pointerId);
});
anchor.addEventListener("pointermove", moveAnchor);
anchor.addEventListener("pointerup", () => { dragState = null; });
anchor.addEventListener("pointercancel", () => { dragState = null; });

function resetView() {
  selectView("overlay");
  document.querySelector('.style-option[data-style="xray"]').click();
  anatomyGroupInputs.forEach((input) => {
    input.checked = input.dataset.anatomyGroup !== "Muscles";
    if (trackingRuntime) {
      trackingRuntime.setGroupVisible(input.dataset.anatomyGroup, input.checked);
    }
  });
  if (trackingRuntime) trackingRuntime.clearSelection();
  quizTarget = null;
  quizAnswered = false;
  quizScore = 0;
  quizPrompt.textContent = structureSearch.disabled
    ? "Start camera tracking to load the anatomy quiz."
    : "Start an anatomy-only identification quiz.";
  quizFeedback.textContent = "";
  quizNextButton.textContent = "Start anatomy quiz";
  document.querySelector("#frameToggle").checked = true;
  document.querySelector("#followToggle").checked = true;
  stage.classList.remove("hide-skull", "hide-brain", "hide-frame");
  if (trackingRuntime) {
    trackingRuntime.setFollow(true);
  }
  sliceSlider.value = "50";
  opacitySlider.value = "72";
  anchor.style.left = "50%";
  anchor.style.top = "46%";
  updateSlice();
  updateOpacity();
  updateDataCard();
  showToast("View reset to the default anatomy overlay.");
}
document.querySelector("#resetButton").addEventListener("click", resetView);
document.querySelector("#centerButton").addEventListener("click", () => {
  anchor.style.left = "50%";
  anchor.style.top = "46%";
  showToast("Anatomy centered in the view.");
});

const aboutDialog = document.querySelector("#aboutDialog");
document.querySelector("#aboutButton").addEventListener("click", () => aboutDialog.showModal());
document.querySelector("#closeDialog").addEventListener("click", () => aboutDialog.close());
document.querySelector("#dialogDone").addEventListener("click", () => aboutDialog.close());
aboutDialog.addEventListener("click", (event) => {
  if (event.target === aboutDialog) aboutDialog.close();
});
window.addEventListener("pagehide", () => {
  if (cameraStream) cameraStream.getTracks().forEach((track) => track.stop());
  if (trackingRuntime) trackingRuntime.stopTracking();
});

updateSlice();
updateOpacity();
