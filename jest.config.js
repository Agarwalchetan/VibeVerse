/** @type {import('jest').Config} */
const config = {
  projects: [
    {
      displayName: "packages",
      testMatch: ["<rootDir>/tests/packages/**/*.test.ts"],
      preset: "ts-jest",
      testEnvironment: "node",
      moduleNameMapper: {
        "^@vibeverse/shared-types$":
          "<rootDir>/packages/shared-types/src/index.ts",
        "^@vibeverse/ui$": "<rootDir>/packages/ui/src/index.ts",
        "^@vibeverse/ai-prompts$":
          "<rootDir>/packages/ai-prompts/src/index.ts",
      },
      transform: {
        "^.+\\.tsx?$": [
          "ts-jest",
          {
            tsconfig: "<rootDir>/tests/tsconfig.json",
          },
        ],
      },
    },
    {
      displayName: "server",
      testMatch: ["<rootDir>/tests/server/**/*.test.ts"],
      preset: "ts-jest",
      testEnvironment: "node",
      roots: ["<rootDir>/tests/server", "<rootDir>/apps/server/src"],
      moduleNameMapper: {
        "^@vibeverse/shared-types$":
          "<rootDir>/packages/shared-types/src/index.ts",
        "^@vibeverse/ai-prompts$":
          "<rootDir>/packages/ai-prompts/src/index.ts",
      },
      transform: {
        "^.+\\.tsx?$": [
          "ts-jest",
          {
            tsconfig: "<rootDir>/tests/tsconfig.json",
          },
        ],
      },
    },
    {
      displayName: "web",
      testMatch: [
        "<rootDir>/tests/web/**/*.test.ts",
        "<rootDir>/tests/web/**/*.test.tsx",
      ],
      preset: "ts-jest",
      testEnvironment: "jsdom",
      roots: ["<rootDir>/tests/web", "<rootDir>/apps/web/src"],
      moduleNameMapper: {
        "^@vibeverse/shared-types$":
          "<rootDir>/packages/shared-types/src/index.ts",
        "^@vibeverse/ui$": "<rootDir>/packages/ui/src/index.ts",
        "^@/(.*)$": "<rootDir>/apps/web/src/$1",
      },
      transform: {
        "^.+\\.tsx?$": [
          "ts-jest",
          {
            tsconfig: "<rootDir>/tests/tsconfig.json",
          },
        ],
      },
      setupFilesAfterEnv: ["@testing-library/jest-dom"],
    },
    {
      displayName: "integration",
      testMatch: ["<rootDir>/tests/integration/**/*.test.ts"],
      preset: "ts-jest",
      testEnvironment: "node",
      roots: ["<rootDir>/tests/integration", "<rootDir>/apps/server/src"],
      moduleNameMapper: {
        "^@vibeverse/shared-types$":
          "<rootDir>/packages/shared-types/src/index.ts",
        "^@vibeverse/ai-prompts$":
          "<rootDir>/packages/ai-prompts/src/index.ts",
      },
      transform: {
        "^.+\\.tsx?$": [
          "ts-jest",
          {
            tsconfig: "<rootDir>/tests/tsconfig.json",
          },
        ],
      },
      testTimeout: 30000,
    },
  ],
};

module.exports = config;
