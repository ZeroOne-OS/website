/** A section with its heading in the left column and the content beside it (stacked on phones). */
export const Block = ({ title, aside, children, ...p }) => (
  <section class="block" {...p}>
    <div class="block-h"><h2>{title}</h2>{aside}</div>
    <div class="block-b">{children}</div>
  </section>
);
