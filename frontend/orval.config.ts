import { defineConfig } from "orval";

export default defineConfig({
  authApi: {
    input: "./swaggers/auth.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/generated/auth",
      schemas: "./src/generated/auth/model",
      client: "react-query",
      httpClient: "axios",
      override: {
        mutator: {
          path: "./src/libs/axios/axios-instance.ts",
          name: "customInstance",
        },
      },
    },
  },
  authZod: {
    input: "./swaggers/auth.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/generated/auth/zod",
      client: "zod",
    },
  },
  streamApi: {
    input: "./swaggers/stream.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/generated/stream",
      schemas: "./src/generated/stream/model",
      client: "react-query",
      httpClient: "axios",
      override: {
        mutator: {
          path: "./src/libs/axios/axios-instance.ts",
          name: "customInstance",
        },
      },
    },
  },
  streamZod: {
    input: "./swaggers/stream.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/generated/stream/zod",
      client: "zod",
    },
  },
});
