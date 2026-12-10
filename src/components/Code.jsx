import { useRef, useState } from 'preact/hooks';

/**
 * The commands in a terminal block, without prompts or output: "$ " lines, plus the lines that
 * continue them (after a trailing "\", indented, or inside a heredoc).
 */
export function commandsOf(text) {
  const lines = text.split('\n');
  const cmds = [];
  let inCmd = false, heredoc = null;
  for (const l of lines) {
    if (heredoc) { cmds.push(l); if (l.trim() === heredoc) heredoc = null; continue; }
    if (l.startsWith('$ ')) {
      cmds.push(l.slice(2)); inCmd = true;
      heredoc = (l.match(/<<-?\s*'?"?(\w+)/) || [])[1] || null;
    } else if (inCmd && l.trim() && (/^\s/.test(l) || cmds[cmds.length - 1].endsWith('\\'))) cmds.push(l);
    else inCmd = false;
  }
  return (cmds.length ? cmds : lines).join('\n').trim();
}

export async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { return false; }
}

export function CopyButton({ text, getText, class: cls = 'copy', label = 'Copy' }) {
  const [done, setDone] = useState(false);
  const onClick = async () => {
    if (await copy(getText ? getText() : text)) { setDone(true); setTimeout(() => setDone(false), 1400); }
  };
  return <button type="button" class={`${cls}${done ? ' done' : ''}`} onClick={onClick}>{done ? 'Copied' : label}</button>;
}

/**
 * A code block. `children` is the block's text: write it as a template literal so line breaks
 * survive. Lines starting with "$ " get a prompt, lines starting with "# " are comments.
 */
export function Code({ title, children, plain = false }) {
  const pre = useRef(null);
  const text = String(children).replace(/^\n/, '').replace(/\n\s*$/, '');
  return (
    <div class="code" data-title={title}>
      <pre ref={pre}>{plain ? text : text.split('\n').map((l, i, all) => {
        const nl = i < all.length - 1 ? '\n' : '';
        if (l.startsWith('$ ')) return <span key={i}><span class="p">$ </span>{l.slice(2)}{nl}</span>;
        if (l.startsWith('# ')) return <span key={i}><span class="c">{l}</span>{nl}</span>;
        return <span key={i}>{l}{nl}</span>;
      })}</pre>
      <CopyButton class="cbtn" getText={() => (plain ? text : commandsOf(pre.current.innerText))} />
    </div>
  );
}

export const Note = ({ info, children }) => <div class={`note${info ? ' info' : ''}`}>{children}</div>;
