import React, { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import ProjectCard from './ProjectCard';
import './Projects.scss';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

// `wide`: one full-width card per row (image and copy side by side, alternating)
// `view`: with `wide` on desktop, 'stack' locks the section and deals the cards
//         onto a stack while scrolling; 'list' shows them one under another.
// `toolbar`: optional controls rendered above the cards (stays visible while locked)
export default function ProjectShowcase({ projects = [], wide = false, view = 'stack', toolbar = null }) {
  const rootRef = useRef(null);
  const shellRef = useRef(null);
  const lastView = useRef(view);

  // Scroll choreography: each card "boots up" like a browser window
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || projects.length === 0) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const mm = gsap.matchMedia();

    // Full-width rows on desktop: the section locks and the cards are dealt
    // onto a stack one by one as you scroll.
    const stackedMode = () => {
      const wraps = gsap.utils.toArray('.project-card-wrap', root);
      root.classList.add('is-stacked');

      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        scrollTrigger: {
          trigger: shellRef.current,
          start: () => `top ${Math.max(84, (window.innerHeight - shellRef.current.offsetHeight) / 2 + 30)}px`,
          end: () => `+=${window.innerHeight * 1.2 * (wraps.length - 1)}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // each card rests on screen for a while before the next one arrives
      const ARRIVE = 1;
      const HOLD = 0.9;
      wraps.forEach((wrap, i) => {
        gsap.set(wrap, { zIndex: i + 1, transformPerspective: 1600, transformOrigin: '50% 0%' });
        if (i === 0) return;
        const at = HOLD + (i - 1) * (ARRIVE + HOLD);
        const media = wrap.querySelector('.project-media-wrapper');
        const lines = wrap.querySelectorAll('.project-headline, .project-case-meta, .project-summary, .project-case-details, .project-live-action');

        // the new card rises from below the screen, tilted back
        tl.fromTo(
          wrap,
          { y: () => window.innerHeight * 0.95, rotateX: -18, scale: 1.02 },
          { y: 0, rotateX: 0, scale: 1, duration: 1 },
          at
        )
          .fromTo(media, { clipPath: 'inset(49.5% 0% 49.5% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.6, ease: 'expo.inOut' }, at + 0.45)
          .fromTo(wrap.querySelector('.project-image'), { scale: 1.3 }, { scale: 1, duration: 0.8 }, at + 0.45)
          .fromTo(lines, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.45, stagger: 0.06 }, at + 0.55);

        // every card already on the stack steps back
        wraps.slice(0, i).forEach((prev, j) => {
          const depth = i - j;
          tl.to(
            prev,
            {
              y: -22 * Math.min(depth, 3),
              scale: 1 - 0.05 * Math.min(depth, 3),
              filter: `brightness(${Math.max(0.35, 1 - 0.28 * depth)})`,
              autoAlpha: depth > 3 ? 0 : 1,
              duration: 1,
            },
            at
          );
        });
      });
      tl.to({}, { duration: HOLD }); // the last card rests too

      return () => root.classList.remove('is-stacked');
    };

    // Everywhere else: each card boots up like a browser window as it scrolls in
    const bootUps = () => {
      gsap.utils.toArray('.project-card-wrap', root).forEach((wrap, i) => {
        const media = wrap.querySelector('.project-media-wrapper');
        const img = wrap.querySelector('.project-image');
        const url = wrap.querySelector('.project-browser-bar em');
        const dots = wrap.querySelectorAll('.project-browser-bar span');
        const overlay = wrap.querySelectorAll('.project-overlay-header > *');
        const lines = wrap.querySelectorAll(
          '.project-headline, .project-case-meta, .project-summary, .project-case-details, .project-live-action'
        );

        const tl = gsap.timeline({
          defaults: { ease: 'expo.out' },
          scrollTrigger: { trigger: wrap, start: 'top 78%', once: true },
          delay: (i % 2) * 0.12,
        });

        tl
          // 2. the "screen" powers on from the centre line
          .fromTo(
            media,
            { clipPath: 'inset(49.5% 0% 49.5% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut', clearProps: 'clipPath' },
            0.25
          )
          .fromTo(img, { scale: 1.35, filter: 'brightness(2) saturate(0)' }, {
            scale: 1,
            filter: 'brightness(1) saturate(1)',
            duration: 1.6,
            clearProps: 'transform,filter',
          }, 0.35)
          // 3. browser chrome: dots pop, URL types itself
          .fromTo(dots, { scale: 0 }, { scale: 1, duration: 0.5, stagger: 0.08, ease: 'back.out(3)' }, 0.55)
          .fromTo(
            url,
            { clipPath: 'inset(0 100% 0 0)' },
            { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'steps(24)' },
            0.7
          )
          .fromTo(overlay, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.1 }, 0.9)
          // 4. copy rises line by line
          .fromTo(lines, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08 }, 0.6);
      });
    };

    // ...then tilts up out of the page, with parallax drift. Reverses on scroll up.
    const flowMode = (conditions) => {
      const k = conditions.desktop ? 1 : 0.45;
      gsap.utils.toArray('.project-card-wrap', root).forEach((wrap, i) => {
        const left = i % 2 === 0 || !conditions.desktop;
        const twoCol = conditions.desktop && !wide;

        gsap.fromTo(
          wrap,
          {
            rotateX: 28 * k,
            rotateZ: (i % 2 === 0 ? -3 : 3) * k * (wide ? 0.5 : 1),
            scale: 0.86,
            opacity: 0,
            transformPerspective: 1400,
            transformOrigin: '50% 100%',
          },
          {
            rotateX: 0,
            rotateZ: 0,
            scale: 1,
            opacity: 1,
            ease: 'power2.out',
            scrollTrigger: { trigger: wrap, start: 'top 105%', end: 'top 62%', scrub: 0.8 },
          }
        );

        // two columns travel at different speeds; full-width rows drift evenly
        const travel = (twoCol ? (left ? 50 : 140) : 60) * k;
        gsap.fromTo(
          wrap,
          { y: travel },
          {
            y: -travel,
            ease: 'none',
            scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          }
        );

        // the screenshot pans inside its frame
        gsap.fromTo(
          wrap.querySelector('.project-image-pan'),
          { yPercent: -12 * k },
          {
            yPercent: 12 * k,
            ease: 'none',
            scrollTrigger: { trigger: wrap, start: 'top bottom', end: 'bottom top', scrub: true },
          }
        );
      });
    };

    mm.add(
      { desktop: '(min-width: 1024px)', mobile: '(max-width: 1023px)' },
      (ctx) => {
        if (wide && view === 'stack' && ctx.conditions.desktop) return stackedMode();
        bootUps();
        flowMode(ctx.conditions);
        return undefined;
      }
    );

    // switching Stack <-> List changes the page height: bring the controls back into view
    if (lastView.current !== view) {
      lastView.current = view;
      ScrollTrigger.refresh();
      const shell = shellRef.current;
      if (shell) window.scrollTo({ top: shell.getBoundingClientRect().top + window.scrollY - 100, behavior: 'instant' });
    }

    return () => mm.revert();
  }, [projects, wide, view]);

  // Hover: 3D tilt toward the pointer, glare, and a "Visit" bubble that follows the cursor
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const onMove = (e) => {
      const card = e.target.closest?.('.project-editorial-card');
      if (!card) return;
      const r = card.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width;
      const ny = (e.clientY - r.top) / r.height;
      card.style.setProperty('--ry', `${(nx - 0.5) * 7}deg`);
      card.style.setProperty('--rx', `${(0.5 - ny) * 6}deg`);
      card.style.setProperty('--gx', `${nx * 100}%`);
      card.style.setProperty('--gy', `${ny * 100}%`);

      const media = card.querySelector('.project-media-wrapper');
      if (media) {
        const m = media.getBoundingClientRect();
        media.style.setProperty('--cx', `${e.clientX - m.left}px`);
        media.style.setProperty('--cy', `${e.clientY - m.top}px`);
      }
    };
    const onOut = (e) => {
      const card = e.target.closest?.('.project-editorial-card');
      if (!card || card.contains(e.relatedTarget)) return;
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--rx', '0deg');
    };
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerout', onOut);
    return () => {
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerout', onOut);
    };
  }, []);

  return (
    <div className="project-showcase" ref={shellRef}>
      {toolbar}
      <div className={`project-asymmetric-mosaic${wide ? ' is-wide' : ''}`} ref={rootRef}>
      {projects.map((project, index) => (
        <div
          key={`${project.slug || project.id}-${index}`}
          className={`project-card-wrap ${project.gridSpan || ''}`}
        >
          <ProjectCard project={project} index={index} />
        </div>
      ))}
      </div>
    </div>
  );
}
