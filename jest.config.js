const {defaults} = require('jest-config');

module.exports = {
    preset: 'ts-jest',
    transform: {
      '^.+\\.(ts|tsx)?$': 'ts-jest',
      '^.+\\.(js|jsx)$': 'babel-jest',
    },
    testPathIgnorePatterns: [...defaults.testPathIgnorePatterns, "/dist"]
  };