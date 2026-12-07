import { inject } from 'vitest'
import { subdirectorySuite } from '@nera-static/test-utils/theme'
import { BASE_PATH } from './variants.js'

const builds = inject('builds')

subdirectorySuite({
    publicDir: builds.sub.public,
    basePath: BASE_PATH,
    minUrls: 200,
    groups: [
        { tag: 'nav', className: 'site-footer__legal', links: 2 },
        { tag: 'ul', className: 'lang-switch__list' },
    ],
})
