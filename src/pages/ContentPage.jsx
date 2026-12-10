import { useRef } from 'preact/hooks';
import { useCodeCopy } from '../hooks.js';

/** A page written as HTML in src/content/. */
export function HtmlContent({ page, tag: Tag = 'div' }) {
  const ref = useRef(null);
  useCodeCopy(ref, page.url);
  return <Tag ref={ref} class="html" dangerouslySetInnerHTML={{ __html: page.html }} />;
}
