import { SetMetadata } from "@nestjs/common";

export const PERMISSION_KEYS = "Permissions";
export const Permissions = (...permission: string[]) =>
  SetMetadata(PERMISSION_KEYS, permission);

export const PERMISSIONS = {
  USER_DATA_READ: "USER_DATA:READ",
  USER_DATA_WRITE: "USER_DATA:WRITE",
  ANIME_DATA_READ: "ANIME_DATA:READ",
  ANIME_DATA_WRITE: "ANIME_DATA:WRITE",
  ANIME_DATA_APPROVE: "ANIME_DATA:APPROVE",
  STREAM_DATA_READ: "STREAM_DATA:READ",
} as const;

export type PermissionType = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];
