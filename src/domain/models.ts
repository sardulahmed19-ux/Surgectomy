export type Environment = "education" | "clinical" | "hospital";

export type UserRole =
  | "student"
  | "educator"
  | "content-reviewer"
  | "administrator";

export interface User {
  id: string;
  displayName: string;
  role: UserRole;
  activeEnvironment: Environment;
}

export interface AnatomyTopic {
  id: string;
  regionId: string;
  title: string;
  summary: string;
  structures: string[];
  relations: string[];
  arterialSupply: string[];
  venousDrainage: string[];
  lymphaticDrainage: string[];
  innervation: string[];
  clinicalRelevance: string[];
  objectives: string[];
  version: string;
  reviewStatus: "draft" | "review-required" | "reviewed";
  source: string;
}

export interface AssessmentAttempt {
  id: string;
  assessmentId: string;
  score: number;
  total: number;
  submittedAt: string;
}

export interface LearningProgress {
  completedTopicIds: string[];
  assessmentAttempts: AssessmentAttempt[];
  lastOpenedTopicId: string | null;
  updatedAt: string;
}

export interface AuditEvent {
  id: string;
  actorId: string;
  action: string;
  resourceId: string;
  occurredAt: string;
}

export interface Department {
  id: string;
  name: string;
  completion: string;
}
