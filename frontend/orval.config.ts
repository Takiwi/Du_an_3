import { defineConfig } from "orval";

export default defineConfig({
  auth: {
    input: "./swaggers/auth.openapi.json",
    output: {
      mode: "tags-split", // tách file theo tag của controller
      target: "./src/api/generated/auth",
      schemas: "./src/api/generated/auth/model",
      client: "zod",
      override: {
        mutator: {
          path: "./src/api/axios-instance.ts",
          name: "customInstance",
        },
      },
    },
  },
});
