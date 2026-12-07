// §S7 "Contrast": the ten default pairs of §S20 for Tresen, computed from
// config/theme.yaml, each reach 4.5:1 (WCAG 2.2 relative luminance) and
// match the ratios recorded there. The last two pairs are the dark bands
// (the green stack board and footer), which print bg and surface on text.
// The contact field's edge, muted on the field, reaches the 3:1 a control
// boundary needs (WCAG 1.4.11).
import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { contrast, loadYaml } from '@nera-static/test-utils'

const ROOT = path.resolve(import.meta.dirname, '..')
// The defaults are written in the short form where one exists (`#fff`, as
// nera-stan's css/color-hex-length asks of theme.css, which repeats them);
// the contrast helper reads `#rrggbb` only.
const long = (hex) => hex.replace(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i, '#$1$1$2$2$3$3')
const color = Object.fromEntries(Object.entries(loadYaml(path.join(ROOT, 'config', 'theme.yaml')).tokens.color)
    .map(([name, value]) => [name, long(value)]))

// §S20, "Contrast of the defaults", the tresen line, as `fg/bg: ratio`.
const RECORDED = {
    'text/bg': 10.43,
    'text/surface': 8.69,
    'muted/bg': 5.71,
    'muted/surface': 4.75,
    'accent/bg': 6.50,
    'accent/surface': 5.41,
    'accent_text/accent': 7.78,
    'focus/bg': 6.27,
    'bg/text': 10.43,
    'surface/text': 8.69,
}

// The contact field's own ground, set in theme.css rather than a token.
const FIELD = /--tresen-field:\s*(#[0-9a-f]{6});/i.exec(fs.readFileSync(path.join(ROOT, 'assets', 'css', 'theme.css'), 'utf-8'))?.[1]

describe('Contrast', () => {
    it('draws the contact field edge (muted on the field) at 3:1 or more (WCAG 1.4.11)', () => {
        expect(FIELD).toBe('#fffaf7')
        expect(contrast(color.muted, FIELD)).toBeGreaterThanOrEqual(3)
    })

    for (const [pair, recorded] of Object.entries(RECORDED)) {
        const [fg, bg] = pair.split('/')

        it(`${fg} on ${bg} reaches 4.5:1 and the ratio recorded in §S20`, () => {
            const ratio = contrast(color[fg], color[bg])
            expect(ratio).toBeGreaterThanOrEqual(4.5)
            // §S20 records two decimals.
            expect(Math.abs(ratio - recorded)).toBeLessThan(0.01)
        })
    }
})
