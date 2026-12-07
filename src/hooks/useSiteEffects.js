import { useEffect } from 'react';

// Site-wide, dependency-free interaction helpers:
//  • Scroll reveal for any element with [data-reveal] (optional value = stagger index).
//    Content is only hidden once this runs, so it never disappears without JS,
//    and late CMS content is picked up through a MutationObserver.
//  • Cursor spotlight for any element with .mh-spot (sets --mx / --my).
export function useSiteEffects(rootRef) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const html = document.documentElement;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let io = null;
    let mo = null;
    if (!reduce && 'IntersectionObserver' in window) {
      html.classList.add('mh-reveal-ready');
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              io.unobserve(entry.target);
            }
          });
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
      );

      // Tracked per effect run (not via a DOM attribute) so a re-run after
      // cleanup, e.g. React StrictMode, observes every element again.
      const bound = new WeakSet();
      const scan = () => {
        root.querySelectorAll('[data-reveal]:not(.is-revealed)').forEach((el) => {
          if (bound.has(el)) return;
          bound.add(el);
          const i = parseInt(el.getAttribute('data-reveal'), 10);
          if (!Number.isNaN(i)) el.style.setProperty('--reveal-i', Math.min(i, 8));
          io.observe(el);
        });
      };
      scan();
      mo = new MutationObserver(scan);
      mo.observe(root, { childList: true, subtree: true });
    }

    let raf = 0;
    let last = null;
    const onMove = (e) => {
      last = e;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const target = last.target instanceof Element ? last.target.closest('.mh-spot') : null;
        if (!target) return;
        const r = target.getBoundingClientRect();
        target.style.setProperty('--mx', `${last.clientX - r.left}px`);
        target.style.setProperty('--my', `${last.clientY - r.top}px`);
      });
    };
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (finePointer) root.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      io?.disconnect();
      mo?.disconnect();
      if (raf) cancelAnimationFrame(raf);
      root.removeEventListener('pointermove', onMove);
    };
  }, [rootRef]);
}
