import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { SiteNav } from './site-nav'

describe('SiteNav', () => {
  it('renders the LogWood brand and an English-only public navigation', () => {
    const html = renderToStaticMarkup(createElement(SiteNav, { active: 'talk' }))

    expect(html).toContain('LogWood')
    expect(html).not.toContain('/workbench')
    expect(html).toContain('WORKS')
    expect(html).not.toContain('AWESOME')
    expect(html).toContain('BLOG')
    expect(html).not.toContain('ABOUT')
    expect(html).toContain('PAPER')
    expect(html).toContain('aria-pressed="false"')
    expect(html).not.toContain('EVIDENCE')
    expect(html).not.toContain('NOTES')
    expect(html).not.toContain('验证记录')
    expect(html).not.toContain('笔记')
    expect(html).not.toContain('关于')
  })
})
