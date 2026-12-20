export type Difficulty = "Foundation" | "Intermediate" | "Advanced";

export interface ClinicalInvestigation {
  id: string;
  name: string;
  reason: string;
  expected: string;
  result: string;
  interpretation: string;
  limitation: string;
}

export interface ClinicalDifferential {
  id: string;
  name: string;
  supporting: string;
  against: string;
}

export interface ClinicalCase {
  id: string;
  specialty: string;
  title: string;
  level: Difficulty;
  minutes: number;
  objectives: string[];
  presentation: string;
  patient: { alias: string; age: number; sex: string; pronouns: string; context: string };
  vitals: { temperature: string; pulse: string; bloodPressure: string; respiratoryRate: string; oxygenSaturation: string; additional: string };
  history: { presenting: string; medical: string; surgical: string; medicines: string; allergies: string; family: string; personal: string; social: string; review: string };
  examination: { general: string; system: string; positive: string[]; negative: string[]; interpretation: string; anatomy: string };
  investigations: ClinicalInvestigation[];
  differentials: ClinicalDifferential[];
  diagnosis: string;
  management: { immediate: string[]; definitive: string[]; supportive: string[]; monitoring: string[]; complications: string[]; followUp: string; escalation: string; medicationSafety: string };
  recommendedActions: string[];
  review: { reasoning: string; investigationRationale: string; treatmentRationale: string; traps: string[]; learningPoints: string[]; physiology: string; viva: string[] };
  mentorHint: string;
  reference: { name: string; url: string };
}

export interface ClinicalProgress {
  completedCaseIds: string[];
  savedCaseIds: string[];
  xp: number;
  coins: number;
  lastCompletedOn: string | null;
  streak: number;
}
