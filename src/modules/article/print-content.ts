import MarkdownIt from 'markdown-it'
import { sanitizeArticleHtml } from './sanitize'

const markdown = new MarkdownIt({ html: false, breaks: true })

/** Published Tiptap articles start with a block tag. Older notes use Markdown
 * or plain paragraphs and may contain inline examples of HTML. */
export function printContent(text: string) {
  const isRichText = /^\s*<(?:p|div|h[1-6]|ul|ol|blockquote|pre|figure|img|video|table|hr)\b/i.test(text)
  return sanitizeArticleHtml(isRichText ? text : markdown.render(text))
}
