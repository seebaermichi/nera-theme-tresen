// Build every fixture variant once, before the test files, and hand the
// results to them as inject('builds'). warmCache: plugin-images encodes the
// fixture's photographs into .nera-cache (slow when cold), so the first
// variant builds alone and its cache is copied back to test/site/.nera-cache
// (git-ignored, cached in CI); the others start warm.
import { themeGlobalSetup } from '@nera-static/test-utils/theme'
import { ROOT, VARIANTS } from './variants.js'

export const { setup, teardown } = themeGlobalSetup({ root: ROOT, variants: VARIANTS, warmCache: true })
