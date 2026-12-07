// The fixture variants the global setup builds once per run, and the values
// the tests read back from them.
import fs from 'node:fs'
import path from 'node:path'
import { loadYaml, writeFiles } from '@nera-static/test-utils'
import { appendYaml } from '@nera-static/test-utils/theme'

export const ROOT = path.resolve(import.meta.dirname, '..')
export const SITE = path.join(ROOT, 'test', 'site')

export const OVERRIDE = { token: 'color.accent', value: '#006400' }

// A site token the theme does not define, with a value that would close the rule.
export const INJECTED = { token: 'color.injected', value: 'red}body{display:none' }

// What the fixture's footer-extra override prints.
export const MARKER = '<!-- fixture: footer-extra override-->'

export const BASE_PATH = '/sub'

// `extra_css` of the overrides variant: one same-origin entry, which the
// variant provides, then every form that points at another host or is not
// root-absolute.
export const EXTRA_CSS = [
    '/css/site.css',
    'https://example.org/x.css',
    '//example.org/y.css',
    '/\\example.org/z.css',
    '/\t/example.org/t.css',
    '/\r/example.org/r.css',
    '/\n/example.org/n.css',
    'css/relative.css',
]

export const VARIANTS = {
    // The fixture as committed.
    default: null,
    // Tokens: a changed accent and a site token with `}`; same origin only:
    // `extra_css` entries pointing at other hosts. The fixture's own
    // footer_links stay. JSON is YAML, and it writes the tab, CR and LF of
    // EXTRA_CSS as escapes.
    overrides: (site) => writeFiles(site, {
        'config/theme.yaml': `${JSON.stringify({
            tokens: { color: { accent: OVERRIDE.value, injected: INJECTED.value } },
            extra_css: EXTRA_CSS,
            footer_links: loadYaml(path.join(SITE, 'config', 'theme.yaml')).footer_links,
        }, null, 4)}\n`,
        'theme/assets/css/site.css': '.site-main { outline: 0; }\n',
    }),
    // Without plugins: no plugin dependency, no vendor copies, no seam
    // overrides (every seam at the theme's default), and no .neraignore
    // (without plugin-images the originals are what the pages show).
    noplugins: (site) => {
        const pkgFile = path.join(site, 'package.json')
        const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf-8'))
        delete pkg.dependencies
        writeFiles(site, {
            'package.json': `${JSON.stringify(pkg, null, 4)}\n`,
            '.neraignore': null,
            'theme/views/vendor': null,
            'theme/views/partials': null,
        })
    },
    // Subdirectory deploy.
    sub: (site) => appendYaml(site, 'app.yaml', `base_path: ${BASE_PATH}`),
}
