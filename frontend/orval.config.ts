import { defineConfig } from "orval";

export default defineConfig({
  // 1. Auth Service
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

  // 2. Stream Service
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

  // 3. Anime Service
  animeApi: {
    input: "./swaggers/anime.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/generated/anime",
      schemas: "./src/generated/anime/model",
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
  animeZod: {
    input: "./swaggers/anime.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/generated/anime/zod",
      client: "zod",
    },
  },

  // 4. User Service
  userApi: {
    input: "./swaggers/user.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/generated/user",
      schemas: "./src/generated/user/model",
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
  userZod: {
    input: "./swaggers/user.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/generated/user/zod",
      client: "zod",
    },
  },

  // 5. Search Service
  searchApi: {
    input: "./swaggers/search.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/generated/search",
      schemas: "./src/generated/search/model",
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
  searchZod: {
    input: "./swaggers/search.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/generated/search/zod",
      client: "zod",
    },
  },

  // 6. Media Service
  mediaApi: {
    input: "./swaggers/media.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/generated/media",
      schemas: "./src/generated/media/model",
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
  mediaZod: {
    input: "./swaggers/media.openapi.json",
    output: {
      mode: "tags-split",
      target: "./src/generated/media/zod",
      client: "zod",
    },
  },
});
