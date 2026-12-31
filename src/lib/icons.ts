import {
  iconBack,
  iconBackspace,
  iconBookmark,
  iconCalendar,
  iconCalendarFilled,
  iconChevronDown,
  iconChevronRight,
  iconChevronUp,
  iconClose,
  iconDownload,
  iconHistory,
  iconHome,
  iconHomeFilled,
  iconLayers,
  iconLayersFilled,
  iconLock,
  iconLockFilled,
  iconMinus,
  iconMoon,
  iconPlus,
  iconReset,
  iconSearch,
  iconSearchFilled,
  iconSettings,
  iconSettingsFilled,
  iconShare,
  iconSun,
  iconUser,
  makeCustomSvg,
  makeSvg,
} from '@spaced/core';

export {
  iconBack,
  iconBackspace,
  iconBookmark,
  iconCalendar,
  iconCalendarFilled,
  iconChevronDown,
  iconChevronRight,
  iconChevronUp,
  iconClose,
  iconDownload,
  iconHistory,
  iconHome,
  iconHomeFilled,
  iconLayers,
  iconLayersFilled,
  iconLock,
  iconLockFilled,
  iconMinus,
  iconMoon,
  iconPlus,
  iconReset,
  iconSearch,
  iconSearchFilled,
  iconSettings,
  iconSettingsFilled,
  iconShare,
  iconSun,
  iconUser,
  makeCustomSvg,
  makeSvg,
};

export function iconArrowRight(size = 15): SVGSVGElement {
  return makeSvg(
    [
      { tag: 'path', attrs: { d: 'M5 12h14' } },
      { tag: 'path', attrs: { d: 'm12 5 7 7-7 7' } },
    ],
    size
  );
}

export function iconSquare(size = 15): SVGSVGElement {
  return makeSvg(
    [{ tag: 'rect', attrs: { width: '18', height: '18', x: '3', y: '3', rx: '2' } }],
    size
  );
}

export function iconCompass(size = 15): SVGSVGElement {
  return makeSvg(
    [
      { tag: 'circle', attrs: { cx: '12', cy: '12', r: '10' } },
      { tag: 'polygon', attrs: { points: '16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76' } },
    ],
    size
  );
}

export function iconBox(size = 15): SVGSVGElement {
  return makeSvg(
    [
      { tag: 'path', attrs: { d: 'M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z' } },
      { tag: 'path', attrs: { d: 'm3.3 7 8.7 5 8.7-5' } },
      { tag: 'path', attrs: { d: 'M12 22V12' } },
    ],
    size
  );
}

export function iconSliders(size = 15): SVGSVGElement {
  return makeSvg(
    [
      { tag: 'line', attrs: { x1: '21', x2: '14', y1: '4', y2: '4' } },
      { tag: 'line', attrs: { x1: '10', x2: '3', y1: '4', y2: '4' } },
      { tag: 'line', attrs: { x1: '21', x2: '12', y1: '12', y2: '12' } },
      { tag: 'line', attrs: { x1: '8', x2: '3', y1: '12', y2: '12' } },
      { tag: 'line', attrs: { x1: '21', x2: '16', y1: '20', y2: '20' } },
      { tag: 'line', attrs: { x1: '12', x2: '3', y1: '20', y2: '20' } },
      { tag: 'line', attrs: { x1: '14', x2: '14', y1: '2', y2: '6' } },
      { tag: 'line', attrs: { x1: '8', x2: '8', y1: '10', y2: '14' } },
      { tag: 'line', attrs: { x1: '16', x2: '16', y1: '18', y2: '22' } },
    ],
    size
  );
}

export function iconDotMatrix(size = 15): SVGSVGElement {
  return makeCustomSvg(
    [
      { tag: 'circle', attrs: { cx: '5', cy: '5', r: '1.5', fill: 'currentColor' } },
      { tag: 'circle', attrs: { cx: '12', cy: '5', r: '1.5', fill: 'currentColor' } },
      { tag: 'circle', attrs: { cx: '19', cy: '5', r: '1.5', fill: 'currentColor' } },
      { tag: 'circle', attrs: { cx: '5', cy: '12', r: '1.5', fill: 'currentColor' } },
      { tag: 'circle', attrs: { cx: '12', cy: '12', r: '1.5', fill: 'currentColor' } },
      { tag: 'circle', attrs: { cx: '19', cy: '12', r: '1.5', fill: 'currentColor' } },
      { tag: 'circle', attrs: { cx: '5', cy: '19', r: '1.5', fill: 'currentColor' } },
      { tag: 'circle', attrs: { cx: '12', cy: '19', r: '1.5', fill: 'currentColor' } },
      { tag: 'circle', attrs: { cx: '19', cy: '19', r: '1.5', fill: 'currentColor' } },
    ],
    size
  );
}
