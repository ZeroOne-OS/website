import { link } from '../site.js';

export function NotFound() {
  return (
    <section class="cta" style="border-top:0;padding:160px 24px">
      <p class="eyebrow" style="justify-content:center">Error 404</p>
      <h1 class="display">Zero results<span class="dot">.</span></h1>
      <p class="lede">This page doesn't exist, or it moved.</p>
      <div class="btns"><a class="btn primary" href={link('/')}>Home</a><a class="btn" href={link('/wiki/')}>Wiki</a></div>
    </section>
  );
}

export const notFoundMeta = { title: 'Page not found', description: 'This page does not exist.' };
