import type { AnatomyTopic } from "../domain/models";

export const regions = [
  { id: "general", name: "General anatomy" },
  { id: "upper-limb", name: "Upper limb" },
  { id: "thorax", name: "Thorax" },
  { id: "abdomen", name: "Abdomen" },
  { id: "pelvis", name: "Pelvis and perineum" },
  { id: "lower-limb", name: "Lower limb" },
  { id: "head-neck", name: "Head and neck" },
  { id: "back", name: "Back" }
];

const source =
  "SURGECTOMY original educational draft — formal source verification pending";

export const topics: AnatomyTopic[] = [
  {
    id: "peritoneum",
    regionId: "abdomen",
    title: "Peritoneum and peritoneal cavity",
    summary: "The peritoneum is a serous membrane with parietal and visceral layers. Its reflections form mesenteries, omenta and ligaments.",
    structures: [
      "Parietal peritoneum",
      "Visceral peritoneum",
      "Greater omentum",
      "Lesser omentum",
      "Mesentery proper",
      "Greater and lesser sacs"
    ],
    relations: [
      "The greater sac occupies most of the peritoneal cavity.",
      "The lesser sac lies posterior to the stomach and lesser omentum.",
      "The epiploic foramen connects the greater and lesser sacs."
    ],
    arterialSupply: [
      "Blood supply follows the vascular territories of the body wall and covered viscera."
    ],
    venousDrainage: [
      "Drainage follows corresponding systemic and portal venous territories."
    ],
    lymphaticDrainage: [
      "Drainage follows regional lymphatic pathways associated with the abdominal wall and viscera."
    ],
    innervation: [
      "Parietal peritoneum has somatic innervation and relatively well-localised pain.",
      "Visceral peritoneum has autonomic afferent pathways and often poorly localised pain."
    ],
    clinicalRelevance: [
      "Peritoneal irritation may produce guarding and rebound tenderness.",
      "Peritonitis may be localised or generalised.",
      "The lesser sac and epiploic foramen are important surgical relationships."
    ],
    objectives: [
      "Distinguish parietal from visceral peritoneum.",
      "Explain the arrangement of the greater and lesser sacs.",
      "Describe the clinical relevance of peritoneal irritation."
    ],
    version: "1.0.0",
    reviewStatus: "review-required",
    source
  },
  {
    id: "abdominal-wall",
    regionId: "abdomen",
    title: "Anterolateral abdominal wall",
    summary: "The anterolateral abdominal wall consists of layered muscles, fascia, nerves and vessels. It supports abdominal viscera and contributes to trunk movement.",
    structures: [
      "External oblique",
      "Internal oblique",
      "Transversus abdominis",
      "Rectus abdominis",
      "Rectus sheath",
      "Linea alba",
      "Inguinal canal"
    ],
    relations: [
      "The flat muscles contribute to the rectus sheath.",
      "Rectus abdominis lies within the rectus sheath.",
      "The inguinal canal traverses the lower anterior abdominal wall."
    ],
    arterialSupply: [
      "Superior epigastric artery",
      "Inferior epigastric artery",
      "Musculophrenic artery",
      "Deep circumflex iliac artery"
    ],
    venousDrainage: [
      "Corresponding superior and inferior epigastric venous pathways."
    ],
    lymphaticDrainage: [
      "Superficial lymph above the umbilicus generally drains towards axillary nodes.",
      "Superficial lymph below the umbilicus generally drains towards superficial inguinal nodes."
    ],
    innervation: [
      "Thoracoabdominal nerves",
      "Subcostal nerve",
      "Iliohypogastric nerve",
      "Ilioinguinal nerve"
    ],
    clinicalRelevance: [
      "The inguinal canal is relevant to direct and indirect inguinal hernias.",
      "Inferior epigastric vessels are important anatomical landmarks.",
      "Incision planning requires consideration of wall layers and neurovascular supply."
    ],
    objectives: [
      "Identify the principal abdominal wall muscle layers.",
      "Describe the rectus sheath.",
      "Explain the anatomical basis of the inguinal canal."
    ],
    version: "1.0.0",
    reviewStatus: "review-required",
    source
  },
  {
    id: "foregut",
    regionId: "abdomen",
    title: "Foregut derivatives",
    summary: "Foregut derivatives include the abdominal oesophagus, stomach, proximal duodenum, liver, gallbladder, biliary apparatus and pancreas.",
    structures: [
      "Abdominal oesophagus",
      "Stomach",
      "Proximal duodenum",
      "Liver",
      "Gallbladder",
      "Extrahepatic biliary tree",
      "Pancreas"
    ],
    relations: [
      "The stomach is predominantly intraperitoneal.",
      "Most of the pancreas is secondarily retroperitoneal.",
      "The liver is related to the diaphragm and upper abdominal viscera."
    ],
    arterialSupply: [
      "The coeliac trunk is the principal arterial supply to foregut derivatives."
    ],
    venousDrainage: [
      "Most venous drainage enters the portal venous system."
    ],
    lymphaticDrainage: [
      "Drainage follows regional vessels towards coeliac lymph nodes."
    ],
    innervation: [
      "Parasympathetic supply is primarily through vagal trunks.",
      "Sympathetic supply reaches foregut structures through thoracic splanchnic pathways and the coeliac plexus."
    ],
    clinicalRelevance: [
      "Foregut anatomy is relevant to upper gastrointestinal surgery.",
      "The coeliac trunk and its branches are important operative landmarks.",
      "Biliary and pancreatic relationships are important in hepatopancreatobiliary surgery."
    ],
    objectives: [
      "List major foregut derivatives.",
      "Identify the principal arterial supply.",
      "Explain the portal venous relationship."
    ],
    version: "1.0.0",
    reviewStatus: "review-required",
    source
  },
  {
    id: "midgut",
    regionId: "abdomen",
    title: "Midgut derivatives",
    summary: "The midgut gives rise to the distal duodenum, jejunum, ileum, caecum, appendix, ascending colon and proximal two-thirds of the transverse colon.",
    structures: [
      "Distal duodenum",
      "Jejunum",
      "Ileum",
      "Caecum",
      "Vermiform appendix",
      "Ascending colon",
      "Proximal two-thirds of transverse colon"
    ],
    relations: [
      "The superior mesenteric artery supplies the midgut territory.",
      "The mesentery carries vessels, lymphatics and nerves to much of the mobile small intestine.",
      "The appendix arises from the caecum near the convergence of the taeniae coli."
    ],
    arterialSupply: [
      "Superior mesenteric artery and its branches."
    ],
    venousDrainage: [
      "Superior mesenteric vein, contributing to the portal venous system."
    ],
    lymphaticDrainage: [
      "Drainage follows mesenteric vessels towards superior mesenteric nodes."
    ],
    innervation: [
      "Parasympathetic supply: vagal pathways.",
      "Sympathetic supply: thoracic splanchnic pathways through the superior mesenteric plexus."
    ],
    clinicalRelevance: [
      "The appendicular artery is important in appendiceal surgery.",
      "Mesenteric vascular compromise may cause intestinal ischaemia.",
      "The ileocaecal region is important in inflammatory and obstructive disease."
    ],
    objectives: [
      "List the midgut derivatives.",
      "Identify the superior mesenteric artery as their principal supply.",
      "Explain the anatomical basis of appendiceal localisation."
    ],
    version: "1.0.0",
    reviewStatus: "review-required",
    source
  },
  {
    id: "hindgut",
    regionId: "abdomen",
    title: "Hindgut derivatives",
    summary: "The hindgut gives rise to the distal one-third of the transverse colon, descending colon, sigmoid colon, rectum and upper anal canal.",
    structures: [
      "Distal one-third of transverse colon",
      "Descending colon",
      "Sigmoid colon",
      "Rectum",
      "Upper anal canal"
    ],
    relations: [
      "The inferior mesenteric artery supplies most hindgut derivatives.",
      "The descending colon is secondarily retroperitoneal.",
      "The rectum has distinct pelvic relationships."
    ],
    arterialSupply: [
      "Inferior mesenteric artery and its branches.",
      "Superior rectal artery is a continuation of the inferior mesenteric artery."
    ],
    venousDrainage: [
      "Superior rectal venous drainage contributes to the portal system.",
      "Middle and inferior rectal venous drainage contribute to systemic pathways."
    ],
    lymphaticDrainage: [
      "Drainage varies by segment and follows regional vascular pathways."
    ],
    innervation: [
      "Parasympathetic supply includes pelvic splanchnic nerves.",
      "Sympathetic supply reaches the hindgut through lumbar splanchnic pathways and the inferior mesenteric plexus."
    ],
    clinicalRelevance: [
      "Rectal and anal canal vascular and lymphatic patterns have clinical importance.",
      "Colorectal surgery requires detailed understanding of pelvic relationships."
    ],
    objectives: [
      "List the hindgut derivatives.",
      "Identify the inferior mesenteric artery territory.",
      "Describe the broad portal and systemic venous drainage distinction."
    ],
    version: "1.0.0",
    reviewStatus: "review-required",
    source
  }
];
