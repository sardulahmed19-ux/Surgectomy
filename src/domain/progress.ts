import type {
  AssessmentAttempt,
  AuditEvent,
  LearningProgress,
  User
} from "./models";

const PROGRESS_KEY = "surgectomy.progress.v1";
const AUDIT_KEY = "surgectomy.audit.v1";

function emptyProgress(): LearningProgress {
  return {
    completedTopicIds: [],
    assessmentAttempts: [],
    lastOpenedTopicId: null,
    updatedAt: new Date().toISOString()
  };
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getProgress(): LearningProgress {
  const value = read<Partial<LearningProgress>>(PROGRESS_KEY, emptyProgress());

  if (
    !Array.isArray(value.completedTopicIds) ||
    !value.completedTopicIds.every((id) => typeof id === "string") ||
    !Array.isArray(value.assessmentAttempts) ||
    !value.assessmentAttempts.every(isAssessmentAttempt) ||
    !(value.lastOpenedTopicId === null || typeof value.lastOpenedTopicId === "string") ||
    typeof value.updatedAt !== "string"
  ) {
    return emptyProgress();
  }

  return value as LearningProgress;
}

function isAssessmentAttempt(value: unknown): value is AssessmentAttempt {
  if (!value || typeof value !== "object") return false;
  const attempt = value as Partial<AssessmentAttempt>;
  return typeof attempt.id === "string" &&
    typeof attempt.assessmentId === "string" &&
    Number.isInteger(attempt.score) &&
    Number.isInteger(attempt.total) &&
    typeof attempt.submittedAt === "string" &&
    attempt.total! > 0 &&
    attempt.score! >= 0 &&
    attempt.score! <= attempt.total!;
}

function audit(user: User, action: string, resourceId: string): void {
  const stored = read<unknown>(AUDIT_KEY, []);
  const events = Array.isArray(stored) ? stored.filter(isAuditEvent) : [];

  events.push({
    id: crypto.randomUUID(),
    actorId: user.id,
    action,
    resourceId,
    occurredAt: new Date().toISOString()
  });

  write(AUDIT_KEY, events.slice(-500));
}

export function getAuditEvents(): AuditEvent[] {
  const events = read<unknown>(AUDIT_KEY, []);
  if (!Array.isArray(events)) return [];
  return events.filter(isAuditEvent);
}

function isAuditEvent(event: unknown): event is AuditEvent {
  if (!event || typeof event !== "object") return false;
  const candidate = event as Partial<AuditEvent>;
  return typeof candidate.id === "string" &&
    typeof candidate.actorId === "string" &&
    typeof candidate.action === "string" &&
    typeof candidate.resourceId === "string" &&
    typeof candidate.occurredAt === "string";
}

export function openTopic(user: User, topicId: string): LearningProgress {
  const progress = getProgress();
  progress.lastOpenedTopicId = topicId;
  progress.updatedAt = new Date().toISOString();
  write(PROGRESS_KEY, progress);
  audit(user, "topic.opened", topicId);
  return progress;
}

export function completeTopic(
  user: User,
  topicId: string
): LearningProgress {
  const progress = getProgress();

  const newlyCompleted = !progress.completedTopicIds.includes(topicId);
  if (newlyCompleted) progress.completedTopicIds.push(topicId);

  progress.lastOpenedTopicId = topicId;
  progress.updatedAt = new Date().toISOString();

  write(PROGRESS_KEY, progress);
  if (newlyCompleted) audit(user, "topic.completed", topicId);
  return progress;
}

export function saveAttempt(
  user: User,
  attempt: AssessmentAttempt
): LearningProgress {
  if (
    !Number.isInteger(attempt.score) ||
    !Number.isInteger(attempt.total) ||
    attempt.total <= 0 ||
    attempt.score < 0 ||
    attempt.score > attempt.total
  ) {
    throw new Error("Invalid assessment result.");
  }

  const progress = getProgress();
  progress.assessmentAttempts.push(attempt);
  progress.updatedAt = new Date().toISOString();

  write(PROGRESS_KEY, progress);
  audit(user, "assessment.submitted", attempt.assessmentId);
  return progress;
}

export function completionRate(completed: string[], total: number): number {
  if (total <= 0) return 0;
  return Math.round((new Set(completed).size / total) * 100);
}
