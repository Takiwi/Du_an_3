import { join } from "path";

export const PROTO_PATHS = {
  ANIME: join(__dirname, "proto/anime.proto"),
  AUTH: join(__dirname, "proto/auth.proto"),
  USER: join(__dirname, "proto/user.proto"),
  MEDIA: join(__dirname, "proto/media.proto"),
};

export const PROTO_PACKAGES = {
  ANIME: "anime",
  AUTH: "auth",
  USER: "user",
  MEDIA: "media",
};

export const GRPC_URL = {
  ANIME: "localhost:5003",
  MEDIA: "localhost:5001",
  SEARCH: "localhost:5003",
};

export * from "./mapper/gRPCError.mapper";

export * from "./gRPC/gRPC.module";
