const config = {
  preset: './jest.preset.js',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.js'],
  extensionsToTreatAsEsm: ['.ts', '.tsx', '.jsx'],
  setupFilesAfterEnv: ['<rootDir>/tests/setupTests.js'],
  globalSetup: '<rootDir>/tests/globalSetup.js',
  globalTeardown: '<rootDir>/tests/globalTeardown.js',
  collectCoverageFrom: ['<rootDir>/src/**/*.js']
};

export default config;
