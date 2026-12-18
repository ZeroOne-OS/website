import { link } from '../site.js';

export function Wordmark({ alt = '' }) {
  return (
    <span class="wordmark">
      <img class="wordmark-dark" src={link('/assets/brand/wordmark-dark.webp')} width="880" height="393" alt={alt} />
      <img class="wordmark-light" src={link('/assets/brand/wordmark-light.webp')} width="880" height="393" alt={alt} />
    </span>
  );
}
