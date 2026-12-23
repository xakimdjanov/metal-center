import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// Kompyuterda tugma ostida, telefonda pastdan chiqadigan glass oyna
export default function Popover({ anchor, onClose, title, minWidth = 220, children }) {
  const panel = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  const [sheet, setSheet] = useState(() => window.innerWidth < 640);
  const [pos, setPos] = useState(null);

  useLayoutEffect(() => {
    const place = () => {
      const small = window.innerWidth < 640;
      setSheet(small);
      if (small || !anchor.current || !panel.current) return;
      const a = anchor.current.getBoundingClientRect();
      const width = Math.max(a.width, minWidth);
      const h = panel.current.offsetHeight;
      const below = window.innerHeight - a.bottom - 16;
      const top = below < h && a.top > below ? Math.max(8, a.top - h - 8) : a.bottom + 8;
      const w = Math.max(width, panel.current.offsetWidth);
      setPos({ top, left: Math.max(8, Math.min(a.left, window.innerWidth - w - 8)), minWidth: width });
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(panel.current);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => { ro.disconnect(); window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true); };
  }, [anchor, minWidth, sheet]);

  useEffect(() => {
    const down = (e) => { if (!panel.current?.contains(e.target) && !anchor.current?.contains(e.target)) close.current(); };
    // Escape faqat shu oynani yopadi, ortidagi modalni emas
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close.current(); anchor.current?.focus(); } };
    document.addEventListener('pointerdown', down);
    document.addEventListener('keydown', key, true);
    return () => { document.removeEventListener('pointerdown', down); document.removeEventListener('keydown', key, true); };
  }, [anchor]);

  const body = sheet ? (
    <div className="fixed inset-0 z-[60] flex items-end p-2">
      <div className="fade-in absolute inset-0 bg-black/30" onClick={onClose} />
      <div ref={panel} className="glass-sheet sheet-in relative flex max-h-[75vh] w-full flex-col rounded-[32px] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto mb-2 h-1.5 w-10 shrink-0 rounded-full bg-stone-400/50" />
        {title && <div className="px-3 pb-2 text-base font-semibold text-stone-900 dark:text-stone-100">{title}</div>}
        {children}
      </div>
    </div>
  ) : (
    <div ref={panel} style={pos || { opacity: 0, top: 0, left: 0 }} className="glass-sheet pop-in fixed z-[60] flex max-h-[min(460px,calc(100vh-16px))] flex-col rounded-3xl p-1.5">
      {children}
    </div>
  );
  return createPortal(body, document.body);
}
