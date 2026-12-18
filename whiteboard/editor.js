import React from 'react';
import { createRoot } from 'react-dom/client';
import { Excalidraw } from '@excalidraw/excalidraw';
import '@excalidraw/excalidraw/index.css';

export function mountEditor(container, scene, onChange) {
  window.EXCALIDRAW_ASSET_PATH = import.meta.env.BASE_URL + 'excalidraw/';
  const root = createRoot(container);
  const render = () => root.render(React.createElement(Excalidraw, {
    initialData: { ...scene, scrollToContent: scene.elements.length > 0 },
    onChange,
    theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
    validateEmbeddable: false,
    UIOptions: { canvasActions: { loadScene: false, saveToActiveFile: false } },
  }));
  const theme = new MutationObserver(render);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  render();
  return () => { theme.disconnect(); root.unmount(); };
}
