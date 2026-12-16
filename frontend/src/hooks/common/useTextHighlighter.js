import { useCallback, useEffect } from 'react';

const HIGHLIGHT_CLASS =
  'bg-yellow-300/70 text-inherit rounded px-0.5 transition-colors cursor-pointer';

function unwrapMark(mark) {
  const parent = mark.parentNode;
  if (!parent) return;
  while (mark.firstChild) {
    parent.insertBefore(mark.firstChild, mark);
  }
  parent.removeChild(mark);
  parent.normalize();
}

function isInsideContainers(node, containerRefs) {
  return containerRefs.some((ref) => ref?.current && ref.current.contains(node));
}

/**
 * Hook para subrayar y des-subrayar texto dentro de uno o varios contenedores.
 * Cuando `penMode` está activo:
 * - Al seleccionar texto con el mouse: subraya la selección, o des-subraya si ya estaba subrayada.
 * - Al hacer clic sobre un texto ya subrayado (<mark>): lo des-subraya.
 */
export default function useTextHighlighter(containerOrRefs, { penMode = false } = {}) {
  const getRefs = useCallback(
    () => (Array.isArray(containerOrRefs) ? containerOrRefs : [containerOrRefs]),
    [containerOrRefs]
  );

  const toggleHighlight = useCallback(
    (targetNode = null) => {
      const containerRefs = getRefs();
      const selection = window.getSelection();

      // 1. Si hay texto seleccionado con el mouse
      if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
        const range = selection.getRangeAt(0);
        const anchor = range.commonAncestorContainer;

        if (!isInsideContainers(anchor, containerRefs)) return;

        const anchorEl = anchor.nodeType === Node.ELEMENT_NODE ? anchor : anchor.parentElement;
        if (anchorEl?.closest('button, input, select, textarea, [data-highlight-toolbar]')) {
          return;
        }

        // Si la selección está dentro de un <mark>, des-subrayar
        const enclosingMark = anchorEl?.closest('mark');
        if (enclosingMark && isInsideContainers(enclosingMark, containerRefs)) {
          unwrapMark(enclosingMark);
          selection.removeAllRanges();
          return;
        }

        // Si la selección contiene uno o más <mark>, des-subrayar todos ellos
        const fragmentPreview = range.cloneContents();
        if (fragmentPreview.querySelector('mark')) {
          const ancestorEl = anchorEl;
          if (ancestorEl) {
            const marksInAncestor = Array.from(ancestorEl.querySelectorAll('mark')).filter((m) =>
              range.intersectsNode(m)
            );
            if (marksInAncestor.length > 0) {
              marksInAncestor.forEach(unwrapMark);
              selection.removeAllRanges();
              return;
            }
          }
        }

        // Subrayar la nueva selección
        const mark = document.createElement('mark');
        mark.className = HIGHLIGHT_CLASS;
        try {
          const contents = range.extractContents();
          mark.appendChild(contents);
          range.insertNode(mark);
        } catch (e) {
          console.warn('No se pudo subrayar la selección:', e);
        }

        selection.removeAllRanges();
        return;
      }

      // 2. Clic simple sobre un <mark> existente -> des-subrayar
      const clickedEl =
        targetNode?.nodeType === Node.ELEMENT_NODE ? targetNode : targetNode?.parentElement;
      const clickedMark = clickedEl?.closest?.('mark');
      if (clickedMark && isInsideContainers(clickedMark, containerRefs)) {
        unwrapMark(clickedMark);
      }
    },
    [getRefs]
  );

  useEffect(() => {
    if (!penMode) return;

    const handleMouseUp = (event) => {
      if (event.button !== 0) return;
      if (event.target?.closest?.('[data-highlight-toolbar]')) return;
      setTimeout(() => toggleHighlight(event.target), 0);
    };

    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [penMode, toggleHighlight]);

  return { applyHighlight: toggleHighlight };
}
