import { el } from './dom';

export interface FloatingNavItem {
  id: string;
  label: string;
  outlineIcon: () => SVGSVGElement;
  filledIcon: () => SVGSVGElement;
}

export interface FloatingNavOptions {
  items: readonly FloatingNavItem[];
  activeId: string;
  ariaLabel: string;
  useCurrentPage?: boolean;
  inline?: boolean;
  onSelect: (id: string) => void;
}

export interface FloatingNavHandle {
  element: HTMLElement;
  setActive: (nextId: string) => void;
}

export function createFloatingNavBar({
  items,
  activeId,
  ariaLabel,
  useCurrentPage = false,
  inline = false,
  onSelect,
}: FloatingNavOptions): FloatingNavHandle {
  let currentActive = activeId;

  const nav = el('nav', `fnav-dock${inline ? ' is-inline' : ''}`);
  nav.setAttribute('aria-label', ariaLabel);

  const buttons = new Map<string, HTMLButtonElement>();

  function syncButtons(): void {
    for (const [id, btn] of buttons.entries()) {
      const active = id === currentActive;
      btn.classList.toggle('is-active', active);
      if (useCurrentPage) {
        if (active) {
          btn.setAttribute('aria-current', 'page');
        } else {
          btn.removeAttribute('aria-current');
        }
      } else {
        btn.setAttribute('aria-pressed', String(active));
      }
    }
  }

  for (const item of items) {
    const btn = el('button', 'fnav-item');
    btn.type = 'button';
    btn.setAttribute('aria-label', item.label);

    const outlineWrap = el('span', 'fnav-icon fnav-icon-outline');
    outlineWrap.appendChild(item.outlineIcon());
    btn.appendChild(outlineWrap);

    const filledWrap = el('span', 'fnav-icon fnav-icon-filled');
    filledWrap.appendChild(item.filledIcon());
    btn.appendChild(filledWrap);

    const labelEl = el('span', 'fnav-label', item.label);
    btn.appendChild(labelEl);

    btn.addEventListener('click', () => {
      if (currentActive !== item.id) {
        currentActive = item.id;
        syncButtons();
      }
      onSelect(item.id);
    });

    buttons.set(item.id, btn);
    nav.appendChild(btn);
  }

  syncButtons();

  return {
    element: nav,
    setActive(nextId: string) {
      if (currentActive === nextId) return;
      currentActive = nextId;
      syncButtons();
    },
  };
}
