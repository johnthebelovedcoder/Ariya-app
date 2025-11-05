{
  "coverageThreshold": {
    "global": {
      "branches": 70,
      "functions": 70,
      "lines": 70,
      "statements": 70
    }
  },
  "coverageReporters": [
    "text",
    "html",
    "lcov",
    "clover"
  ],
  "collectCoverageFrom": [
    "src/**/*.{ts,tsx}",
    "!src/**/*.d.ts",
    "!src/main.ts",
    "!src/**/index.ts",
    "!src/database/migrations/**",
    "!src/database/seeds/**"
  ],
  "coverageDirectory": "./coverage",
  "coveragePathIgnorePatterns": [
    "/node_modules/",
    "/dist/",
    "/coverage/",
    "jest.config.ts",
    ".dto.ts",
    ".entity.ts",
    ".interface.ts",
    ".module.ts"
  ]
}