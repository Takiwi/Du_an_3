import { join } from "path";

export const PROTO_PATHS = {
  ANIME: join(__dirname, "proto/anime/v1/anime.proto"),
  AUTH: join(__dirname, "proto/auth/v1/auth.proto"),
  MEDIA: join(__dirname, "proto/media/v1/media.proto"),
  USER: join(__dirname, "proto/user/v1/user.proto"),
  STREAM: join(__dirname, "proto/stream/v1/stream.proto"),
};

export const PROTO_PACKAGES = {
  ANIME: "anime.v1",
  AUTH: "auth.v1",
  USER: "user.v1",
  MEDIA: "media.v1",
  STREAM: "stream.v1",
};

export const GRPC_URL = {
  AUTH: "localhost:5000",
  ANIME: "localhost:5001",
  USER: "localhost:5002",
  SEARCH: "localhost:5003",
  MEDIA: "localhost:5004",
  STREAM: "localhost:5005",
};

export * from "./gRPC/gRPC.module";
export * from "./patterns/app-error";
export * from "./patterns/status-mapper";
export * from "./patterns/resilience";

export { Status } from "./contracts/google/rpc/status";
export { Timestamp } from "./contracts/google/protobuf/timestamp";

export * from "./contracts/media/v1/media";
export { MediaErrorReason } from "./contracts/media/v1/error";

export * from "./contracts/stream/v1/stream";
export * from "./contracts/anime/v1/anime";
