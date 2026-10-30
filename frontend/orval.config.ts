import { defineConfig } from "orval";

export default defineConfig({
  authApi: {
    input: "./swaggers/auth.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/api/generated/auth",
      schemas: "./src/api/generated/auth/model",
      client: "react-query",
      httpClient: "axios",
      override: {
        mutator: {
          path: "./src/api/axios-instance.ts",
          name: "customInstance",
        },
      },
    },
  },
  authZod: {
    input: "./swaggers/auth.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/api/generated/auth/zod",
      client: "zod",
    },
  },
});
