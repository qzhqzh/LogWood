import { describe, expect, it } from 'vitest'
import { motion } from './motion'
import { examples } from './motion/patterns'
import { typography } from './typography'
import { noteLink, trialLink } from './routes'

describe('Blog UI notebooks', () => {
  it('keeps the original 17 motion and 8 typography deep links paired with unique note sections', () => {
    const saved = new Set()
    for (const [prefix, path, count, rows] of [
      ['', 'motion', 17, motion],
      ['t', 'type', 8, typography],
    ] as const) {
      expect(rows).toHaveLength(count)
      rows.forEach(({ id }, index) => {
        const original = prefix + String(index + 1).padStart(2, '0')
        expect(trialLink(id)).toBe('/articles/ui/' + path + '#' + original)
        expect(noteLink(id)).toBe('/articles/ui/notes#item-' + original)
        saved.add(noteLink(id))
      })
    }
    expect(saved.size).toBe(25)
    expect(Object.keys(examples).sort()).toEqual(motion.map(row => row.id))
  })

  it('ships reference code and usage guidance with each example', () => {
    for (const row of [...motion, ...typography]) {
      expect(row.guide.trim()).not.toBe('')
      expect(row.snippets.length).toBeGreaterThan(0)
      for (const block of row.snippets) {
        expect(block.code.trim()).not.toBe('')
        expect(block.code).not.toMatch(/localhost|127\.0\.0\.1|\.zip\b/)
      }
    }
    expect(motion[1].snippets[0].code).toContain('function singleFlight')
    expect(typography[5].snippets[0].code).toMatch(/\.lw-unit\s*\{\s*white-space:\s*nowrap/)
  })
})
