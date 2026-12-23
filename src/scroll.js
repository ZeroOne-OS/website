// Scroll engine. One requestAnimationFrame loop drives everything that moves with the page:
//   1. Lenis glides the wheel of a mouse (the real scroll position, so sticky, links and keys work)
//   2. every scene near the screen gets its position and writes transforms
// Touch keeps the native scrolling of the phone; scenes follow it with a little weight.
// The loop sleeps when nothing moves.
import { useEffect, useLayoutEffect } from 'preact/hooks';

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, p) => a + (b - a) * p;
export const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2);
export const out = (p) => 1 - (1 - p) ** 3;
/** 0 before a, 1 after b, eased between. */
export const seg = (t, a, b, e = ease) => e(clamp((t - a) / (b - a)));
/** Value along [time, value] stops. */
export function keys(t, stops, e = ease) {
  if (t <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [b, v] = stops[i];
    if (t < b) return mix(stops[i - 1][1], v, seg(t, stops[i - 1][0], b, e));
  }
  return stops[stops.length - 1][1];
}
/** Visible between a and b: 0 → 1 → 0. `d` is how long the fade takes. */
export const during = (t, a, b, d = 0.2) => Math.min(clamp((t - a) / d), clamp((b - t) / d));

/** Write a style only when it changed. Most values stand still in most frames. */
export function put(el, prop, value) {
  const c = el._css || (el._css = {});
  if (c[prop] === value) return;
  c[prop] = value;
  if (prop[0] === '-') el.style.setProperty(prop, value);
  else el.style[prop] = value;
}
/** The same for a text. */
export function text(el, value) {
  if (el._txt === value) return;
  el._txt = value;
  el.textContent = value;
}
/** The same for an attribute. */
export function attr(el, name, value) {
  const c = el._att || (el._att = {});
  if (c[name] === value) return;
  c[name] = value;
  el.setAttribute(name, value);
}
/** The same for a class. */
export function flag(el, name, on) {
  const c = el._cls || (el._cls = {});
  if (c[name] === on) return;
  c[name] = on;
  el.classList.toggle(name, on);
}

export const motionOK = () => typeof document !== 'undefined' && document.documentElement.classList.contains('motion');

/** Where the mouse is, -1..1 from the middle, smoothed. Stays 0 on touch screens. */
export const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

const scenes = new Set();
let raf = 0, last = 0, bound = false, lenis = null;

function measure() {
  for (const s of scenes) {
    const r = s.el.getBoundingClientRect();
    s.top = r.top + scrollY;
    s.height = r.height;
    s.vh = s.stage.clientHeight;
    s.vw = s.stage.clientWidth;
    s.dirty = true;
  }
  wake();
}

function frame(now) {
  raf = 0;
  const dt = Math.min(64, now - last);
  last = now;
  if (lenis) lenis.raf(now);
  let busy = !!lenis?.isScrolling;
  pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-dt / 160));
  pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-dt / 160));
  const swaying = Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > 0.002;
  if (swaying) busy = true;
  const y = scrollY, H = innerHeight;
  for (const s of scenes) {
    const near = y + H > s.top - H * 0.4 && y < s.top + s.height + H * 0.4;
    const target = s.view ? clamp((y + H - s.top) / (s.height + H)) : (y - s.top) / (s.height / s.units);
    if (!near) {
      if (s.on !== false || s.dirty) { s.cur = target; s.on = false; s.draw(target, s, now); s.dirty = false; }
      continue;
    }
    const diff = target - s.cur;
    // Lenis has already smoothed the wheel; following it exactly keeps the two in step.
    s.cur = lenis?.isScrolling === 'smooth' || !s.on || Math.abs(diff) < 0.0004 ? target : s.cur + diff * (1 - Math.exp(-dt / 70));
    const moving = Math.abs(diff) > 0.00001;
    if (moving || s.dirty || !s.on || s.live || (s.sway && swaying)) { s.draw(s.cur, s, now); s.dirty = false; }
    s.on = true;
    if (s.cur !== target || s.live) busy = true;
  }
  if (busy) wake();
}
function wake() {
  if (raf) return;
  if (performance.now() - last > 100) last = performance.now() - 16;
  raf = requestAnimationFrame(frame);
}

function bind() {
  if (bound) return;
  bound = true;
  addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);
  document.fonts?.ready.then(measure);
  new ResizeObserver(measure).observe(document.body);
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    pointer.tx = (e.clientX / innerWidth - 0.5) * 2;
    pointer.ty = (e.clientY / innerHeight - 0.5) * 2;
    if ([...scenes].some((s) => s.on && s.sway)) wake();
  }, { passive: true });
}

/** Glide for the mouse wheel, loaded after the page is ready. Not for touch or reduced motion. */
export async function smoothWheel() {
  if (lenis || !motionOK() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const { default: Lenis } = await import('lenis');
  bind();
  lenis = new Lenis({ autoRaf: false, lerp: 0.11, wheelMultiplier: 1, allowNestedScroll: true, stopInertiaOnNavigate: true, prevent: (el) => el.nodeName === 'DIALOG', anchors: { duration: 1.5, easing: ease } });
  document.documentElement.classList.add('glide');
  lenis.on('scroll', wake);
  addEventListener('wheel', wake, { passive: true });
  addEventListener('click', () => requestAnimationFrame(wake));
  wake();
}

/**
 * Run `draw(t, scene, now)` while the section is near the screen.
 * units: how many screens the section is tall (t counts them). view: t is 0..1 across the viewport.
 * live: keep drawing while visible, for scenes that also move by themselves. sway: follows the mouse.
 */
export function useScene(ref, draw, { units = 1, view = false, live = false, sway = false, stage } = {}) {
  const useIt = typeof window === 'undefined' ? useEffect : useLayoutEffect;
  useIt(() => {
    if (!motionOK() || !ref.current) return undefined;
    const el = ref.current;
    const s = { el, stage: (stage && el.querySelector(stage)) || el, draw, units, view, live, sway, cur: 0, on: null, dirty: true };
    scenes.add(s);
    bind();
    measure();
    return () => scenes.delete(s);
  }, []);
}
