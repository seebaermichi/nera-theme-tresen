import { neraConfig } from '@nera-static/test-utils/vitest'

export default neraConfig({
    // the fixture variants are built once, with the real CLI, before the test files
    globalSetup: ['test/global-setup.js'],
    // a build test builds, checks and validates the fixture once more, which
    // takes longer than the default 5 s
    testTimeout: 60000,
    // a cold run encodes the fixture's photographs first (CI: several minutes)
    hookTimeout: 900000,
})
