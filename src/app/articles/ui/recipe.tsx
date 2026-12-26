'use client'

import { useRef, useState } from 'react'
import s from './study.module.css'

type Snippet = { lang: string; code: string }

function CodeBlock({ lang, code }: Snippet) {
  const pre = useRef<HTMLPreElement>(null)
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus('已复制')
    } catch {
      const node = pre.current
      if (!node) return
      node.focus({ preventScroll: true })
      window.getSelection()?.selectAllChildren(node)
      setStatus('已选中，请用系统复制')
    }
  }
  return <div className={s.snippet}>
    <div><span>{lang}</span><span role="status">{status}</span>
      <button type="button" onClick={copy} aria-label={'复制 ' + lang + ' 代码'}>复制</button>
    </div>
    <pre tabIndex={0} ref={pre}><code>{code}</code></pre>
  </div>
}

export function Recipe({ guide, snippets }: { guide: string; snippets: Snippet[] }) {
  return <details className={s.recipe}>
    <summary>查看复用代码 <span>{snippets.map(block => block.lang).join(' + ')}</span></summary>
    <p>{guide}</p>
    {snippets.map(block => <CodeBlock key={block.lang} {...block} />)}
  </details>
}
