// §S7 "Same origin only" and §S22 "Fonts": every src, srcset and stylesheet
// href of the built pages is root-absolute or a fragment; every url() in the
// built CSS is root-absolute, a fragment, or — the theme's fonts — relative,
// resolving to a file the build wrote inside /fonts/tresen/; Bodoni Moda and
// Karla are the latin files of @fontsource-variable 5.3.0 with their
// licences; no http(s):// outside comments, no @import; a foreign extra_css
// entry is not linked.
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, inject, it } from 'vitest'
import { attr, listFiles, pages, tags } from '@nera-static/test-utils'
import { ROOT } from './variants.js'

const builds = inject('builds')
const ASSETS = path.join(ROOT, 'assets')
const FONTS = path.join(ASSETS, 'fonts', 'tresen')
// sha256 of files/<name> in the npm tarballs of @fontsource-variable/bodoni-moda@5.3.0
// and @fontsource-variable/karla@5.3.0 (npm pack, 2026-12-07).
const FONT_SHA256 = {
    'bodoni-moda-latin-opsz-normal.woff2': 'c032219ef636f7b4932f7d1dc91bdab602c970f090770b546bea4effaab3463c',
    'bodoni-moda-latin-opsz-italic.woff2': 'b737328c13b92784ee78d99e62e3bcc38eeef0f2dba41d107637b3acea46781f',
    'karla-latin-wght-normal.woff2': 'cd614fed3fa0bf1b083d1a127a593081e2a1aa732ad61481eb12baee212c933d',
}
const FONT_FILES = Object.keys(FONT_SHA256)
const FONT_URL = /^\.\.\/fonts\/tresen\/[a-z0-9-]+\.woff2$/

const sameOrigin = (url) => /^\/(?![/\\])/.test(url) || url.startsWith('#')
const stylesheetsOf = (html) => tags(html, 'link').filter((a) => attr(a, 'rel') === 'stylesheet').map((a) => attr(a, 'href'))
const withoutComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '')
const urlsOf = (css) => [...css.matchAll(/url\(\s*(['"]?)([^'")]*)\1\s*\)/g)].map((m) => m[2])

const resourceUrls = (html) => {
    const urls = []
    for (const name of ['img', 'source', 'script', 'iframe', 'video', 'audio']) {
        for (const attrs of tags(html, name)) {
            const src = attr(attrs, 'src')
            if (src !== undefined) urls.push(src)
            const srcset = attr(attrs, 'srcset')
            if (srcset !== undefined) urls.push(...srcset.split(',').map((part) => part.trim().split(/\s+/)[0]))
        }
    }
    for (const attrs of tags(html, 'link')) {
        if (/stylesheet|preload|icon|manifest/.test(attr(attrs, 'rel') || '')) urls.push(attr(attrs, 'href'))
    }
    return urls
}

describe('Same origin only', () => {
    for (const name of ['default', 'overrides', 'noplugins', 'sub']) {
        it(`${name}: every src, srcset and stylesheet href is root-absolute or a fragment`, () => {
            let count = 0
            for (const { file, html } of pages(builds[name].public)) {
                for (const url of resourceUrls(html)) {
                    count++
                    expect(sameOrigin(url), `${file}: ${url}`).toBe(true)
                }
            }
            expect(count).toBeGreaterThan(22)
        })

        it(`${name}: every url() in the built CSS is root-absolute, a fragment or the theme's font`, () => {
            const files = listFiles(builds[name].public, ['.css'])
            expect(files).toContain(path.join('css', 'theme.css'))
            for (const file of files) {
                const css = withoutComments(fs.readFileSync(path.join(builds[name].public, file), 'utf-8'))
                for (const url of urlsOf(css)) {
                    if (file === path.join('css', 'theme.css')) {
                        // relative, so it survives base_path; inside /fonts/tresen/
                        expect(url).toMatch(FONT_URL)
                        const target = path.resolve(builds[name].public, 'css', url)
                        expect(target.startsWith(path.join(builds[name].public, 'fonts', 'tresen') + path.sep), url).toBe(true)
                        expect(fs.existsSync(target), url).toBe(true)
                    } else {
                        expect(sameOrigin(url) || url.startsWith('data:'), `${file}: ${url}`).toBe(true)
                    }
                }
                expect(css, file).not.toMatch(/@import/)
                expect(css, file).not.toMatch(/https?:\/\//)
            }
        })
    }

    it('assets/ contains no http:// or https:// outside comments and licence texts, and only the theme\'s fonts', () => {
        const files = listFiles(ASSETS, ['.css', '.svg', '.json', '.webmanifest', '.html'])
        expect(files).toContain(path.join('css', 'theme.css'))
        for (const file of files) {
            expect(withoutComments(fs.readFileSync(path.join(ASSETS, file), 'utf-8')), file).not.toMatch(/https?:\/\//)
        }
        expect(listFiles(ASSETS, ['.woff', '.woff2', '.ttf', '.otf', '.eot']).sort())
            .toEqual(FONT_FILES.map((file) => path.join('fonts', 'tresen', file)).sort())
    })

    it('links root-absolute extra_css entries after the theme\'s stylesheet and drops every other one', () => {
        for (const { file, html } of pages(builds.overrides.public)) {
            expect(stylesheetsOf(html), file).toEqual(['/css/theme.css', '/css/site.css'])
            expect(html, file).not.toMatch(/example\.org\/[xyztrn]\.css/)
            expect(html, file).not.toContain('relative.css')
        }
        expect(fs.existsSync(path.join(builds.overrides.public, 'css', 'site.css'))).toBe(true)
    })

    it('links only the theme\'s stylesheet when extra_css is the default []', () => {
        for (const { file, html } of pages(builds.default.public)) expect(stylesheetsOf(html), file).toEqual(['/css/theme.css'])
    })
})

describe('Fonts (§S19.7, §S22)', () => {
    const css = withoutComments(fs.readFileSync(path.join(ASSETS, 'css', 'theme.css'), 'utf-8'))
    const faces = [...css.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1])
    const FACES = [
        { family: 'Bodoni Moda Variable', style: 'normal', weight: '400 900', file: 'bodoni-moda-latin-opsz-normal.woff2' },
        { family: 'Bodoni Moda Variable', style: 'italic', weight: '400 900', file: 'bodoni-moda-latin-opsz-italic.woff2' },
        { family: 'Karla Variable', style: 'normal', weight: '200 800', file: 'karla-latin-wght-normal.woff2' },
    ]

    it('declares Bodoni Moda upright and italic and Karla, first, swapping, with their weight axes', () => {
        expect(css.trim().startsWith('@font-face')).toBe(true)
        expect(faces).toHaveLength(FACES.length)
        FACES.forEach(({ family, style, weight, file }, i) => {
            const face = faces[i]
            expect(face).toMatch(new RegExp(`font-family:\\s*'${family}';`))
            expect(face).toMatch(new RegExp(`font-style:\\s*${style};`))
            expect(face).toMatch(/font-display:\s*swap;/)
            expect(face).toMatch(new RegExp(`font-weight:\\s*${weight};`))
            expect(face).toMatch(/unicode-range:\s*U\+0000-00FF,/)
            expect(face).toContain(`src: url('../fonts/tresen/${file}') format('woff2-variations');`)
        })
    })

    it('has no url() outside the @font-face rules, and every url() resolves to a shipped file', () => {
        const urls = urlsOf(css)
        expect(urls).toHaveLength(faces.length)
        for (const url of urls) {
            expect(url).toMatch(FONT_URL)
            expect(fs.existsSync(path.resolve(ASSETS, 'css', url)), url).toBe(true)
        }
    })

    for (const [file, sha256] of Object.entries(FONT_SHA256)) {
        it(`ships ${file} of @fontsource-variable 5.3.0, unchanged`, () => {
            const bytes = fs.readFileSync(path.join(FONTS, file))
            expect(bytes.subarray(0, 4).toString('latin1')).toBe('wOF2')
            expect(crypto.createHash('sha256').update(bytes).digest('hex')).toBe(sha256)
        })
    }

    for (const [family, authors] of [['bodoni-moda', 'The Bodoni Moda Project Authors'], ['karla', 'The Karla Project Authors']]) {
        it(`ships ${family}'s licence, the SIL Open Font License 1.1, next to the font`, () => {
            const licence = fs.readFileSync(path.join(FONTS, `LICENSE-${family}.txt`), 'utf-8')
            expect(licence).toContain(authors)
            expect(licence).toMatch(/SIL Open Font License, Version 1\.1/)
        })
    }
})
