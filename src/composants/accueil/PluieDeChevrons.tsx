'use client';

import { useEffect, useRef } from 'react';
import { LOGO } from '@/contenu/logo';
import { calme, gsap } from '@/lib/animation';

type Goutte = { x: number; y: number; vx: number; vy: number; a: number; va: number; t: number; ouvre: boolean };
const DOUCEUR = 24;

/** Des chevrons qui tombent en douceur et s'écartent du pointeur. */
export function PluieDeChevrons() {
  const carte = useRef<HTMLElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const averse = useRef<() => void>(() => {});

  useEffect(() => {
    const el = carte.current!;
    const canvas = toile.current!;
    const c = canvas.getContext('2d')!;
    const formes = { ouvre: new Path2D(LOGO.ouvre), ferme: new Path2D(LOGO.ferme) };
    const main = { x: -999, y: -999 };
    let L = 0;
    let H = 0;
    let visible = false;
    let gouttes: Goutte[] = [];

    const nouvelle = (y: number, vy = 0): Goutte => ({
      x: Math.random() * L,
      y,
      vx: 0,
      vy,
      a: Math.random() * 0.6 - 0.3,
      va: Math.random() * 0.8 - 0.4,
      t: 0.1 + Math.random() * 0.08,
      ouvre: Math.random() < 0.5,
    });

    const peindre = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, L, H);
      for (const g of gouttes) {
        c.save();
        c.translate(g.x, g.y);
        c.rotate(g.a);
        c.scale(g.t, g.t);
        // Centre de chaque chevron dans le repère du logo.
        c.translate(g.ouvre ? -155 : -2361, -341);
        c.fillStyle = g.ouvre ? '#1455E7' : '#65921D';
        c.fill(formes[g.ouvre ? 'ouvre' : 'ferme']);
        c.restore();
      }
    };

    const mesurer = () => {
      L = el.clientWidth;
      H = el.clientHeight;
      const d = Math.min(devicePixelRatio || 1, 2);
      Object.assign(canvas, { width: L * d, height: H * d });
      if (!gouttes.length) gouttes = Array.from({ length: 20 }, (_, i) => nouvelle((i / 20) * H, DOUCEUR));
      peindre();
    };
    const taille = new ResizeObserver(mesurer);
    taille.observe(el);
    if (calme()) return () => taille.disconnect();

    const tomber = (_: number, ms: number) => {
      if (!visible) return;
      const dt = Math.min(ms / 1000, 0.05);
      gouttes = gouttes.filter((g) => {
        const dx = g.x - main.x;
        const dy = g.y - main.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 110) {
          const f = (1 - d / 110) * 2400 * dt;
          g.vx += (dx / d) * f;
          g.vy += (dy / d) * f;
          g.va += (dx / d) * dt * 12;
        }
        g.vx *= 1 - 1.8 * dt;
        g.vy += (DOUCEUR + g.t * 260 - g.vy) * 1.8 * dt;
        g.va *= 1 - 0.7 * dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.a += g.va * dt;
        if (g.y < H + 40 && g.x > -60 && g.x < L + 60) return true;
        if (gouttes.length > 20) return false; // les chevrons d'une averse ne reviennent pas
        Object.assign(g, nouvelle(-40, DOUCEUR));
        return true;
      });
      peindre();
    };
    averse.current = () => {
      if (gouttes.length < 120)
        gouttes = gouttes.concat(Array.from({ length: 30 }, () => nouvelle(-40 - Math.random() * 220, 320)));
    };
    const bouger = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      main.x = e.clientX - r.left;
      main.y = e.clientY - r.top;
    };
    const partir = () => Object.assign(main, { x: -999, y: -999 });
    const vue = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    vue.observe(el);
    el.addEventListener('pointermove', bouger);
    el.addEventListener('pointerleave', partir);
    gsap.ticker.add(tomber);
    return () => {
      taille.disconnect();
      vue.disconnect();
      el.removeEventListener('pointermove', bouger);
      el.removeEventListener('pointerleave', partir);
      gsap.ticker.remove(tomber);
    };
  }, []);

  return (
    <article ref={carte} className="essai pluie" data-fond="sombre">
      <canvas ref={toile} aria-hidden="true" />
      <div className="bas">
        <h3>Pluie de chevrons</h3>
        <button type="button" className="bouton blanc" onClick={() => averse.current()}>
          Lâcher une averse
        </button>
      </div>
    </article>
  );
}
