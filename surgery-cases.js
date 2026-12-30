const meningesSource = {
  label: "TeachMeAnatomy — The Meninges",
  url: "https://teachmeanatomy.info/neuroanatomy/structures/meninges/",
};
const ventriclesSource = {
  label: "TeachMeAnatomy — Brain Ventricles",
  url: "https://teachmeanatomy.info/neuroanatomy/vessels/ventricles/",
};
const arterialSource = {
  label: "TeachMeAnatomy — CNS Arterial Supply",
  url: "https://teachmeanatomy.info/neuroanatomy/vessels/arterial-supply/",
};
const cerebrumSource = {
  label: "TeachMeAnatomy — The Cerebrum",
  url: "https://teachmeanatomy.info/neuroanatomy/structures/cerebrum/",
};
const publishedCaseSource = {
  label: "Reier et al. 2023, Cureus (CC BY 4.0)",
  url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10637778/",
};

export const tools = {
  scalpel: { name: "Scalpel", hint: "Makes the skin incision." },
  drill: { name: "Surgical drill", hint: "Opens the skull: burr hole or craniotomy." },
  scissors: { name: "Dural scissors", hint: "Opens the dura mater covering the brain." },
  suction: { name: "Suction", hint: "Removes blood, pus, or fluid from the field." },
  bipolar: { name: "Bipolar forceps", hint: "Coagulates a bleeding vessel." },
  dissector: { name: "Dissector", hint: "Separates a lesion from surrounding tissue." },
  clip: { name: "Clip applier", hint: "Places a clip across the neck of an aneurysm." },
  catheter: { name: "Shunt catheter", hint: "A thin tube that drains fluid away." },
  microscope: { name: "Microscope", hint: "Magnifies the operative field." },
  suture: { name: "Suture", hint: "Closes the incision." },
};

export const toolIcons = {
  scalpel: '<path d="M4 20l9-9 6-7 2 2-7 6-9 9z"/><path d="M4 20h4"/>',
  drill: '<rect x="3" y="8" width="10" height="7" rx="2"/><path d="M13 10h7M13 13h7M20 10v3"/><path d="M6 15v4"/>',
  scissors: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 16M8 15.5L20 8"/>',
  suction: '<path d="M5 3v7l11 11"/><path d="M3 3h4"/><circle cx="18" cy="19" r="2"/>',
  bipolar: '<path d="M8 3c0 8 2 14 4 18M16 3c0 8-2 14-4 18"/><path d="M8 3h8"/>',
  dissector: '<path d="M5 19L17 7"/><path d="M17 7c2-2 4 0 2 2"/>',
  clip: '<path d="M7 4v12a3 3 0 006 0V4"/><path d="M6 4h3M13 4h3"/>',
  catheter: '<path d="M4 6c6 0 6 12 12 12"/><circle cx="4" cy="6" r="1.6"/><path d="M16 18h4"/>',
  microscope: '<path d="M9 3l5 5-4 4-5-5z"/><path d="M12 10l3 3"/><path d="M6 21h12"/><path d="M9 21a6 6 0 016-8"/>',
  suture: '<path d="M19 5a7 7 0 01-9 9"/><path d="M10 14l-6 6"/><path d="M19 5l1.5-1.5"/>',
};

export const cases = [
  {
    id: "meningioma",
    name: "Parasagittal meningioma",
    tag: "Tumor resection",
    difficulty: 2,
    bone: "Right parietal bone",
    lesionKind: "tumor",
    deep: false,
    brief: {
      patient: "Fictional teaching vignette · 52-year-old man",
      history: "Three days of intermittent occipital headache, worse during exercise. No seizures, no weakness, no visual change.",
      exam: "GCS 15. Mild drift of the left arm. Cranial nerves intact, strength 5/5.",
    },
    quiz: {
      question: "Non-contrast CT shows a hyperdense, well-circumscribed mass beside the midline in the right parietal region, with surrounding oedema. What is the most likely diagnosis?",
      options: [
        { label: "Parasagittal meningioma", correct: true, why: "A well-circumscribed, hyperdense mass attached to the dura beside the midline is the classic picture of a meningioma. The published case in the Cases page showed exactly this pattern." },
        { label: "Brain abscess", correct: false, why: "An abscess usually appears as a ring-enhancing lesion with fever and a source of infection, not a solid hyperdense dural-based mass." },
        { label: "Ischaemic stroke", correct: false, why: "Early ischaemic stroke is usually hypodense (dark) and follows a vascular territory, not a rounded hyperdense mass." },
      ],
    },
    locate: {
      prompt: "Planning view: the skull is ghosted. Click the gyrus where the tumor sits — the right superior parietal lobule.",
      target: "Right superior parietal lobule",
      ghost: ["skull"],
    },
    steps: [
      { tool: "scalpel", action: "hold", target: "bone", title: "Scalp incision", text: "Hold on the right parietal bone to incise the scalp over the lesion.", effect: "incision", explain: "The scalp is opened over the planned craniotomy site." },
      { tool: "drill", action: "hold", target: "bone", title: "Craniotomy", text: "Hold the drill on the bone to turn a bone flap and expose the dura.", effect: "flap", explain: "A bone flap is removed so the surgeon can reach the dura and brain." },
      { tool: "scissors", action: "tap", target: "dura", title: "Open the dura", text: "Click the dural cap to open the dura mater and expose the cortex.", effect: "dura", explain: "The dura is the tough outer meningeal layer; it must be opened to reach the brain." },
      { tool: "dissector", action: "hold", target: "lesion", title: "Resect the tumor", text: "Hold on the glowing tumor to separate it from the cortex and remove it.", effect: "resect", explain: "Meningiomas are usually well circumscribed, so they can be separated from the brain surface." },
      { tool: "bipolar", action: "tap", target: "lesion", title: "Hemostasis", text: "Click the tumor bed to coagulate the bleeding attachment point.", effect: "coag", explain: "Bipolar forceps coagulate small bleeding vessels at the resection site." },
      { tool: "suture", action: "hold", target: "bone", title: "Close", text: "Hold on the bone to replace the flap and suture the scalp.", effect: "close", explain: "The bone flap is replaced and the scalp is closed in layers." },
    ],
    learning: [
      { text: "The meninges are three layers: dura mater, arachnoid mater, and pia mater. Meningiomas arise from the meninges and are often attached to the dura.", source: meningesSource },
      { text: "The superior parietal lobule is part of the parietal lobe of the cerebrum. A parasagittal lesion sits beside the midline, near the superior sagittal sinus.", source: cerebrumSource },
      { text: "A real published case of parasagittal meningioma with haemorrhage is summarized in the Cases page of this app, with the original CT figure and authors' management.", source: publishedCaseSource },
    ],
    outcome: "In this simulation the tumor was removed and the patient recovered. Real meningioma surgery is planned with imaging and monitoring, and carries risks this game does not model.",
  },
  {
    id: "aneurysm",
    name: "Anterior communicating artery aneurysm",
    tag: "Aneurysm clipping",
    difficulty: 3,
    bone: "Frontal bone",
    lesionKind: "aneurysm",
    deep: true,
    brief: {
      patient: "Fictional teaching vignette · 45-year-old woman",
      history: "Sudden, severe 'worst ever' headache while lifting weights, with neck stiffness and vomiting.",
      exam: "GCS 14. Photophobia. No limb weakness. Neck stiff on flexion.",
    },
    quiz: {
      question: "CT shows blood in the subarachnoid space around the base of the brain. What is the most likely cause?",
      options: [
        { label: "Ruptured intracranial aneurysm", correct: true, why: "A sudden thunderclap headache with subarachnoid blood is the classic presentation of a ruptured aneurysm, most often around the circle of Willis." },
        { label: "Migraine", correct: false, why: "Migraine does not cause subarachnoid blood on CT." },
        { label: "Tension headache", correct: false, why: "Tension headache is gradual and bilateral, and CT is normal." },
      ],
    },
    locate: {
      prompt: "Planning view: the skull and brain are ghosted. Click the tiny artery that connects the two anterior cerebral arteries — the anterior communicating artery.",
      target: "Anterior communicating artery",
      ghost: ["skull", "brain"],
      showGroups: ["Arteries"],
    },
    steps: [
      { tool: "scalpel", action: "hold", target: "bone", title: "Scalp incision", text: "Hold on the frontal bone to make the incision for a frontal craniotomy.", effect: "incision", explain: "A frontal or pterional approach gives access to the circle of Willis." },
      { tool: "drill", action: "hold", target: "bone", title: "Craniotomy", text: "Hold the drill on the frontal bone to turn the bone flap.", effect: "flap", explain: "The bone flap exposes the dura over the frontal lobe." },
      { tool: "scissors", action: "tap", target: "dura", title: "Open the dura", text: "Click the dural cap to open the dura.", effect: "dura", explain: "Opening the dura exposes the brain and the vessels at its base." },
      { tool: "microscope", action: "tap", target: "lesion", title: "Microscope view", text: "Click the aneurysm to bring the microscope in and magnify the field.", effect: "microscope", explain: "Aneurysm surgery is done under magnification because the vessels are small." },
      { tool: "clip", action: "hold", target: "lesion", title: "Clip the neck", text: "Hold the clip applier on the aneurysm to place a clip across its neck.", effect: "clip", explain: "A titanium clip across the neck excludes the aneurysm from the circulation while the parent artery stays open." },
      { tool: "suction", action: "tap", target: "lesion", title: "Clear and inspect", text: "Click the field to suction blood and confirm the clip position.", effect: "clear", explain: "The field is cleared and the clip is inspected before closure." },
      { tool: "suture", action: "hold", target: "bone", title: "Close", text: "Hold on the bone to replace the flap and close.", effect: "close", explain: "The bone flap is replaced and the wound closed." },
    ],
    learning: [
      { text: "An aneurysm is a dilation of an artery greater than 50% of its normal diameter. They most often occur in the vessels contributing to the circle of Willis.", source: arterialSource },
      { text: "The anterior communicating artery connects the two anterior cerebral arteries — a common site for aneurysms.", source: arterialSource },
      { text: "In this simulation a clip is placed across the neck. Real aneurysm treatment may also use endovascular coiling, chosen by a specialist team.", source: null },
    ],
    outcome: "In this simulation the aneurysm was clipped and the patient stabilized. Real subarachnoid haemorrhage is a life-threatening emergency managed by specialist teams.",
  },
  {
    id: "hematoma",
    name: "Acute subdural hematoma",
    tag: "Clot evacuation",
    difficulty: 1,
    bone: "Right parietal bone",
    lesionKind: "clot",
    deep: false,
    brief: {
      patient: "Fictional teaching vignette · 78-year-old man",
      history: "Fell at home two days ago. Since then: worsening headache, drowsiness, and new left-sided weakness.",
      exam: "GCS 13. Left arm drift. Pupils equal and reactive.",
    },
    quiz: {
      question: "CT shows a crescent-shaped collection over the right hemisphere that crosses suture lines. What is it?",
      options: [
        { label: "Acute subdural hematoma", correct: true, why: "A crescent-shaped collection that crosses suture lines is typical of a subdural hematoma, usually from torn bridging veins after a fall." },
        { label: "Extradural hematoma", correct: false, why: "An extradural hematoma is lens-shaped (biconvex) and limited by suture lines, usually from the middle meningeal artery." },
        { label: "Brain tumor", correct: false, why: "A tumor is a mass within or attached to the brain, not a crescent-shaped blood collection over the surface." },
      ],
    },
    locate: {
      prompt: "The clot lies just deep to one skull bone. Click the bone you would open to reach it — the right parietal bone.",
      target: "Right parietal bone",
      ghost: [],
    },
    steps: [
      { tool: "scalpel", action: "hold", target: "bone", title: "Scalp incision", text: "Hold on the right parietal bone to incise the scalp.", effect: "incision", explain: "The scalp is opened over the clot." },
      { tool: "drill", action: "hold", target: "bone", title: "Craniotomy", text: "Hold the drill to turn a bone flap over the clot.", effect: "flap", explain: "A craniotomy gives wide access to evacuate an acute clot." },
      { tool: "scissors", action: "tap", target: "dura", title: "Open the dura", text: "Click the dural cap to open the dura and reveal the clot.", effect: "dura", explain: "The clot sits between the dura and the arachnoid, so opening the dura exposes it." },
      { tool: "suction", action: "hold", target: "lesion", title: "Evacuate the clot", text: "Hold suction on the clot to remove it and relieve the pressure.", effect: "evacuate", explain: "Removing the clot relieves compression of the brain." },
      { tool: "bipolar", action: "tap", target: "lesion", title: "Stop the bleeding", text: "Click the bleeding point to coagulate it.", effect: "coag", explain: "The bleeding source, often a bridging vein, is coagulated." },
      { tool: "suture", action: "hold", target: "bone", title: "Close", text: "Hold on the bone to replace the flap and close.", effect: "close", explain: "The bone flap is replaced and the wound closed." },
    ],
    learning: [
      { text: "A subdural hematoma is venous blood collecting between the dura mater and the arachnoid mater, usually from damaged cerebral veins after trauma.", source: meningesSource },
      { text: "An extradural hematoma is different: arterial blood between the skull and the periosteal dura, usually from the middle meningeal artery.", source: meningesSource },
      { text: "The clot compresses the underlying cerebrum, which explains the headache, drowsiness, and weakness in this vignette.", source: cerebrumSource },
    ],
    outcome: "In this simulation the clot was evacuated and the patient improved. Real acute subdural hematoma is a neurosurgical emergency with significant risk.",
  },
  {
    id: "hydrocephalus",
    name: "Hydrocephalus",
    tag: "Shunt placement",
    difficulty: 2,
    bone: "Right parietal bone",
    lesionKind: "hydro",
    deep: true,
    brief: {
      patient: "Fictional teaching vignette · 68-year-old woman",
      history: "Months of worsening headache, unsteady gait, and slowing of memory and thinking.",
      exam: "GCS 15. Broad-based, shuffling gait. Mild memory impairment.",
    },
    quiz: {
      question: "CT shows enlarged lateral ventricles out of proportion to the brain atrophy. What is the problem?",
      options: [
        { label: "Hydrocephalus", correct: true, why: "Hydrocephalus is an abnormal collection of cerebrospinal fluid within the ventricles, which enlarges them." },
        { label: "Normal brain atrophy", correct: false, why: "Atrophy enlarges ventricles only in proportion to lost brain tissue, and does not cause this progressive triad." },
        { label: "Subdural hematoma", correct: false, why: "A subdural hematoma is a crescent-shaped blood collection over the hemisphere, not enlarged ventricles." },
      ],
    },
    locate: {
      prompt: "Planning view: the skull and brain are ghosted and the ventricles are shown. Click the enlarged right lateral ventricle.",
      target: "Right lateral ventricle",
      ghost: ["skull", "brain"],
      showGroups: ["Ventricles"],
    },
    steps: [
      { tool: "drill", action: "hold", target: "bone", title: "Burr hole", text: "Hold the drill on the right parietal bone to make a small burr hole.", effect: "burr", explain: "A shunt usually needs only a small burr hole, not a full bone flap." },
      { tool: "scissors", action: "tap", target: "dura", title: "Open the dura", text: "Click the dural cap to open the dura beneath the burr hole.", effect: "dura", explain: "The dura is opened so the catheter can pass into the brain." },
      { tool: "catheter", action: "hold", target: "ventricle", title: "Place the ventricular catheter", text: "Hold on the glowing ventricle to guide the catheter tip into it.", effect: "shunt", explain: "The proximal catheter sits in the ventricle so CSF can drain." },
      { tool: "catheter", action: "tap", target: "bone", title: "Connect the valve", text: "Click the burr-hole site to connect the valve and distal catheter.", effect: "valve", explain: "A one-way valve controls flow; the distal catheter drains CSF to another body cavity, usually the peritoneum." },
      { tool: "suture", action: "hold", target: "bone", title: "Close", text: "Hold on the bone to close the incision.", effect: "close", explain: "The small incision is closed and the shunt system is checked." },
    ],
    learning: [
      { text: "Hydrocephalus is an abnormal collection of cerebrospinal fluid within the ventricles of the brain. CSF is produced by the choroid plexus and normally reabsorbed into the venous system.", source: ventriclesSource },
      { text: "The lateral ventricles are the largest cavities; they connect to the third ventricle, then the fourth, through the cerebral aqueduct.", source: ventriclesSource },
      { text: "In this simulation a shunt drains excess CSF. Real shunt surgery has risks such as infection and blockage, and some patients are treated with endoscopic third ventriculostomy instead.", source: null },
    ],
    outcome: "In this simulation the shunt drained the excess fluid and the ventricles returned toward normal size. Real hydrocephalus management is individualized by a specialist team.",
  },
  {
    id: "abscess",
    name: "Brain abscess",
    tag: "Abscess drainage",
    difficulty: 2,
    bone: "Frontal bone",
    lesionKind: "abscess",
    deep: true,
    brief: {
      patient: "Fictional teaching vignette · 34-year-old man",
      history: "Two weeks of worsening headache and fever, after a dental infection. New confusion and mild right arm weakness.",
      exam: "Temperature 38.6 °C. GCS 14. Mild right arm drift.",
    },
    quiz: {
      question: "MRI shows a ring-enhancing lesion in the left frontal lobe with surrounding oedema. With fever and a recent dental infection, what is most likely?",
      options: [
        { label: "Brain abscess", correct: true, why: "A ring-enhancing lesion with fever and a nearby source of infection is the classic picture of a brain abscess." },
        { label: "Meningioma", correct: false, why: "A meningioma is a solid, dural-based enhancing mass, not a ring-enhancing lesion with fever." },
        { label: "Simple cyst", correct: false, why: "A simple cyst follows CSF signal, does not enhance as a ring, and does not cause fever." },
      ],
    },
    locate: {
      prompt: "Planning view: the skull is ghosted. Click the gyrus that contains the abscess — the left middle frontal gyrus.",
      target: "Left middle frontal gyrus",
      ghost: ["skull"],
    },
    steps: [
      { tool: "scalpel", action: "hold", target: "bone", title: "Scalp incision", text: "Hold on the frontal bone to incise the scalp over the lesion.", effect: "incision", explain: "The scalp is opened over the planned approach." },
      { tool: "drill", action: "hold", target: "bone", title: "Burr hole / craniotomy", text: "Hold the drill on the frontal bone to open the skull.", effect: "flap", explain: "The skull is opened to reach the abscess." },
      { tool: "scissors", action: "tap", target: "dura", title: "Open the dura", text: "Click the dural cap to open the dura.", effect: "dura", explain: "The dura is opened to expose the cortex over the abscess." },
      { tool: "suction", action: "hold", target: "lesion", title: "Aspirate the pus", text: "Hold suction on the abscess to aspirate its contents.", effect: "aspirate", explain: "Aspiration drains the pus and relieves pressure; the sample goes to microbiology." },
      { tool: "bipolar", action: "tap", target: "lesion", title: "Hemostasis", text: "Click the cavity to control bleeding from the capsule.", effect: "coag", explain: "Bleeding from the abscess capsule is coagulated." },
      { tool: "suture", action: "hold", target: "bone", title: "Close", text: "Hold on the bone to replace the flap and close.", effect: "close", explain: "The wound is closed; antibiotics continue after surgery in real care." },
    ],
    learning: [
      { text: "The abscess sits in the frontal lobe of the cerebrum. The middle frontal gyrus is part of its lateral surface.", source: cerebrumSource },
      { text: "The meninges and their layers matter here too: infection can spread from nearby structures such as the sinuses or teeth.", source: meningesSource },
      { text: "In this simulation the abscess is aspirated. Real brain abscess treatment combines antibiotics with drainage, planned by a specialist team.", source: null },
    ],
    outcome: "In this simulation the abscess was drained and the patient improved. Real brain abscess is a serious infection requiring urgent specialist care.",
  },
];
