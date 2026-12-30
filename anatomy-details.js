const cerebellumSource = {
  label: "TeachMeAnatomy — The Cerebellum",
  url: "https://teachmeanatomy.info/neuroanatomy/structures/cerebellum/",
};
const cerebrumSource = {
  label: "TeachMeAnatomy — The Cerebrum",
  url: "https://teachmeanatomy.info/neuroanatomy/structures/cerebrum/",
};
const descendingTractsSource = {
  label: "TeachMeAnatomy — The Descending Tracts",
  url: "https://teachmeanatomy.info/neuroanatomy/pathways/descending-tracts-motor/",
};
const ascendingTractsSource = {
  label: "TeachMeAnatomy — The Ascending Tracts",
  url: "https://teachmeanatomy.info/neuroanatomy/pathways/ascending-tracts-sensory/",
};
const ponsSource = {
  label: "TeachMeAnatomy — The Pons",
  url: "https://teachmeanatomy.info/neuroanatomy/brainstem/pons/",
};
const midbrainSource = {
  label: "TeachMeAnatomy — The Midbrain",
  url: "https://teachmeanatomy.info/neuroanatomy/brainstem/midbrain/",
};
const medullaSource = {
  label: "TeachMeAnatomy — The Medulla Oblongata",
  url: "https://teachmeanatomy.info/neuroanatomy/brainstem/medulla-oblongata/",
};

const verified = (text, source) => ({ text, source });
const unknown = { text: "Not yet verified", source: null };
const cerebellum = {
  function: verified(
    "Contributes to movement coordination, precision and timing, motor learning, balance, and ocular reflexes.",
    cerebellumSource,
  ),
  bloodSupply: verified(
    "Superior and anterior inferior cerebellar arteries arise from the basilar artery; the posterior inferior cerebellar artery arises from the vertebral artery.",
    cerebellumSource,
  ),
  nerveSupply: unknown,
  connections: verified(
    "Cerebrocerebellar regions receive input from the cerebral cortex and pontine nuclei and send output toward the thalamus and red nucleus. Vestibulocerebellar regions connect with vestibular nuclei.",
    cerebellumSource,
  ),
  relatedConditions: verified(
    "The source describes cerebellar dysfunction associated with stroke, physical trauma, tumors, and chronic alcohol excess; manifestations vary with the affected functional division.",
    cerebellumSource,
  ),
};
const precentralGyrus = {
  function: verified(
    "The precentral gyrus contains the primary motor cortex.",
    cerebrumSource,
  ),
  bloodSupply: unknown,
  nerveSupply: unknown,
  connections: verified(
    "The primary motor cortex contributes fibres to the corticospinal and corticobulbar tracts.",
    descendingTractsSource,
  ),
  relatedConditions: unknown,
};
const postcentralGyrus = {
  function: verified(
    "The postcentral gyrus contains the primary somatosensory cortex.",
    cerebrumSource,
  ),
  bloodSupply: unknown,
  nerveSupply: unknown,
  connections: verified(
    "Ascending somatosensory pathways relay through the thalamus and terminate at the primary sensory cortex.",
    ascendingTractsSource,
  ),
  relatedConditions: unknown,
};

export const anatomyDetails = {
  FMA67944: cerebellum,
  FMA67943: {
    function: verified(
      "Pontine nuclei participate in movement coordination; the pontine reticular formation contributes to arousal and attentiveness.",
      ponsSource,
    ),
    bloodSupply: verified(
      "Most supply comes from pontine branches of the basilar artery, with smaller contributions from the anterior inferior and superior cerebellar arteries.",
      ponsSource,
    ),
    nerveSupply: unknown,
    connections: verified(
      "The pons links the cerebrum and cerebellum; pontine fibres reach the cerebellum through the middle cerebellar peduncles.",
      ponsSource,
    ),
    relatedConditions: verified(
      "The source describes cerebellopontine-angle growths, including vestibular schwannomas, that can compress nearby cranial nerves and structures.",
      ponsSource,
    ),
  },
  FMA61993: {
    function: verified(
      "The midbrain is a conduit between the forebrain and the pons. Its colliculi participate in visual and auditory pathways.",
      midbrainSource,
    ),
    bloodSupply: verified(
      "Reported contributors include the posterior cerebral artery and its peduncular branch, superior cerebellar artery, posterior choroidal artery, and interpeduncular branches of the basilar artery.",
      midbrainSource,
    ),
    nerveSupply: unknown,
    connections: verified(
      "Cerebral peduncles connect the cerebral hemispheres with the lower brainstem; the colliculi have brachial connections with visual and auditory pathway structures.",
      midbrainSource,
    ),
    relatedConditions: unknown,
  },
  FMA62004: {
    function: verified(
      "The medulla contains ascending and descending nerve tracts and brainstem nuclei; corticospinal fibres cross at its caudal level.",
      medullaSource,
    ),
    bloodSupply: verified(
      "Reported contributors include the anterior and posterior spinal, posterior inferior cerebellar, anterior inferior cerebellar, and vertebral arteries; territories vary by level.",
      medullaSource,
    ),
    nerveSupply: unknown,
    connections: verified(
      "The medulla is continuous superiorly with the pons and inferiorly with the spinal cord.",
      medullaSource,
    ),
    relatedConditions: unknown,
  },
  FMA72662: precentralGyrus,
  FMA72661: precentralGyrus,
  FMA72666: postcentralGyrus,
  FMA72665: postcentralGyrus,
  FMA86464: {
    function: verified(
      "A white-matter structure connecting the left and right cerebral hemispheres.",
      cerebrumSource,
    ),
    bloodSupply: unknown,
    nerveSupply: unknown,
    connections: verified(
      "Connects the two cerebral hemispheres.",
      cerebrumSource,
    ),
    relatedConditions: unknown,
  },
};
