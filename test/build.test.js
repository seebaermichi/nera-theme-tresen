// §S7 "Builds clean": `nera build` of the fixture exits 0, without a ⚠️ line,
// without `Views folder not found`, with one `HTML created:` line per page that
// has a layout. Every other build the tests make is held to the same log rules.
// Plus the §S6 setup the fixture relies on: the plugins resolve from the repo
// root's node_modules, and no scaffold-default view shadows the theme's; the
// photographs as in the blog themes (Unsplash originals, credited, kept out
// of public/); and every English page in German too.
import fs from 'node:fs'
import path from 'node:path'
import { stripVTControlCharacters } from 'node:util'
import { createRequire } from 'node:module'
import { describe, expect, inject, it } from 'vitest'
import { frontmatter, listFiles, page } from '@nera-static/test-utils'
import { FIXTURE_PLUGINS, PLUGINS } from './contract.js'
import { ROOT, SITE } from './variants.js'

const builds = inject('builds')
// core colours its success lines; strip the ANSI codes before reading the log
const logOf = ({ build }) => stripVTControlCharacters(`${build.stdout}\n${build.stderr}`)

describe('Builds clean', () => {
    it('exits 0', () => {
        expect(builds.default.build.code, logOf(builds.default)).toBe(0)
    })

    it('writes one "HTML created:" line per fixture page that has a layout, and nothing else', () => {
        const log = logOf(builds.default)
        const created = [...log.matchAll(/HTML created: (\S+)/g)].map((m) => m[1])
        const pagesDir = path.join(SITE, 'pages')
        const authored = listFiles(pagesDir, ['.md'])
            .filter((file) => frontmatter(path.join(pagesDir, file)).layout)
            .map((file) => `/${file.split(path.sep).join('/').replace(/\.md$/, '.html')}`)

        expect(authored.length).toBe(20)
        expect([...created].sort()).toEqual([...authored].sort())
        expect(listFiles(builds.default.public, ['.html']).length).toBe(created.length)
    })

    it('logs no ⚠️, no deprecation, no error and no "Views folder not found" in any build', () => {
        for (const build of Object.values(builds)) {
            const log = logOf(build)
            expect(build.build.code, build.name).toBe(0)
            expect(log, build.name).not.toMatch(/⚠️|❌|deprecat|Views folder not found|\bError\b|warn/i)
            expect(log, build.name).toMatch(/0 errors/)
        }
    })

    it('builds in temporary copies, never in test/site/', () => {
        for (const build of Object.values(builds)) expect(build.site.startsWith(SITE), build.name).toBe(false)
    })
})

describe('Fixture setup (§S6)', () => {
    it('loads every peer plugin and the fixture-only plugins, resolved from the repo root\'s node_modules', () => {
        const site = JSON.parse(fs.readFileSync(path.join(SITE, 'package.json'), 'utf-8'))
        const root = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'))
        const requireFromSite = createRequire(path.join(SITE, 'package.json'))
        const log = logOf(builds.default)

        expect(Object.keys(site.dependencies).sort()).toEqual([...PLUGINS, ...FIXTURE_PLUGINS].sort())
        expect(Object.keys(root.peerDependencies).sort()).toEqual(PLUGINS)
        // no install of its own (`nera dev`/`serve` in the fixture may leave node_modules/.vite)
        expect(fs.existsSync(path.join(SITE, 'node_modules', '@nera-static'))).toBe(false)
        for (const name of [...PLUGINS, ...FIXTURE_PLUGINS]) {
            expect(site.dependencies[name], name).toBe(root.devDependencies[name])
            expect(requireFromSite.resolve(name).startsWith(path.join(ROOT, 'node_modules', name) + path.sep), name).toBe(true)
            expect(log, name).toContain(`Loaded npm plugin: ${name.replace('@nera-static/', '')}`)
        }
    })

    it('keeps theme/views/ for the vendor copies and seams, without the scaffold-default views', () => {
        const views = path.join(SITE, 'theme', 'views')
        expect(fs.existsSync(path.join(views, 'layouts'))).toBe(false)
        expect(fs.existsSync(path.join(views, 'pages'))).toBe(false)
        for (const file of listFiles(views, ['.pug'])) {
            expect(fs.readFileSync(path.join(views, file), 'utf-8'), file).not.toContain('nera:scaffold-default')
        }
        expect(listFiles(path.join(views, 'partials'), ['.pug'])).toEqual([
            'card-media.pug',
            'contact-form.pug',
            'footer-extra.pug',
            'hero-media.pug',
            'nav-main.pug',
            'stack-group.pug',
        ])
    })

    it('keeps the vendor copies identical to the published templates of the installed plugins', () => {
        const vendor = path.join(SITE, 'theme', 'views', 'vendor')
        for (const name of PLUGINS) {
            const dir = path.join(vendor, name.replace('@nera-static/', ''))
            const published = path.join(ROOT, 'node_modules', name, 'views')
            const files = listFiles(dir, ['.pug'])
            expect(files.length, name).toBeGreaterThan(0)
            for (const file of files) {
                expect(fs.readFileSync(path.join(dir, file), 'utf-8'), `${name}/${file}`).toBe(fs.readFileSync(path.join(published, file), 'utf-8'))
            }
        }
        // plugin-contact-form ships its script to /_nera/ itself: no copy in the site
        expect(fs.existsSync(path.join(SITE, 'theme', 'assets', 'js'))).toBe(false)
    })
})

describe('Fixture photographs', () => {
    const imagesDir = path.join(SITE, 'theme', 'assets', 'images')
    const images = fs.readdirSync(imagesDir).sort()
    const credits = fs.readFileSync(path.join(SITE, 'CREDITS.md'), 'utf-8')
    // the first column of each table row, `name.jpg`
    const credited = [...credits.matchAll(/^\| `([^`]+\.jpg)` \|/gm)].map((m) => m[1]).sort()
    const pagesDir = path.join(SITE, 'pages')
    const sources = listFiles(pagesDir, ['.md']).map((file) => fs.readFileSync(path.join(pagesDir, file), 'utf-8'))

    it('commits exactly the six Unsplash originals of Tresen, each credited in CREDITS.md', () => {
        expect(images.length).toBe(6)
        for (const file of images) expect(file).toMatch(/^[a-z0-9-]+-[\w-]{11}-unsplash\.jpg$/)
        expect(credited).toEqual(images)
        expect(credits).toMatch(/Unsplash License/)
        expect(credits).toMatch(/not covered by the MIT licence/)
    })

    it('uses every photograph on a page, and names no picture that is not committed', () => {
        const named = new Set(sources.flatMap((text) => [...text.matchAll(/\/images\/([^\s?")]+)/g)].map((m) => m[1])))
        expect([...named].sort()).toEqual(images)
    })

    it('keeps the originals out of public/ through .neraignore, so only plugin-images\' variants ship', () => {
        expect(fs.readFileSync(path.join(SITE, '.neraignore'), 'utf-8')).toBe('images\n')
        for (const file of images) expect(fs.existsSync(path.join(builds.default.public, 'images', file)), file).toBe(false)
        expect(page(builds.default.public, 'index.html')).toMatch(/<picture[\s\S]*?<img[^>]*class="hero__image"/)
    })
})

describe('German pages', () => {
    it('every English page with a layout has its German counterpart with the same slug, and the reverse', () => {
        const pagesDir = path.join(SITE, 'pages')
        const slugs = { en: [], de: [] }
        for (const file of listFiles(pagesDir, ['.md'])) {
            const front = frontmatter(path.join(pagesDir, file))
            if (!front.layout) continue
            expect(front.slug, file).toBeTruthy()
            expect(front.lang, file).toBe(file.startsWith(`de${path.sep}`) ? 'de' : 'en')
            slugs[front.lang].push(front.slug)
        }
        expect(slugs.en.length).toBe(10)
        expect([...slugs.de].sort()).toEqual([...slugs.en].sort())
    })
})
