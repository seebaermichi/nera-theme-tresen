import { inject } from 'vitest'
import { tokensSuite } from '@nera-static/test-utils/theme'
import { INJECTED, OVERRIDE, ROOT } from './variants.js'

const builds = inject('builds')

tokensSuite({
    root: ROOT,
    defaults: builds.default.public,
    overrides: builds.overrides.public,
    prefix: '--theme',
    override: OVERRIDE,
    injected: INJECTED,
})
