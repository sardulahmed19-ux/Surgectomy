import type { Environment, User, UserRole } from "./models";

type Capability =
  | "education.read"
  | "education.progress.write"
  | "assessment.submit"
  | "content.review"
  | "department.manage";

const roleCapabilities: Record<UserRole, Capability[]> = {
  student: [
    "education.read",
    "education.progress.write",
    "assessment.submit"
  ],
  educator: [
    "education.read",
    "education.progress.write",
    "assessment.submit"
  ],
  "content-reviewer": [
    "education.read",
    "content.review"
  ],
  administrator: [
    "education.read",
    "education.progress.write",
    "assessment.submit",
    "content.review",
    "department.manage"
  ]
};

export function can(user: User, capability: Capability): boolean {
  return roleCapabilities[user.role].includes(capability);
}

export function canEnterEnvironment(
  _user: User,
  environment: Environment
): boolean {
  return environment === "education";
}
