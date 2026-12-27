import { el } from './dom';

export type NavDockShape = 'spaced' | 'pill';
export type NavDockSurface = 'solid' | 'glass';

export interface NavDockItem {
  id: string;
  label: string;
  icon: () => SVGSVGElement;
}

export interface NavDockOptions {
  items: readonly NavDockItem[];
  activeId: string;
  ariaLabel: string;
  shape?: NavDockShape;
  surface?: NavDockSurface;
  useCurrentPage?: boolean;
  onSelect: (id: string) => void;
}

export interface NavDockHandle {
  element: HTMLElement;
  setActive: (id: string) => void;
  setShape: (shape: NavDockShape) => void;
  setSurface: (surface: NavDockSurface) => void;
}

/**
 * Fixed equal-width icon-over-label floating navigation dock with a smooth
 * monochrome sliding indicator and outline-only 1.5px icons.
 */
export function createNavDock({
  items,
  activeId,
  ariaLabel,
  shape = 'pill',
  surface = 'glass',
  useCurrentPage = false,
  onSelect,
}: NavDockOptions): NavDockHandle {
  let currentId = activeId;
  let currentShape: NavDockShape = shape;
  let currentSurface: NavDockSurface = surface;

  const nav = el('nav', 'sdock');
  nav.setAttribute('aria-label', ariaLabel);

  const track = el('div', 'sdock-track');
  track.style.setProperty('--sdock-count', String(items.length));

  const indicator = el('span', 'sdock-indicator');
  indicator.setAttribute('aria-hidden', 'true');
  track.appendChild(indicator);

  const buttons = new Map<string, HTMLButtonElement>();
  for (const item of items) {
    const btn = el('button', 'sdock-item');
    btn.type = 'button';

    const iconWrap = el('span', 'sdock-icon');
    iconWrap.appendChild(item.icon());

    btn.appendChild(iconWrap);
    btn.appendChild(el('span', 'sdock-label', item.label));
    btn.addEventListener('click', () => {
      if (currentId !== item.id) {
        currentId = item.id;
        sync();
      }
      onSelect(item.id);
    });

    buttons.set(item.id, btn);
    track.appendChild(btn);
  }

  nav.appendChild(track);

  function sync(): void {
    const activeIdx = Math.max(
      0,
      items.findIndex((item) => item.id === currentId)
    );
    track.style.setProperty('--sdock-index', String(activeIdx));
    nav.classList.toggle('is-pill', currentShape === 'pill');
    nav.classList.toggle('is-glass', currentSurface === 'glass');

    for (const [id, btn] of buttons.entries()) {
      const active = id === currentId;
      btn.classList.toggle('is-active', active);
      if (useCurrentPage) {
        if (active) btn.setAttribute('aria-current', 'page');
        else btn.removeAttribute('aria-current');
      } else {
        btn.setAttribute('aria-pressed', String(active));
      }
    }
  }

  sync();

  return {
    element: nav,
    setActive(id: string) {
      currentId = id;
      sync();
    },
    setShape(nextShape: NavDockShape) {
      currentShape = nextShape;
      sync();
    },
    setSurface(nextSurface: NavDockSurface) {
      currentSurface = nextSurface;
      sync();
    },
  };
}
