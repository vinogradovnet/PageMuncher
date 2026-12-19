// Multi-strategy page turning engine with automatic probing.
// Handles synthetic-event quirks in Kindle Cloud Reader as well as generic web ebook readers.

import { nextPageControl, RENDERER_SELECTOR } from './dom.js';

export function sendKey(target, keyName) {
  const keyMap = {
    ArrowRight: { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39, which: 39 },
    ArrowLeft: { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37, which: 37 },
    PageDown: { key: 'PageDown', code: 'PageDown', keyCode: 34, which: 34 },
    Space: { key: ' ', code: 'Space', keyCode: 32, which: 32 }
  };
  const spec = keyMap[keyName] || keyMap.ArrowRight;
  for (const type of ['keydown', 'keypress', 'keyup']) {
    target.dispatchEvent(new KeyboardEvent(type, {
      ...spec,
      bubbles: true,
      cancelable: true,
      composed: true,
      view: window
    }));
  }
}

function dispatchClick(target, clientX, clientY) {
  const base = {
    bubbles: true,
    cancelable: true,
    composed: true,
    view: window,
    clientX,
    clientY,
    button: 0
  };
  target.dispatchEvent(new PointerEvent('pointerdown', base));
  target.dispatchEvent(new MouseEvent('mousedown', base));
  target.dispatchEvent(new PointerEvent('pointerup', base));
  target.dispatchEvent(new MouseEvent('mouseup', base));
  target.dispatchEvent(new MouseEvent('click', base));
}

function clickCentre(element) {
  const rect = element.getBoundingClientRect();
  dispatchClick(element, rect.left + rect.width / 2, rect.top + rect.height / 2);
}

function clickEdge(direction = 'ltr') {
  const container = document.querySelector(RENDERER_SELECTOR) || document.body;
  const rect = container?.getBoundingClientRect();
  if (!rect?.width) return;
  const x = direction === 'rtl'
    ? rect.left + Math.max(8, rect.width * 0.08)
    : rect.right - Math.max(8, rect.width * 0.08);
  const y = rect.top + rect.height / 2;
  const target = document.elementFromPoint(x, y);
  if (target) dispatchClick(target, x, y);
}

export function buildStrategies(opts = {}) {
  const {
    direction = 'ltr',
    turnKey = null,
    nextSelector = ''
  } = opts;
  const key = turnKey || (direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight');

  const strategies = [];

  if (nextSelector && nextSelector.trim()) {
    strategies.push({
      name: 'custom-selector',
      run: () => {
        const el = nextPageControl(direction, nextSelector);
        if (el) clickCentre(el);
      }
    });
  }

  strategies.push(
    {
      name: 'next-button',
      run: () => {
        const control = nextPageControl(direction);
        if (control) clickCentre(control);
      }
    },
    { name: 'keys-document', run: () => sendKey(document, key) },
    { name: 'keys-window', run: () => sendKey(window, key) },
    {
      name: 'keys-renderer',
      run: () => {
        const renderer = document.querySelector(RENDERER_SELECTOR);
        renderer?.focus?.();
        sendKey(renderer || document, key);
      }
    },
    { name: 'keys-body', run: () => sendKey(document.body, key) },
    { name: 'click-edge', run: () => clickEdge(direction) }
  );

  return strategies;
}

export function createTurnProber(rememberedName = null, opts = {}) {
  const strategies = buildStrategies(opts);
  let chosen = strategies.findIndex((s) => s.name === rememberedName);
  let probing = chosen < 0;
  let nextProbe = 0;
  let lastAttempt = -1;

  return {
    get probing() {
      return probing;
    },
    stallBudget(settled) {
      return probing ? strategies.length + 1 : settled;
    },
    settle() {
      if (!probing || lastAttempt < 0) return null;
      chosen = lastAttempt;
      probing = false;
      return strategies[chosen].name;
    },
    resetProbing() {
      probing = true;
      nextProbe = 0;
      lastAttempt = -1;
    },
    turn() {
      if (!probing) {
        strategies[chosen].run();
        return strategies[chosen].name;
      }
      if (nextProbe >= strategies.length) return null;
      lastAttempt = nextProbe;
      nextProbe += 1;
      strategies[lastAttempt].run();
      return strategies[lastAttempt].name;
    }
  };
}
