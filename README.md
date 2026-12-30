# Head Anatomy Learning

An educational head-anatomy viewer and imaging practice workspace. This is
not a clinical tool.

## Run locally

From this folder, start a local web server:

```powershell
python -m http.server 4173
```

Open `http://localhost:4173`. The root page redirects to Explore. Internet
access is required for the Three.js and Niivue modules and the teaching MRI
volume.

## Available pages

- **Explore** (`viewer.html`): interactive BodyParts3D reference anatomy,
  anatomy-layer visibility, part search, isolation, opacity, rotation, zoom,
  clipping, an optional camera-based hand controller, and a structure quiz.
  Selected brain structures have concise, field-level citations to
  TeachMeAnatomy. Unsupported function, blood-supply, nerve-supply, connection,
  and condition details remain “Not yet verified.” Camera access requires an
  explicit user action; video is processed in the browser and is not uploaded
  by this page.
- **MRI / CT** (`mri.html`): one linked axial/coronal/sagittal/3D Niivue
  workspace, volume-derived window/level controls, and distance measurement.
  CT is not yet verified and no CT volume is included.
- **Cases** (`cases.html`): a three-question practice activity based on a
  published, CC BY 4.0 parasagittal meningioma haemorrhage case. It includes
  the original, attributed CT figure, cited case details, and a high-level
  case-specific summary of the reported operation. It is one case, not
  general clinical guidance.
- **Report** (`cases.html#report`): a printable summary of answers, score, and
  optional reflection notes. Answers and notes remain in the current page and
  are not uploaded or persisted.
- **Surgery** (`surgery.html`): an educational surgery simulation game with five
  fictional brain-disease cases (parasagittal meningioma, anterior communicating
  artery aneurysm, acute subdural hematoma, hydrocephalus, and brain abscess).
  Each case runs briefing → imaging quiz → locate the anatomy in the 3D head →
  step-by-step operation with an instrument tray and a simulated patient
  stability monitor → scored debrief with cited learning points. Lesions and
  instruments are synthetic overlays on the BodyParts3D anatomy; the steps are
  simplified game mechanics, not surgical technique. Scores stay in the page
  and are not uploaded or persisted.

## Credits, licensing, and limitations

- Head reference anatomy: BodyParts3D, © The Database Center for Life
  Science, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Curated brain facts link to their specific TeachMeAnatomy source on each
  field; source pages are linked rather than reproduced. The Surgery debrief
  links to the TeachMeAnatomy Meninges, Brain Ventricles, CNS Arterial Supply,
  and Cerebrum pages, and to the published meningioma case report.
- Case history, examination, imaging, operation summary, and the original CT
  figure are attributed to Reier et al. (2023), *Cureus* 15(10):e46863,
  [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The case report
  describes an individual patient and should not be generalized to all
  intracerebral haemorrhage.
- Teaching MRI: Chris Rorden T1 MRI, distributed via
  [Niivue demo images](https://github.com/niivue/niivue-demo-images), under
  [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/).
  **Non-commercial use only.**
- Optional hand tracking uses
  [MediaPipe Tasks Vision](https://github.com/google-ai-edge/mediapipe), whose
  code is under the [Apache License 2.0](https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE).
  The hosted Hand Landmarker model's license is **not yet verified**.
- The reference anatomy and MRI are separate datasets: they are not the same
  person and are not registered to one another.
- This is an educational visualization, not a diagnostic aid or medical
  device. Volume intensity values and distance measurements are for practice,
  not clinical use.
