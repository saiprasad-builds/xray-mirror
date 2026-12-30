const MRI_URL = "https://raw.githubusercontent.com/niivue/niivue-demo-images/main/chris_t1.nii.gz";
const NIIVUE_URL = "https://cdn.jsdelivr.net/npm/@niivue/niivue@0.57.0/dist/index.js";

let viewer = null;
let volume = null;
let loading = null;
let measurementEnabled = false;
let baseRange = null;

const $ = (id) => document.getElementById(id);

function setStatus(message, state = "loading") {
  $("status").textContent = message;
  $("status").dataset.state = state;
}

function setRange(input, value) {
  input.value = String(value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

function configureWindowLevel() {
  const minimum = volume.cal_min ?? volume.robust_min ?? volume.global_min;
  const maximum = volume.cal_max ?? volume.robust_max ?? volume.global_max;
  if (!Number.isFinite(minimum) || !Number.isFinite(maximum) || maximum <= minimum) {
    $("windowLevelStatus").textContent = "Window/level is unavailable for this volume.";
    $("windowWidth").disabled = true;
    $("windowLevel").disabled = true;
    return;
  }

  baseRange = { minimum, maximum, span: maximum - minimum };
  const width = $("windowWidth");
  const level = $("windowLevel");
  width.min = String(Math.max(baseRange.span / 100, 0.01));
  width.max = String(baseRange.span * 2);
  width.step = String(Math.max(baseRange.span / 500, 0.01));
  width.value = String(baseRange.span);
  level.min = String(minimum - baseRange.span / 2);
  level.max = String(maximum + baseRange.span / 2);
  level.step = String(Math.max(baseRange.span / 500, 0.01));
  level.value = String((minimum + maximum) / 2);
  width.disabled = false;
  level.disabled = false;
  $("resetWindowLevel").disabled = false;
  $("windowLevelStatus").textContent = "Intensity range comes from the loaded volume.";
}

export function updateWindowLevel() {
  if (!viewer || !volume || !baseRange) return;
  const width = Number($("windowWidth").value);
  const level = Number($("windowLevel").value);
  volume.cal_min = level - width / 2;
  volume.cal_max = level + width / 2;
  viewer.updateGLVolume();
  $("windowWidthValue").textContent = Math.round(width).toLocaleString();
  $("windowLevelValue").textContent = Math.round(level).toLocaleString();
}

export async function loadVolume() {
  if (viewer?.volumes?.length) return;
  if (loading) return loading;

  loading = (async () => {
    setStatus("Loading Niivue viewer");
    const { Niivue, MULTIPLANAR_TYPE, SHOW_RENDER } = await import(NIIVUE_URL);
    viewer = new Niivue({
      backColor: [0.055, 0.07, 0.085, 1],
      crosshairColor: [0.65, 0.82, 0.9, 1],
      crosshairWidth: 1,
      isOrientCube: false,
      isColorbar: false,
      isRuler: false,
      multiplanarEqualSize: false,
      multiplanarShowRender: SHOW_RENDER.ALWAYS,
    });

    await viewer.attachToCanvas($("mriCanvas"));
    setStatus("Loading public teaching MRI");
    await viewer.loadVolumes([{ url: MRI_URL, name: "chris_t1.nii.gz" }]);
    volume = viewer.volumes[0];
    if (!volume) throw new Error("Niivue loaded no MRI volume.");

    viewer.setSliceType(viewer.sliceTypeMultiplanar);
    viewer.setMultiplanarLayout(MULTIPLANAR_TYPE.GRID);
    viewer.setSliceMM(true);
    viewer.opts.multiplanarShowRender = SHOW_RENDER.ALWAYS;
    viewer.opts.crosshairWidth = 1;
    viewer.opts.isOrientCube = false;
    viewer.opts.isColorbar = false;
    viewer.opts.isRuler = false;
    viewer.opts.showMeasureUnits = true;
    viewer.opts.dragMode = viewer.dragModes.none;
    $("measurementButton").disabled = false;
    viewer.onDragRelease = ({ mmLength, tileIdx, axCorSag }) => {
      if (!measurementEnabled) return;
      if (tileIdx < 0 || axCorSag < 0 || axCorSag > 2 || !Number.isFinite(mmLength)) {
        $("measurementResult").textContent = "Start and end the measurement within one 2D slice.";
        return;
      }
      const decimals = mmLength >= 100 ? 0 : mmLength >= 10 ? 1 : 2;
      $("measurementResult").textContent = `Distance: ${mmLength.toFixed(decimals)} mm`;
    };
    viewer.updateGLVolume();

    configureWindowLevel();
    updateWindowLevel();
    setStatus("Teaching MRI loaded", "ready");
  })();

  try {
    await loading;
  } catch (error) {
    viewer = null;
    volume = null;
    loading = null;
    setStatus("Unable to load the teaching MRI", "error");
    $("loadError").textContent = error instanceof Error ? error.message : String(error);
    $("loadError").hidden = false;
    throw error;
  }
}

export function setMeasurement(enabled) {
  measurementEnabled = Boolean(enabled);
  if (!viewer) return;
  viewer.opts.dragMode = measurementEnabled ? viewer.dragModes.measurement : viewer.dragModes.none;
  $("measurementButton").setAttribute("aria-pressed", String(measurementEnabled));
  $("measurementHelp").textContent = measurementEnabled
    ? "Right-drag within one image slice to measure distance. Click the tool again to turn it off."
    : "Turn on the tool, then right-drag within one image slice.";
  $("measurementResult").textContent = measurementEnabled ? "No measurement yet." : "Measurement tool is off.";
}

export function resetWindowLevel() {
  if (!baseRange) return;
  setRange($("windowWidth"), baseRange.span);
  setRange($("windowLevel"), (baseRange.minimum + baseRange.maximum) / 2);
}
