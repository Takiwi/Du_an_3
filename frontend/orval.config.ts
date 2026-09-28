export default {
  auth: {
    input: "http://localhost:3000/docs-json",
    output: {
      target: "./src/api/auth.ts",
      client: "react-query",
      schemas: "./src/api/model",
    },
  },
};
