import { getStatusMeta, type StatusCode } from './spaced';

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className = '',
  text?: string
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function clearChildren(node: Element): void {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

export function createStatusBadge(
  code: StatusCode,
  options: { showLabel?: boolean; active?: boolean } = {}
): HTMLSpanElement {
  const meta = getStatusMeta(code);
  const badge = el(
    'span',
    `status-badge mono${options.active ? ' is-active' : ''}`,
    options.showLabel ? `${meta.badge} ${meta.label}` : meta.badge
  );
  badge.setAttribute('aria-label', `Status ${meta.label}`);
  return badge;
}

export function createSwitchControl(options: {
  checked: boolean;
  ariaLabel: string;
  onChange: (nextChecked: boolean) => void;
}): HTMLButtonElement {
  let state = options.checked;
  const btn = el('button', 'switch');
  btn.type = 'button';
  btn.setAttribute('role', 'switch');
  btn.setAttribute('aria-checked', String(state));
  btn.setAttribute('aria-label', options.ariaLabel);
  btn.appendChild(el('span', 'switch-thumb'));

  btn.addEventListener('click', () => {
    state = !state;
    btn.setAttribute('aria-checked', String(state));
    options.onChange(state);
  });

  return btn;
}
