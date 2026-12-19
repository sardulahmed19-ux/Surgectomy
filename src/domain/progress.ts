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
  const value = read(PROGRESS_KEY, emptyProgress());

  if (
    !Array.isArray(value.completedTopicIds) ||
    !Array.isArray(value.assessmentAttempts)
  ) {
    return emptyProgress();
  }

  return value;
}

function audit(user: User, action: string, resourceId: string): void {
  const events = read<AuditEvent[]>(AUDIT_KEY, []);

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
  return read<AuditEvent[]>(AUDIT_KEY, []);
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

  if (!progress.completedTopicIds.includes(topicId)) {
    progress.completedTopicIds.push(topicId);
  }

  progress.lastOpenedTopicId = topicId;
  progress.updatedAt = new Date().toISOString();

  write(PROGRESS_KEY, progress);
  audit(user, "topic.completed", topicId);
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
