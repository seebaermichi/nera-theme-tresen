// §S7 "Distinct" (§S20): Tresen's body font family is its own, not Crust's
// (theme-business), not Plain's (theme-blog) and not one of its two siblings'.
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { loadYaml } from '@nera-static/test-utils'

const ROOT = path.resolve(import.meta.dirname, '..')

// The other themes' default `tokens.font.body`: Crust, Plain and Werkbank as
// shipped, Sprechzeit as §S20 specifies it.
const OTHER_BODIES = {
    'theme-business (Crust)': "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Helvetica, Arial, sans-serif",
    'theme-blog (Plain)': "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    'theme-werkbank': "'Archivo Variable', system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
    'theme-sprechzeit': "'Figtree Variable', system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
}

// The first family of a font stack, without quotes.
const family = (stack) => stack.split(',')[0].trim().replace(/^['"]|['"]$/g, '')

describe('Distinct', () => {
    const { body, heading } = loadYaml(path.join(ROOT, 'config', 'theme.yaml')).tokens.font

    it('names Karla first and ends in sans-serif', () => {
        expect(family(body)).toBe('Karla Variable')
        expect(body).toMatch(/,\s*sans-serif$/)
    })

    it('sets headings in Bodoni Moda, ending in serif', () => {
        expect(family(heading)).toBe('Bodoni Moda Variable')
        expect(heading).toMatch(/,\s*serif$/)
    })

    for (const [theme, other] of Object.entries(OTHER_BODIES)) {
        it(`has another body family than ${theme}`, () => {
            expect(family(body)).not.toBe(family(other))
        })
    }
})
