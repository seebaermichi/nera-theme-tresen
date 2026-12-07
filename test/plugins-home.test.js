// The home pages (§S19.1–§S19.5, §S22): `facts` after the hero (and after
// the page header on default and gallery pages); plugin-stacks fills the
// stack-group seam through the fixture's override, three stacks per
// language in `stack_order` (§S22 names two; Café Lotte's board has three);
// plugin-one-page merges "This week" into each home page's div.page__body.
// Without the plugins (noplugins) the sources render nothing, and every
// build stays clean (build.test.js, validate.test.js).
import path from 'node:path'
import { describe, expect, inject, it } from 'vitest'
import { countTags, elementByClass, frontmatter, listFiles, page, pages, stripTags } from '@nera-static/test-utils'
import { FACTS, SITE, STACK_FILES } from './variants.js'

const builds = inject('builds')
const pagesDir = path.join(SITE, 'pages')

const mainOf = (build, file) => elementByClass(page(build.public, file), 'main', 'site-main')
// The text of every element with `className`, in document order.
const textsByClass = (html, tag, className) =>
    [...html.matchAll(new RegExp(`<${tag} class="${className}">([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => stripTags(m[1]).trim())
// The fixture's source pages under `dir`, with their frontmatter.
const sources = (dir) => listFiles(path.join(pagesDir, dir), ['.md']).map((file) => frontmatter(path.join(pagesDir, dir, file)))

const HOMES = [
    { file: 'index.html', lang: 'en', stacks: 'stacks', sections: 'home', anchor: 'this-week', heading: 'This week' },
    { file: 'de/index.html', lang: 'de', stacks: 'de/stacks', sections: 'de/home', anchor: 'diese-woche', heading: 'Diese Woche' },
]

// Each div.facts__item of the dl.facts in `html` as "label: value".
const PAIR = /<dt class="facts__label">([^<]*)<\/dt>\s*<dd class="facts__value">([^<]*)<\/dd>/g
const pairs = (html) => [...elementByClass(html, 'dl', 'facts').matchAll(PAIR)].map((m) => `${m[1]}: ${m[2]}`)
const asPairs = (list) => list.map(({ label, value }) => `${label}: ${value}`)
// dl.facts between the page header and the div of class `bodyClass`.
const factsAfterHeader = (bodyClass) =>
    new RegExp(`</header>\\s*<dl class="facts">[\\s\\S]*?</dl>\\s*<div class="${bodyClass}">`)
// The stack titles of a home page's stack group, in page order.
const stackTitles = (build, file) => textsByClass(elementByClass(mainOf(build, file), 'div', 'stack-group'), 'p', 'stack-group__title')

const HOME_FACTS = {
    'index.html': ['Kitchen: 8 am – 3 pm', 'Cakes: Baked every morning', 'Seats: 34 and a terrace', 'Dogs: Welcome'],
    'de/index.html': ['Küche: 8 – 15 Uhr', 'Kuchen: Jeden Morgen gebacken', 'Plätze: 34 und eine Terrasse', 'Hunde: Willkommen'],
}

describe('facts (§S19.2)', () => {
    it('home: the four pairs as dl.facts between the hero and the body', () => {
        for (const [file, expected] of Object.entries(HOME_FACTS)) {
            const main = mainOf(builds.default, file)
            expect(pairs(main), file).toEqual(expected)
            expect(countTags(elementByClass(main, 'dl', 'facts'), 'div'), file).toBe(4)
            expect(main, file).toMatch(/<\/section>\s*<dl class="facts">[\s\S]*?<\/dl>\s*<div class="page__body">/)
        }
    })

    it('renders one dl.facts at most, and only on the pages whose frontmatter has pairs', () => {
        const withFacts = pages(builds.default.public).filter(({ html }) => html.includes('<dl class="facts">')).map(({ file }) => file).sort()
        expect(withFacts).toEqual([path.join('de', 'index.html'), 'index.html'])
        for (const { file, html } of pages(builds.default.public)) expect(html.split('<dl class="facts">').length, file).toBeLessThanOrEqual(2)
    })

    it('facts variant, home: an entry without value takes no place, and a fifth complete pair is ignored', () => {
        const home = frontmatter(path.join(builds.facts.site, 'pages', 'index.md'))
        expect(home.facts).toHaveLength(6)
        expect(home.facts[0]).toEqual({ label: FACTS.incomplete })
        expect(home.facts[5]).toEqual(FACTS.fifth)

        const main = mainOf(builds.facts, 'index.html')
        expect(pairs(main)).toEqual(HOME_FACTS['index.html'])
        expect(stripTags(main)).not.toContain(FACTS.incomplete)
        expect(stripTags(main)).not.toContain(FACTS.fifth.label)
    })

    it('facts variant, default and gallery page: the pairs after the page header, before the body', () => {
        const menu = mainOf(builds.facts, 'menu/breakfast.html')
        expect(menu).toMatch(factsAfterHeader('page__body'))
        expect(pairs(menu)).toEqual(asPairs(FACTS.default))
        const room = mainOf(builds.facts, 'room.html')
        expect(room).toMatch(factsAfterHeader('page__body gallery'))
        expect(pairs(room)).toEqual(asPairs(FACTS.gallery))
    })

    it('facts variant: a list of incomplete entries and an empty list render no dl', () => {
        expect(frontmatter(path.join(builds.facts.site, 'pages', 'menu', 'lunch.md')).facts).toEqual([{ label: 'Since' }, { value: '2017' }])
        expect(frontmatter(path.join(builds.facts.site, 'pages', 'opening-hours.md')).facts).toEqual([])
        for (const file of ['menu/lunch.html', 'opening-hours.html']) {
            const main = mainOf(builds.facts, file)
            expect(main, file).not.toContain('facts')
            expect(main, file).toMatch(/<\/header>\s*<div class="page__body">/)
        }
    })
})

describe('plugin-stacks in the stack-group seam (§S19.3)', () => {
    it('the fixture writes three stacks per language in group home, without a layout', () => {
        for (const { stacks, lang } of HOMES) {
            expect(listFiles(path.join(pagesDir, stacks), ['.md']).sort(), lang).toEqual(STACK_FILES)
            const metas = sources(stacks)
            expect(metas.map((meta) => meta.stack_order).sort(), lang).toEqual([1, 2, 3])
            for (const meta of metas) {
                expect(meta, lang).toMatchObject({ type: 'stack', stack_group: 'home', lang })
                expect(meta.layout, lang).toBeUndefined()
            }
        }
    })

    it('follows stack_order, not the file names: the reordered variant reverses the three items', () => {
        for (const { file, stacks } of HOMES) {
            const titles = [...sources(stacks)].sort((a, b) => a.stack_order - b.stack_order).map((meta) => meta.title)
            expect(stackTitles(builds.default, file), file).toEqual(titles)
            expect(stackTitles(builds.reordered, file), file).toEqual([...titles].reverse())
        }
    })

    for (const { file, lang, stacks } of HOMES) {
        it(`${file}: three article.stack-group__item of its language, in stack_order, after the cards`, () => {
            const main = mainOf(builds.default, file)
            const group = elementByClass(main, 'div', 'stack-group')
            expect(countTags(group, 'article')).toBe(3)
            expect(group.match(/<article class="stack-group__item">/g)).toHaveLength(3)
            const titles = [...sources(stacks)].sort((a, b) => a.stack_order - b.stack_order).map((meta) => meta.title)
            expect(textsByClass(group, 'p', 'stack-group__title'), lang).toEqual(titles)
            // each item: the stack's content in the body, then its title
            const item = /<article class="stack-group__item">\s*<div class="stack-group__body">\s*<p>\s*<strong>/
            expect(group).toMatch(new RegExp(`^\\s*${item.source}[\\s\\S]*?<\\/div>\\s*<p class="stack-group__title">`))
            expect(main).toMatch(/<\/ul>\s*<div class="stack-group">/)
        })
    }

    it('the stack titles are p, not headings: no heading inside the group', () => {
        for (const { file } of HOMES) {
            const group = elementByClass(mainOf(builds.default, file), 'div', 'stack-group')
            expect(group, file).not.toMatch(/<h[1-6][\s>]/)
        }
    })

    it('the stack and one-page sources render no page of their own, with or without the plugins', () => {
        for (const build of [builds.default, builds.noplugins]) {
            const files = listFiles(build.public, ['.html'])
            expect(files.some((file) => /(^|[\\/])(stacks|home)[\\/]/.test(file)), build.name).toBe(false)
        }
    })

    it('without plugin-stacks nothing of the stacks reaches the home pages', () => {
        for (const { file, stacks } of HOMES) {
            const main = mainOf(builds.noplugins, file)
            expect(main, file).not.toContain('stack-group')
            for (const meta of sources(stacks)) expect(main, file).not.toContain(meta.title)
        }
    })
})

describe('plugin-one-page on the home pages (§S19.5)', () => {
    for (const { file, sections, anchor, heading } of HOMES) {
        it(`${file}: the merged source is a section inside div.page__body, after the page's own content`, () => {
            const [meta] = sources(sections)
            expect(meta.layout).toBeUndefined()
            expect(meta.add_to_page).toBe(`/${file}`)
            expect(meta.anchor_id).toBe(anchor)

            const body = elementByClass(mainOf(builds.default, file), 'div', 'page__body')
            // the page's own Markdown (heading, text, the picture pair), then
            // the bare section, last in the body
            expect(body).toMatch(/^\s*<h2>[^<]+<\/h2>\s*<p>[^<]+<\/p>\s*<p>\s*<picture>[\s\S]*<\/p>\s*<section>/)
            const section = `<section>\\s*<a id="${anchor}"></a>\\s*<h2>${heading}</h2>\\s*` +
                '<table>[\\s\\S]*?</table>\\s*</section>'
            expect(body).toMatch(new RegExp(`${section}\\s*$`))
            expect(countTags(body, 'section')).toBe(1)
        })
    }

    it('without plugin-one-page the home pages hold no section in div.page__body', () => {
        for (const { file, anchor, heading } of HOMES) {
            const body = elementByClass(mainOf(builds.noplugins, file), 'div', 'page__body')
            expect(body, file).not.toContain('<section')
            expect(body, file).not.toContain(anchor)
            expect(body, file).not.toContain(heading)
        }
    })
})
