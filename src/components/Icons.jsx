// Inline geometric stroke icons. Decorative: hidden from assistive technology.
const S = ({ children, size = 20, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"
    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" {...p}>{children}</svg>
);

export const Apps = (p) => <S {...p}><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></S>;
export const Star = (p) => <S {...p}><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" /></S>;
export const Headphones = (p) => <S {...p}><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="5" height="7" rx="2" /><rect x="16" y="14" width="5" height="7" rx="2" /></S>;
export const Lock = (p) => <S {...p}><rect x="5" y="10" width="14" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></S>;
export const Sun = (p) => <S {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" /></S>;
export const Moon = (p) => <S {...p}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></S>;
export const Refresh = (p) => <S {...p}><path d="M20 12a8 8 0 1 1-2.3-5.7" /><path d="M20 4v5h-5" /></S>;
export const Code = (p) => <S {...p}><path d="M8 7l-5 5 5 5M16 7l5 5-5 5" /></S>;
export const Globe = (p) => <S {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></S>;
export const Bug = (p) => <S {...p}><rect x="7" y="8" width="10" height="12" rx="5" /><path d="M9 8a3 3 0 0 1 6 0M3 13h4M17 13h4M4 7l3 2M20 7l-3 2M4 19l3-2M20 19l-3-2" /></S>;
export const Heart = (p) => <S {...p}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></S>;
export const Book = (p) => <S {...p}><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" /><path d="M4 19V5M19 19v2H6" /></S>;
export const Branch = (p) => <S {...p}><circle cx="6" cy="5" r="2" /><circle cx="6" cy="19" r="2" /><circle cx="18" cy="8" r="2" /><path d="M6 7v10M18 10c0 4-6 3-12 7" /></S>;
export const Search = (p) => <S {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></S>;
export const Download = (p) => <S {...p}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></S>;
export const Arrow = (p) => <S {...p}><path d="M5 12h14M13 6l6 6-6 6" /></S>;
export const External = (p) => <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true" {...p}><path d="M3.5 2.5h6v6M9.5 2.5l-7 7" fill="none" stroke="currentColor" stroke-width="1.4" /></svg>;
export const Check = (p) => <S {...p}><path d="M5 12l5 5 9-10" /></S>;
export const Layers = (p) => <S {...p}><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></S>;
export const Cpu = (p) => <S {...p}><rect x="4" y="4" width="16" height="16" rx="2" /><rect x="9" y="9" width="6" height="6" /><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3" /></S>;
export const Shield = (p) => <S {...p}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></S>;
export const Smartphone = (p) => <S {...p}><rect x="6" y="2" width="12" height="20" rx="3" /><line x1="12" y1="18" x2="12.01" y2="18" /></S>;
export const Sliders = (p) => <S {...p}><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></S>;
export const Home = (p) => <S {...p}><path d="M4 11l8-7 8 7v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z" /><path d="M9.5 20.5V14h5v6.5" /></S>;
export const Sparkle = (p) => <S {...p}><path d="M12 3c.6 5 3.4 8 9 9-5.6 1-8.4 4-9 9-.6-5-3.4-8-9-9 5.6-1 8.4-4 9-9z" /></S>;
export const Close = (p) => <S {...p}><path d="M6 6l12 12M18 6L6 18" /></S>;
export const Chevron = (p) => <S {...p}><path d="M6 9l6 6 6-6" /></S>;
export const Warning = (p) => <S {...p}><path d="M12 4L2.5 20h19z" /><path d="M12 10v4.5M12 17.3v.01" /></S>;
export const Folder = (p) => <S {...p}><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2.5 3h8A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" /></S>;
export const CallIcon = (p) => <S {...p}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z" /></S>;
export const Chat = (p) => <S {...p}><path d="M4 5h16a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 17h-8l-5 4v-4H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 5z" /></S>;
export const Person = (p) => <S {...p}><circle cx="12" cy="8" r="4" /><path d="M4.5 21a7.5 7.5 0 0 1 15 0" /></S>;
export const Picture = (p) => <S {...p}><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="8.5" cy="9.5" r="1.7" /><path d="M4 18l5-5 3.5 3.5L16 13l5 5" /></S>;
export const Note = (p) => <S {...p}><path d="M6 3h9l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" /><path d="M9 11h6M9 15h6" /></S>;
export const Wifi = (p) => <S {...p}><path d="M2.5 9a14 14 0 0 1 19 0M5.8 12.6a9 9 0 0 1 12.4 0M9 16a4.5 4.5 0 0 1 6 0M12 19.4v.01" /></S>;
export const Bluetooth = (p) => <S {...p}><path d="M7 7.5l10 9L12 21V3l5 4.5-10 9" /></S>;
export const Torch = (p) => <S {...p}><path d="M8 3h8v4l-2 3v10a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V10L8 7zM8 6.5h8M12 13v2" /></S>;
export const Plane = (p) => <S {...p}><path d="M12 3c1 0 1.5 1 1.5 2.5V9l7.5 5v2l-7.5-2.5V18l2.5 2v1.5L12 20.5 8 21.5V20l2.5-2v-4.5L3 16v-2l7.5-5V5.5C10.5 4 11 3 12 3z" /></S>;
export const Rotate = (p) => <S {...p}><rect x="8" y="8" width="8" height="8" rx="2" transform="rotate(45 12 12)" /><path d="M3 10a9.5 9.5 0 0 1 7-7M21 14a9.5 9.5 0 0 1-7 7" /></S>;
export const Bolt = (p) => <S {...p}><path d="M13 2L5 14h6l-1 8 8-12h-6z" /></S>;
export const Pause = (p) => <S {...p}><path d="M8 5v14M16 5v14" /></S>;
export const Timer = (p) => <S {...p}><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2.5 2M9 2h6" /></S>;
export const Mic = (p) => <S {...p}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" /></S>;
export const Volume = (p) => <S {...p}><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" /></S>;
export const Dial = (p) => <S {...p}>{[6, 12, 18].flatMap((y) => [6, 12, 18].map((x) => <path key={`${x}${y}`} d={`M${x} ${y}v.01`} stroke-width="3" />))}</S>;
