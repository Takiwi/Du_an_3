import { SetMetadata } from "@nestjs/common";

export const ROLES = {
  ADMIN: "ADMIN",
  USER: "USER",
} as const;

export type RoleType = (typeof ROLES)[keyof typeof ROLES];

export const ROLES_KEY = "roles";
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
