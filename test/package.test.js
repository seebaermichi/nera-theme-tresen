// §S7 "Package": the tarball and the package.json fields of §S2.1 / §S19.1.
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { describe, expect, it } from 'vitest'
import { tempDir } from '@nera-static/test-utils'

const ROOT = path.resolve(import.meta.dirname, '..')
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8'))

// §S19.1: the four optional peers of theme-business (3.0.0), at its floors.
const PEERS = {
    '@nera-static/plugin-contact-form': '^2.0.0',
    '@nera-static/plugin-images': '^1.0.2',
    '@nera-static/plugin-navigation': '^3.1.0',
    '@nera-static/plugin-social-media-links': '^3.0.0',
}

// Plugins only the fixture uses (§S19.1): no peers, since the theme styles
// none of their classes.
const FIXTURE_PLUGINS = {
    '@nera-static/plugin-one-page': '^3.1.0',
    '@nera-static/plugin-stacks': '^2.5.0',
}

describe('Package', () => {
    it('npm pack lists only package.json, README.md, LICENSE, CHANGELOG.md and files under views/, assets/, config/', () => {
        // npm ≤ 11 prints an array of reports, npm 12 an object keyed by
        // package name (the publish workflow installs npm@latest).
        const reports = JSON.parse(
            execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
                cwd: ROOT,
                encoding: 'utf-8',
                stdio: ['ignore', 'pipe', 'ignore'],
            }),
        )
        const [report] = Array.isArray(reports) ? reports : Object.values(reports)
        const files = report.files.map((file) => file.path).sort()

        expect(files).toContain('package.json')
        expect(files).toContain('README.md')
        expect(files).toContain('LICENSE')
        expect(files).toContain('config/theme.yaml')
        for (const file of files) {
            expect(file).toMatch(/^(package\.json|README\.md|LICENSE|CHANGELOG\.md|(views|assets|config)\/.+)$/)
            expect(file.startsWith('views/vendor/')).toBe(false)
            expect(file.endsWith('.js')).toBe(false)
        }
    })

    it('has the fields of §S2.1 with the exact values', () => {
        expect(pkg.name).toBe('@nera-static/theme-tresen')
        // The version is the newest CHANGELOG entry, so a release that forgets
        // one of the two fails here. Before the first entry is written, only
        // [Unreleased] stands there and the version is still the scaffold's 1.0.0.
        const changelog = fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf-8')
        const newest = changelog.match(/^## \[(\d+\.\d+\.\d+)\]/m)
        if (newest) {
            expect(pkg.version).toBe(newest[1])
        } else {
            expect(changelog).toMatch(/^## \[Unreleased\]$/m)
            expect(pkg.version).toBe('1.0.0')
        }
        expect(pkg.type).toBe('module')
        expect(pkg.license).toBe('MIT')
        expect(pkg.description).toBe('A Nera theme for cafés and restaurants: picture first, a headline on an arch, menu-card tables, Bodoni italics on blush.')
        expect(pkg.keywords).toEqual(['nera', 'nera-theme', 'static-site-generator'])
        expect(pkg.files).toEqual(['views', 'assets', 'config', 'CHANGELOG.md'])
        expect(pkg.exports).toEqual({ './package.json': './package.json' })
        expect(pkg.engines).toEqual({ node: '>=22.12.0' })
        expect(pkg.nera).toEqual({ generator: '>=4.15.0' })
        expect(pkg.publishConfig).toEqual({ access: 'public' })
        expect(pkg.repository).toEqual({
            type: 'git',
            url: 'git+https://github.com/seebaermichi/nera-theme-tresen.git',
        })
        expect(pkg.bugs.url).toBe('https://github.com/seebaermichi/nera-theme-tresen/issues')
        expect(pkg.homepage).toBe('https://github.com/seebaermichi/nera-theme-tresen#readme')
        expect(pkg.dependencies).toBeUndefined()
        expect(pkg.bin).toBeUndefined()
        expect(pkg.main).toBeUndefined()
    })

    it('declares the four plugins of §S19.1 as optional peers, and no peer for the fixture plugins', () => {
        expect(pkg.peerDependencies).toEqual(PEERS)
        expect(Object.keys(pkg.peerDependenciesMeta).sort()).toEqual(Object.keys(PEERS).sort())
        for (const meta of Object.values(pkg.peerDependenciesMeta)) {
            expect(meta).toEqual({ optional: true })
        }
    })

    it('installs the peers and the fixture plugins as devDependencies, next to the CLI', () => {
        for (const [name, range] of Object.entries({ ...PEERS, ...FIXTURE_PLUGINS })) {
            expect(pkg.devDependencies[name], name).toBe(range)
        }
        expect(pkg.devDependencies['@nera-static/nera']).toBe('^1.33.0')
    })

    it('locks the peers at their floors, so the fixture builds with the oldest plugin a site may have', () => {
        // D5 of the plan, the pilot's lesson: the fixture's vendor copies and
        // the plugin-class checks are made against these versions.
        const locked = JSON.parse(fs.readFileSync(path.join(ROOT, 'package-lock.json'), 'utf-8')).packages
        for (const [name, range] of Object.entries(PEERS)) {
            const floor = range.replace(/^\^/, '').split('.').slice(0, 2).join('.')
            expect(locked[`node_modules/${name}`].version, name).toMatch(new RegExp(`^${floor.replace('.', '\\.')}\\.\\d+$`))
        }
    })

    it('is in the form npm pkg fix writes', () => {
        const before = fs.readFileSync(path.join(ROOT, 'package.json'), 'utf-8')
        const tmp = tempDir('theme-tresen-pkg-fix-')
        fs.writeFileSync(path.join(tmp, 'package.json'), before)
        execFileSync('npm', ['pkg', 'fix'], { cwd: tmp, stdio: 'ignore' })
        const after = fs.readFileSync(path.join(tmp, 'package.json'), 'utf-8')
        expect(JSON.parse(after)).toEqual(JSON.parse(before))
    })
})
