import { useEffect, useState } from 'preact/hooks';
import { Search as SearchIcon } from './Icons.jsx';

const get = () => import('./SearchDialog.jsx');

/** Open the site search from anywhere. */
export const openSearch = () => dispatchEvent(new Event('zo-search'));

/** The search button in the header. The dialog and its index load when they are first needed. */
export function Search() {
  const [Box, setBox] = useState(null);
  useEffect(() => {
    const open = () => get().then((m) => setBox(() => m.SearchDialog));
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
      const slash = e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !typing;
      if (!slash && !((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) return;
      e.preventDefault();
      open();
    };
    addEventListener('keydown', onKey);
    addEventListener('zo-search', open);
    return () => { removeEventListener('keydown', onKey); removeEventListener('zo-search', open); };
  }, []);
  return (
    <>
      <button type="button" class="find" onClick={openSearch} onPointerEnter={get} onFocus={get} aria-label="Search the site">
        <SearchIcon size={18} /><span>Search</span><kbd>/</kbd>
      </button>
      {Box && <Box onClose={() => setBox(null)} />}
    </>
  );
}
