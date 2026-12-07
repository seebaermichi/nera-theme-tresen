// "No unlisted plugin coupling" from the shared suite: every class selector
// in theme.css is a public class or a listed plugin class, plugin-navigation
// is styled only under .site-header__nav, social-media-links only under
// .site-footer, and the contact form's hidden parts are left alone. With it
// what the theme demands of its stylesheet: motion and focus, its own
// custom properties, the Tresen look (§S19.9, §S20).
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { couplingSuite } from '@nera-static/test-utils/theme'
import { PLUGIN_CLASSES, PUBLIC_CLASSES, UNSTYLED_PLUGIN_CLASSES } from './contract.js'
import { ROOT } from './variants.js'

couplingSuite({
    root: ROOT,
    classes: PUBLIC_CLASSES,
    plugins: PLUGIN_CLASSES,
    minClasses: 60,
    scopes: { 'nav': '.site-header__nav', 'social-media-links': '.site-footer' },
    unstyled: UNSTYLED_PLUGIN_CLASSES,
})

const css = fs.readFileSync(path.join(ROOT, 'assets', 'css', 'theme.css'), 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '')

// The declarations of the rule in `source` whose prelude is exactly `selector`.
const ruleOf = (selector, source = css) => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/,\s*/g, ',\\s*')
    return new RegExp(`(^|\\n)${escaped}\\s*\\{([^}]*)\\}`).exec(source)?.[2] ?? ''
}

// The index of the `}` that closes the block whose `{` is at `open`.
const closingBrace = (source, open) => {
    let depth = 0
    let end = open
    for (; end < source.length; end++) {
        if (source[end] === '{') depth++
        else if (source[end] === '}' && --depth === 0) break
    }
    return end
}

// The body of the first `@media <query>` block, its rules unindented.
const mediaBody = (query) => {
    const head = `@media ${query} {`
    const start = css.indexOf(head)
    if (start === -1) return ''
    const open = start + head.length - 1
    return css.slice(open + 1, closingBrace(css, open)).replace(/\n {4}/g, '\n')
}

// `css` without the body of every `@media (prefers-reduced-motion: no-preference)`.
const outsideNoPreference = () => {
    let out = css
    for (;;) {
        const start = out.search(/@media\s*\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)\s*\{/)
        if (start === -1) return out
        out = out.slice(0, start) + out.slice(closingBrace(out, out.indexOf('{', start)) + 1)
    }
}

describe('Motion', () => {
    it('has no animation and no smooth scrolling', () => {
        expect(css).not.toMatch(/(^|[\s;{])animation(-name)?\s*:/m)
        expect(css).not.toMatch(/scroll-behavior\s*:\s*smooth/)
    })

    it('has transitions only inside @media (prefers-reduced-motion: no-preference)', () => {
        expect(css).toMatch(/@media\s*\(\s*prefers-reduced-motion\s*:\s*no-preference\s*\)/)
        expect(css).toMatch(/transition\s*:/)
        expect(outsideNoPreference()).not.toMatch(/transition(-[\w-]+)?\s*:/)
    })
})

describe('Focus', () => {
    it('gives :focus-visible a 3px outline in the focus token', () => {
        expect(ruleOf(':focus-visible')).toMatch(/outline:\s*3px solid var\(--tresen-focus\);/)
        expect(css).toMatch(/--tresen-focus:\s*var\(--theme-color-focus, #1d4fb0\);/)
    })

    it('switches the outline to bg on the two green bands, footer and stack board', () => {
        expect(ruleOf('.site-footer :focus-visible')).toMatch(/outline-color:\s*var\(--tresen-bg\);/)
        expect(ruleOf('.stack-group :focus-visible')).toMatch(/outline-color:\s*var\(--tresen-bg\);/)
    })

    it('shows the skip link when it has focus', () => {
        expect(ruleOf('.skip-link')).toMatch(/left:\s*-999rem;/)
        expect(ruleOf('.skip-link:focus')).toMatch(/left:\s*0;/)
    })
})

describe('Contact form', () => {
    it('draws the field edge in muted, not border (its 3:1 is checked in contrast.test.js)', () => {
        const input = ruleOf('.contact-form__input')
        expect(input).toMatch(/border:\s*1px solid var\(--tresen-muted\);/)
        expect(input).toMatch(/background:\s*var\(--tresen-field\);/)
    })

    it('keeps the error edge in the focus token, after the plain field so it wins', () => {
        expect(ruleOf('.contact-form__input--error')).toMatch(/border-color:\s*var\(--tresen-focus\);/)
        expect(css.indexOf('\n.contact-form__input--error {')).toBeGreaterThan(css.indexOf('\n.contact-form__input {'))
    })
})

describe('Custom properties', () => {
    it('declares only --tresen-* properties (the --theme-* tokens come from the page)', () => {
        const declared = [...css.matchAll(/(?:^|[\s;{])(--[\w-]+)\s*:/g)].map((m) => m[1])
        expect(declared.length).toBeGreaterThan(15)
        for (const name of declared) expect(name).toMatch(/^--tresen-[a-z]+(-[a-z]+)*$/)
    })

    it('reads every --tresen-* property it uses from a declaration', () => {
        const declared = new Set([...css.matchAll(/(?:^|[\s;{])(--tresen-[\w-]+)\s*:/g)].map((m) => m[1]))
        for (const [, name] of css.matchAll(/var\((--tresen-[\w-]+)\)/g)) expect(declared.has(name), name).toBe(true)
    })
})

describe('The Tresen look (§S19.9, §S20)', () => {
    it('sets headings in Bodoni Moda italic, weight 500, and text in Karla', () => {
        const headings = ruleOf('h1, h2, h3')
        expect(headings).toMatch(/font-family:\s*var\(--tresen-font-heading\);/)
        expect(headings).toMatch(/font-style:\s*italic;/)
        expect(headings).toMatch(/font-weight:\s*500;/)
        expect(ruleOf('body')).toMatch(/font-family:\s*var\(--tresen-font-body\);/)
    })

    it('draws the arch from one alias, round on top, on cards, child-page pictures and the picture pair', () => {
        expect(css).toMatch(/--tresen-arch:\s*999px 999px 0\.75rem 0\.75rem;/)
        for (const selector of [
            '.cards:not(.cards--list) .card',
            '.cards--list .card__image',
            '.page__body > p:has(> picture + picture) > picture:first-child img',
        ]) {
            expect(ruleOf(selector), selector).toMatch(/border-radius:\s*var\(--tresen-arch\);/)
        }
    })

    it('keeps the hero one column, the picture first and the headline on an arch rising into it', () => {
        expect(ruleOf('.hero__inner')).toMatch(/grid-template-columns:\s*minmax\(0, 1fr\);/)
        // no second column anywhere, at no width (D3)
        expect(css.match(/\.hero__inner[^{,]*\{[^}]*grid-template-columns/g)).toHaveLength(1)
        expect(ruleOf('.hero__media')).toMatch(/order:\s*-1;/)
        const title = ruleOf('.hero__title')
        expect(title).toMatch(/margin-top:\s*-7rem;/)
        expect(title).toMatch(/padding:\s*5rem 3rem 0;/)
        expect(title).toMatch(/border-radius:\s*23rem 23rem 0 0 \/ 9rem 9rem 0 0;/)
        expect(title).toMatch(/background:\s*var\(--tresen-bg\);/)
        const phone = ruleOf('.hero__title', mediaBody('(max-width: 47.99em)'))
        expect(phone).toMatch(/margin-top:\s*-4rem;/)
        expect(phone).toMatch(/border-radius:\s*12rem 12rem 0 0 \/ 6rem 6rem 0 0;/)
    })

    it('stands the arch on surface without a picture, below the header, its top padding kept (D3)', () => {
        const selector = '.hero__inner:has(> .hero__media:empty) .hero__title'
        const wide = ruleOf(selector)
        expect(wide).toMatch(/background:\s*var\(--tresen-surface\);/)
        expect(wide).toMatch(/margin-top:\s*calc\(var\(--tresen-space\) \* 2\);/)
        const phone = ruleOf(selector, mediaBody('(max-width: 47.99em)'))
        expect(phone).toMatch(/margin-top:\s*var\(--tresen-space\);/)
        // the top padding of .hero__title (5rem, 3.25rem on phones) stays
        for (const rule of [wide, phone]) expect(rule).not.toMatch(/padding(-top|-block)?\s*:/)
    })

    it('reads tables as a menu card: dotted rules, prices on one line, an empty header row hidden', () => {
        expect(ruleOf('.page__body :where(th, td)')).toMatch(/border-bottom:\s*2px dotted var\(--tresen-border\);/)
        expect(ruleOf('.page__body td:last-child')).toMatch(/white-space:\s*nowrap;/)
        expect(ruleOf('.page__body thead:not(:has(th:not(:empty)))')).toMatch(/display:\s*none;/)
        // a single empty cell stays, or a partly empty header row would shift its columns
        expect(css).not.toMatch(/th:empty\s*[,{]/)
    })

    it('sets two pictures of one paragraph side by side', () => {
        const pair = ruleOf('.page__body > p:has(> picture + picture)')
        expect(pair).toMatch(/display:\s*grid;/)
        expect(pair).toMatch(/grid-template-columns:\s*1fr 1fr;/)
    })

    it('styles blockquote, numbered steps and figure.nera-image', () => {
        expect(ruleOf('.page__body blockquote')).toMatch(/font-family:\s*var\(--tresen-font-heading\);/)
        expect(ruleOf('.page__body ol')).toMatch(/counter-reset:\s*step;/)
        expect(ruleOf('.page__body ol > li')).toMatch(/counter-increment:\s*step;/)
        expect(ruleOf('.page__body ol > li::before')).toMatch(/content:\s*counter\(step\);/)
        expect(ruleOf('.page__body:not(.gallery) > figure')).toMatch(/max-width:\s*48rem;/)
        expect(ruleOf('.nera-image__caption')).toMatch(/color:\s*var\(--tresen-muted\);/)
    })

    it('sets a one-page section off as a double-ruled box, its first and last child flush', () => {
        const section = ruleOf('.page__body > section')
        expect(section).toMatch(/border:\s*1px solid var\(--tresen-text\);/)
        expect(section).toMatch(/outline:\s*1px solid var\(--tresen-text\);/)
        expect(section).toMatch(/outline-offset:\s*5px;/)
        expect(ruleOf('.page__body > section > :first-child, .page__body > section > a:empty:first-child + *')).toMatch(/margin-top:\s*0;/)
        expect(ruleOf('.page__body > section > :last-child')).toMatch(/margin-bottom:\s*0;/)
    })

    it('lays the stack group out as a full-width green board, and the footer green', () => {
        const board = ruleOf('.site-main > .stack-group')
        expect(board).toMatch(/max-width:\s*none;/)
        expect(board).toMatch(/background:\s*var\(--tresen-text\);/)
        expect(board).toMatch(/color:\s*var\(--tresen-bg\);/)
        const footer = ruleOf('.site-footer')
        expect(footer).toMatch(/background:\s*var\(--tresen-text\);/)
        expect(footer).toMatch(/color:\s*var\(--tresen-bg\);/)
    })

    it('hides every unfilled seam wrapper in one rule', () => {
        expect(ruleOf('.hero__media:empty, .card__media:empty, .contact__form:empty, .site-footer__col:empty')).toMatch(/display:\s*none;/)
        // no second rule hides one of them (the :has() of the hero is no such rule)
        const hides = /(^|,)\s*\.(hero__media|card__media|contact__form|site-footer__col):empty\s*[,{]/gm
        expect(css.match(hides)).toHaveLength(4)
    })
})
