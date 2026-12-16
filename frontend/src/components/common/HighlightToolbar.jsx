import React from 'react';
import { FaHighlighter, FaEraser } from 'react-icons/fa';

export default function HighlightToolbar({
  penMode,
  setPenMode,
  onClear,
  containerRef,
  containerRefs,
  fixed = true,
}) {
  const clearHighlights = () => {
    const refs = containerRefs || (containerRef ? [containerRef] : []);
    refs.forEach((ref) => {
      const container = ref?.current;
      if (!container) return;
      container.querySelectorAll('mark').forEach((m) => {
        const parent = m.parentNode;
        if (!parent) return;
        while (m.firstChild) parent.insertBefore(m.firstChild, m);
        parent.removeChild(m);
        parent.normalize();
      });
    });
    if (onClear) onClear();
  };

  return (
    <div
      data-highlight-toolbar
      className={`${
        fixed ? 'fixed bottom-6 right-6 z-40 shadow-2xl shadow-black/60 backdrop-blur-md' : ''
      } flex items-center gap-2 p-2 rounded-2xl bg-slate-900/95 border border-slate-700`}
    >
      <button
        type="button"
        onClick={() => setPenMode((p) => !p)}
        aria-pressed={penMode}
        title={
          penMode
            ? 'Modo subrayado activo: selecciona texto con el mouse para subrayar o des-subrayar'
            : 'Activar modo subrayado con el mouse'
        }
        className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
          penMode
            ? 'bg-yellow-300 text-slate-950 shadow-md shadow-yellow-300/20'
            : 'bg-slate-800 text-slate-300 hover:text-white'
        }`}
      >
        <FaHighlighter /> {penMode ? 'Subrayado activo' : 'Subrayar'}
      </button>
      <button
        type="button"
        onClick={clearHighlights}
        title="Borrar todos los subrayados"
        className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-800 text-slate-300 hover:text-rose-400 flex items-center gap-1.5 transition-colors cursor-pointer"
      >
        <FaEraser /> Limpiar
      </button>
    </div>
  );
}
