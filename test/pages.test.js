// The page-level behaviour of §S3.1 and §S2.7/§S2.8 on the built fixture
// Café Lotte: the shell on every page; no phone link in the header (§S19.6
// does not apply to Tresen); hero with and without a picture, cards,
// opening hours, address, list order, gallery figures, the menu tables and
// the picture pair (§S20), footer and language switch as the spec renders
// them; and every theme string translated on German pages (§S6, item 7).
import path from 'node:path'
import { describe, expect, inject, it } from 'vitest'
import { attr, countTags, elementByClass, loadYaml, page, pages, stripTags, tags } from '@nera-static/test-utils'
import { T_KEYS } from './contract.js'
import { SITE } from './variants.js'

const builds = inject('builds')
const pub = builds.default.public
const app = loadYaml(path.join(SITE, 'config', 'app.yaml'))
const theme = loadYaml(path.join(SITE, 'config', 'theme.yaml'))

const isGerman = (file) => file.startsWith(`de${path.sep}`)
const hrefsOf = (html, className) =>
    tags(html, 'a').filter((a) => new RegExp(`\\b${className}\\b`).test(attr(a, 'class') || '')).map((a) => attr(a, 'href'))
// The rows of the first opening-hours list, each as plain text.
const hoursRows = (html) => /<dl class="opening-hours">([\s\S]*?)<\/dl>/.exec(html)[1].split('<div class="opening-hours__row">').slice(1).map(stripTags)
const mainOf = (build, file) => elementByClass(page(build.public, file), 'main', 'site-main')
// Every <table> of `html`, in document order.
const tables = (html) => [...html.matchAll(/<table>[\s\S]*?<\/table>/g)].map((m) => m[0])

// The menu pages built from Markdown tables (`| | |` header rows), and how
// many tables each holds.
const MENU_TABLES = {
    'menu/breakfast.html': 2,
    'menu/lunch.html': 1,
    'menu/cakes.html': 2,
    'de/karte/fruehstueck.html': 2,
    'de/karte/mittag.html': 1,
    'de/karte/kuchen.html': 2,
}
// The header row markdown-it writes for `| | |` over `|---|---:|`: two
// literally empty cells, which theme.css hides with `thead th:empty`.
const EMPTY_HEAD = new RegExp(
    /^<table>\s*<thead>\s*<tr>\s*<th><\/th>\s*/.source +
    /<th style="text-align:right"><\/th>\s*<\/tr>\s*<\/thead>\s*<tbody>/.source,
)
// Two pictures side by side in one paragraph (`.page__body > p:has(> picture + picture)`).
const PICTURE_PAIR = /<p>\s*(<picture>[\s\S]*?<\/picture>)\s*(<picture>[\s\S]*?<\/picture>)\s*<\/p>/g

describe('Every built page', () => {
    it('has one <h1>, one main#main, the skip link first and no target="_blank"', () => {
        for (const { file, html } of pages(pub)) {
            expect(countTags(html, 'h1'), file).toBe(1)
            expect(countTags(html, 'main'), file).toBe(1)
            expect(html, file).toMatch(/<main class="site-main" id="main">/)
            expect(html, file).toMatch(/<body><a class="skip-link" href="#main">/)
            expect(html, file).not.toMatch(/target="_blank"/)
        }
    })

    // lang: no `lang` in config/app.yaml nor in the English pages, so their
    // <html lang> is the fallback `en`
    for (const name of ['default', 'lang']) {
        it(`${name}: carries the page language in <html lang>`, () => {
            for (const { file, html } of pages(builds[name].public)) {
                expect(html, file).toMatch(isGerman(file) ? /<html lang="de">/ : /<html lang="en">/)
            }
        })
    }

    it('has scripts only from plugin-contact-form, inside div.contact__form of the contact pages', () => {
        for (const { file, html } of pages(pub)) {
            const isContact = ['contact.html', path.join('de', 'kontakt.html')].includes(file)
            expect(countTags(html, 'script'), file).toBe(isContact ? 2 : 0)
            if (!isContact) continue
            const form = elementByClass(html, 'div', 'contact__form')
            expect(tags(form, 'script'), file).toEqual([' type="application/json" data-contact-config', ' src="/_nera/contact-form.js"'])
        }
    })

    it('labels every <nav>', () => {
        for (const { file, html } of pages(pub)) {
            for (const attrs of tags(html, 'nav')) expect(attr(attrs, 'aria-label'), file).toBeTruthy()
        }
    })

    it('has no phone link in the header although app.business.phone is set: brand, navigation, language switch', () => {
        expect(app.business.phone).toBeTruthy()
        for (const { file, html } of pages(pub)) {
            const header = elementByClass(html, 'header', 'site-header')
            expect(header, file).not.toContain('site-header__phone')
            expect(header, file).not.toContain('tel:')
            expect(header, file).toMatch(/<\/nav>\s*<nav class="lang-switch"[^>]*>[\s\S]*<\/nav>\s*<\/div>\s*$/)
        }
    })
})

describe('Page types (§S3.1)', () => {
    it('home: the hero holds the <h1>, the text, both buttons and the picture from the hero-media seam', () => {
        const hero = elementByClass(page(pub, 'index.html'), 'section', 'hero')
        expect(hero).toMatch(new RegExp(
            /^\s*<div class="hero__inner">\s*/.source +
            /<h1 class="hero__title">Coffee, cake and a long counter\.<\/h1>\s*<p class="hero__text">/.source,
        ))
        expect(hero).toContain('<p class="hero__actions"><a class="button" href="/menu/index.html">See the menu</a><a class="button button--secondary" href="/contact.html">Find us</a></p>')
        const media = elementByClass(hero, 'div', 'hero__media')
        expect(media).toMatch(/<picture>/)
        expect(media).toMatch(new RegExp(
            /<img class="hero__image" [^>]*alt="A café with wooden tables, a bar and a patterned tile floor"/.source +
            /[^>]*loading="eager" fetchpriority="high">/.source,
        ))
        expect(page(pub, 'de/index.html')).toContain('<h1 class="hero__title">Kaffee, Kuchen und eine lange Theke.</h1>')
    })

    it('home without a picture (nopicture): div.hero__media stays literally empty, the rest of the hero stays', () => {
        const hero = elementByClass(page(builds.nopicture.public, 'index.html'), 'section', 'hero')
        expect(hero).toContain('<div class="hero__media"></div>')
        expect(hero).not.toMatch(/<picture|<img/)
        expect(hero).toContain('<h1 class="hero__title">Coffee, cake and a long counter.</h1>')
        expect(hero).toContain('<p class="hero__actions">')
        // the German home page keeps its picture
        expect(elementByClass(page(builds.nopicture.public, 'de/index.html'), 'div', 'hero__media')).toMatch(/<img class="hero__image"/)
    })

    it('home: hero, facts, body, then the cards under cards_title with h3 titles, the stack group and div.visit', () => {
        const main = mainOf(builds.default, 'index.html')
        const order = ['<section class="hero">', '<dl class="facts">', '<div class="page__body">', '<h2 class="cards__title">On the menu</h2>', '<ul class="cards">', '<div class="stack-group">', '<div class="visit">']
        const at = order.map((marker) => main.indexOf(marker))
        expect(at.every((i) => i >= 0)).toBe(true)
        expect([...at].sort((a, b) => a - b)).toEqual(at)
        const cards = elementByClass(main, 'ul', 'cards')
        expect(countTags(cards, 'li')).toBe(3)
        expect(countTags(cards, 'h2')).toBe(0)
        expect(cards).toContain('<h3 class="card__title"><a class="card__link" href="/menu/breakfast.html">Breakfast</a></h3>')
    })

    it('default: header with h1 and lead, then the body; no cards, no hours without show_hours', () => {
        const main = mainOf(builds.default, 'menu/breakfast.html')
        expect(main).toMatch(new RegExp(
            /^\s*<header class="page__header">\s*<h1 class="page__title">Breakfast<\/h1>\s*/.source +
            /<p class="page__lead">Until noon\. All day on Saturday and Sunday\.<\/p>\s*/.source +
            /<\/header>\s*<div class="page__body">/.source,
        ))
        expect(main).not.toMatch(/class="cards|opening-hours/)
        // no lead either: only header and body
        const imprint = mainOf(builds.default, 'imprint.html')
        expect(imprint).not.toMatch(/page__lead|class="cards|opening-hours/)
    })

    it('default with show_hours: the opening hours from app.business, days and note through t()', () => {
        const main = mainOf(builds.default, 'opening-hours.html')
        expect(hoursRows(main)).toEqual(['Tue–Fri 08:00 – 18:00', 'Sat–Sun 09:00 – 18:00', 'Mon Closed'])
        expect(main).toContain('<dd class="opening-hours__time"><time datetime="08:00">08:00</time> – <time datetime="18:00">18:00</time></dd>')
        expect(main).toContain('<p class="opening-hours__note">Kitchen until 3 pm.</p>')
        const de = mainOf(builds.default, 'de/oeffnungszeiten.html')
        expect(hoursRows(de)).toEqual(['Di–Fr 08:00 – 18:00', 'Sa–So 09:00 – 18:00', 'Mo Geschlossen'])
        expect(de).toContain('<p class="opening-hours__note">Küche bis 15 Uhr.</p>')
    })

    for (const [lang, heading, files] of [
        ['en', 'Opening hours', ['index.html', 'opening-hours.html']],
        ['de', 'Öffnungszeiten', ['de/index.html', 'de/oeffnungszeiten.html']],
    ]) {
        it(`home and default with show_hours (${lang}): one h2 "${heading}" directly before the hours`, () => {
            for (const file of files) {
                const main = mainOf(builds.default, file)
                expect(main, file).toMatch(new RegExp(`<h2>${heading}</h2>\\s*<dl class="opening-hours">`))
                expect(main.split(`<h2>${heading}</h2>`), file).toHaveLength(2)
            }
        })
    }

    it('contact: header, body, then the form next to the aside with address and opening hours', () => {
        const contact = elementByClass(page(pub, 'contact.html'), 'div', 'contact')
        expect(contact).toMatch(/^\s*<div class="contact__form">\s*<form class="contact-form"/)
        const aside = elementByClass(contact, 'aside', 'contact__aside')
        expect(aside).toMatch(/^\s*<h2>Contact details<\/h2>\s*<address class="address">/)
        expect(aside).toMatch(/<\/address>\s*<h2>Opening hours<\/h2>\s*<dl class="opening-hours">/)
        expect(elementByClass(page(pub, 'de/kontakt.html'), 'aside', 'contact__aside')).toMatch(/<h2>Kontakt<\/h2>[\s\S]*<h2>Öffnungszeiten<\/h2>/)
    })

    it('address: one line per set field, phone as a tel: link without spaces, no email when none is set', () => {
        const address = /<address class="address">([\s\S]*?)<\/address>/.exec(page(pub, 'contact.html'))[1]
        expect(address).toBe(
            '<span class="address__line">Weserstraße 41</span><span class="address__line">12045 Berlin</span><span class="address__line">Germany</span>' +
            '<span class="address__line">Phone: <a class="address__link" href="tel:+49301234567">+49 30 1234567</a></span>',
        )
        expect(page(pub, 'de/kontakt.html')).toContain('<span class="address__line">Telefon: <a class="address__link" href="tel:+49301234567">')
        expect(page(pub, 'contact.html')).not.toContain('mailto:')
    })

    for (const [lang, file, expected] of [
        ['en', 'menu/index.html', [
            ['/menu/breakfast.html', 'Breakfast', 'Eggs, sourdough and bircher, until noon'],
            ['/menu/lunch.html', 'Lunch', 'One soup, one tart, one salad, from 12 to 3'],
            ['/menu/cakes.html', 'Cake and coffee', 'Cakes baked every morning, coffee from two streets away'],
        ]],
        ['de', 'de/karte/index.html', [
            ['/de/karte/fruehstueck.html', 'Frühstück', 'Eier, Sauerteig und Bircher, bis mittags'],
            ['/de/karte/mittag.html', 'Mittag', 'Eine Suppe, eine Tarte, ein Salat, von 12 bis 15 Uhr'],
            ['/de/karte/kuchen.html', 'Kuchen und Kaffee', 'Jeden Morgen gebackene Kuchen, Kaffee von zwei Straßen weiter'],
        ]],
    ]) {
        it(`list (${lang}): one card per child page of its language, by order, with its description`, () => {
            const list = elementByClass(page(pub, file), 'ul', 'cards cards--list')
            expect(countTags(list, 'li')).toBe(3)
            const card = new RegExp(
                /<h2 class="card__title"><a class="card__link" href="([^"]+)">([^<]+)<\/a><\/h2>\s*/.source +
                /<p class="card__text">([^<]+)<\/p>/.source,
                'g',
            )
            expect([...list.matchAll(card)].map((m) => [m[1], m[2], m[3]])).toEqual(expected)
            // every card has the media seam, filled from the child page's image
            expect(list.match(/<div class="card__media">/g)).toHaveLength(3)
            expect(list.match(/<img class="card__image" [^>]*loading="lazy"/g)).toHaveLength(3)
        })
    }

    it('gallery: every captioned image is a figure.nera-image directly in div.page__body.gallery', () => {
        for (const file of ['room.html', 'de/raum.html']) {
            const html = page(pub, file)
            expect(html, file).toMatch(new RegExp(
                /<header class="page__header">\s*<h1 class="page__title">[^<]+<\/h1>\s*/.source +
                /<p class="page__lead">[^<]+<\/p>\s*/.source +
                /<\/header>\s*<div class="page__body gallery">\s*<figure class="nera-image">/.source,
            ))
            const body = elementByClass(html, 'div', 'page__body')
            expect(countTags(body, 'figure'), file).toBe(4)
            expect(body.match(/<figure class="nera-image">/g), file).toHaveLength(4)
            expect(countTags(body, 'figcaption'), file).toBe(4)
            // no figure or picture nested in a <p>
            expect(body, file).not.toMatch(/<p>\s*<(figure|picture|img)/)
        }
        expect(page(pub, 'room.html')).toContain('<figcaption class="nera-image__caption">Nine metres of counter</figcaption>')
    })
})

describe('Menu tables and the picture pair (§S20)', () => {
    it('the menu pages hold their Markdown tables, each with the empty header row of `| | |` for thead th:empty', () => {
        for (const [file, count] of Object.entries(MENU_TABLES)) {
            const found = tables(elementByClass(mainOf(builds.default, file), 'div', 'page__body'))
            expect(found, file).toHaveLength(count)
            for (const table of found) {
                expect(table, file).toMatch(EMPTY_HEAD)
                // the price column stays right-aligned in the body rows
                expect(table, file).toMatch(/<td style="text-align:right">\d+[.,]\d\d<\/td>/)
            }
        }
    })

    it('the one-page section "This week" is a menu table with the same empty header row', () => {
        for (const file of ['index.html', 'de/index.html']) {
            const [section] = /<section>[\s\S]*?<\/section>/.exec(elementByClass(mainOf(builds.default, file), 'div', 'page__body'))
            const found = tables(section)
            expect(found, file).toHaveLength(1)
            expect(found[0], file).toMatch(EMPTY_HEAD)
            expect(countTags(found[0], 'tr'), file).toBe(4)
        }
    })

    it('home: the two pictures of one Markdown line are p > picture + picture in div.page__body', () => {
        for (const file of ['index.html', 'de/index.html']) {
            const body = elementByClass(mainOf(builds.default, file), 'div', 'page__body')
            const pairs = [...body.matchAll(PICTURE_PAIR)]
            expect(pairs, file).toHaveLength(1)
            for (const picture of pairs[0].slice(1)) {
                expect(picture, file).toMatch(/<img [^>]*alt="[^"]+"[^>]*loading="lazy"/)
            }
            // nothing but the two pictures in that paragraph
            expect(stripTags(pairs[0][0]).trim(), file).toBe('')
        }
    })
})

describe('Footer and language switch', () => {
    it('footer: business name and address, the opening hours, the footer-extra seam, legal links, copyright', () => {
        const footer = elementByClass(page(pub, 'room.html'), 'footer', 'site-footer')
        const cols = footer.split('<div class="site-footer__col">').slice(1)
        expect(cols.length).toBe(3)
        expect(cols[0]).toMatch(/^\s*<h2 class="site-footer__heading">Café Lotte<\/h2>\s*<address class="address">/)
        expect(cols[1]).toMatch(/^\s*<h2 class="site-footer__heading">Opening hours<\/h2>\s*<dl class="opening-hours">/)
        expect(cols[2]).toMatch(/<nav class="social-media-links" aria-label="Social media">/)
        expect(footer).toContain('<nav class="site-footer__legal" aria-label="Legal"><a href="/imprint.html">Imprint</a><a href="/privacy.html">Privacy</a></nav>')
        expect(footer).toContain(`<p class="site-footer__copy">© ${new Date().getFullYear()} Café Lotte</p>`)
    })

    it('footer: the legal links of footer_links per language, on every page', () => {
        for (const { file, html } of pages(pub)) {
            const legal = elementByClass(html, 'nav', 'site-footer__legal')
            expect(tags(legal, 'a').map((a) => attr(a, 'href')), file).toEqual(
                isGerman(file) ? ['/de/impressum.html', '/de/datenschutz.html'] : ['/imprint.html', '/privacy.html'],
            )
        }
        expect(page(pub, 'de/index.html')).toContain('<a href="/de/impressum.html">Impressum</a><a href="/de/datenschutz.html">Datenschutz</a>')
    })

    it('switches to the page with the same slug, with hreflang and a matching lang', () => {
        for (const [file, target, current, other] of [
            ['menu/breakfast.html', '/de/karte/fruehstueck.html', 'en', 'de'],
            ['de/karte/fruehstueck.html', '/menu/breakfast.html', 'de', 'en'],
            ['de/kontakt.html', '/contact.html', 'de', 'en'],
        ]) {
            const html = page(pub, file)
            const links = tags(html, 'a').filter((a) => /lang-switch__link/.test(a))
            expect(links.length, file).toBe(1)
            expect(attr(links[0], 'href'), file).toBe(target)
            expect(attr(links[0], 'hreflang'), file).toBe(other)
            expect(attr(links[0], 'lang'), file).toBe(other)
            expect(html, file).toMatch(new RegExp(`<span class="lang-switch__link" aria-current="true" lang="${current}">${current === 'en' ? 'English' : 'Deutsch'}</span>`))
        }
    })

    it('the brand links the home of the page\'s language; the menu is the language\'s own', () => {
        const de = page(pub, 'de/karte/kuchen.html')
        expect(hrefsOf(de, 'site-header__brand')).toEqual(['/de/index.html'])
        expect(hrefsOf(de, 'nav__link')).toEqual(['/de/index.html', '/de/karte/index.html', '/de/raum.html', '/de/kontakt.html'])
        expect(hrefsOf(page(pub, 'room.html'), 'site-header__brand')).toEqual(['/index.html'])
        expect(page(pub, 'room.html')).toContain('<a class="nav__link nav__link--active" href="/room.html">The room</a>')
    })
})

describe('Translations (§S6, item 7)', () => {
    it('translates every theme key, the footer_links labels and the opening-hours days and note in German', () => {
        const de = app.translations.de
        const keys = [
            ...T_KEYS,
            ...theme.footer_links.map((link) => link.label),
            ...app.business.hours.map((row) => row.days),
            app.business.hours_note,
        ]
        for (const key of keys) expect(de[key], key).toBeTruthy()
        for (const lang of Object.keys(app.translations)) {
            expect(app.translations[lang].language_name, lang).toBeTruthy()
        }
    })

    it('renders no theme key untranslated on a German page', () => {
        for (const { file, html } of pages(pub).filter(({ file }) => isGerman(file))) {
            const shell = [
                stripTags(/<a class="skip-link"[^>]*>[^<]*<\/a>/.exec(html)[0]),
                ...tags(html, 'nav').map((a) => attr(a, 'aria-label')),
                stripTags(elementByClass(html, 'nav', 'site-footer__legal')),
                stripTags(elementByClass(html, 'footer', 'site-footer')),
            ].join(' ')
            for (const key of ['Skip to content', 'Main navigation', 'Language', 'Legal', 'Opening hours', 'Closed', 'Phone', 'Imprint', 'Privacy', 'Tue–Fri', 'Kitchen until 3 pm.']) {
                expect(shell, `${file}: ${key}`).not.toContain(key)
            }
        }
    })
})
