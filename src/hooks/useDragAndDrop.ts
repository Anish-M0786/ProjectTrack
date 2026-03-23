import { useCallback, useRef } from 'react';
import type { Status, Task } from '../types';
import { useStore } from '../store/useStore';

interface DragContext {
  taskId: string;
  sourceStatus: Status;
  sourceIndex: number;
  originElement: HTMLElement | null;
  ghostEl: HTMLElement | null;
  placeholderEl: HTMLElement | null;
  startX: number;
  startY: number;
  offsetX: number;
  offsetY: number;
  currentDropTarget: Status | null;
  originRect: DOMRect | null;
}

function getColumnFromPoint(x: number, y: number): Status | null {
  const el = document.elementFromPoint(x, y);
  if (!el) return null;
  const col = el.closest('[data-column-id]');
  if (!col) return null;
  return col.getAttribute('data-column-id') as Status;
}

export function useDragAndDrop() {
  const moveTask = useStore((s) => s.moveTask);
  const dragCtx = useRef<DragContext | null>(null);

  const onPointerDown = useCallback((
    e: React.PointerEvent<HTMLElement>,
    task: Task,
    sourceIndex: number
  ) => {
    // Only primary pointer (left mouse, first touch)
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.preventDefault();
    const cardEl = e.currentTarget as HTMLElement;
    const rect = cardEl.getBoundingClientRect();

    // Create ghost
    const ghost = cardEl.cloneNode(true) as HTMLElement;
    ghost.classList.add('drag-ghost');
    ghost.style.width = `${rect.width}px`;
    ghost.style.left = `${rect.left}px`;
    ghost.style.top = `${rect.top}px`;
    document.body.appendChild(ghost);

    // Create placeholder
    const placeholder = document.createElement('div');
    placeholder.className = 'drag-placeholder';
    placeholder.style.height = `${rect.height}px`;
    placeholder.style.margin = '0 0 12px 0';
    cardEl.parentElement?.insertBefore(placeholder, cardEl);

    // Hide original card
    cardEl.style.opacity = '0';
    cardEl.style.pointerEvents = 'none';

    dragCtx.current = {
      taskId: task.id,
      sourceStatus: task.status,
      sourceIndex,
      originElement: cardEl,
      ghostEl: ghost,
      placeholderEl: placeholder,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      currentDropTarget: null,
      originRect: rect,
    };

    cardEl.setPointerCapture(e.pointerId);
  }, [moveTask]);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const ctx = dragCtx.current;
    if (!ctx || !ctx.ghostEl) return;

    const x = e.clientX - ctx.offsetX;
    const y = e.clientY - ctx.offsetY;
    ctx.ghostEl.style.left = `${x}px`;
    ctx.ghostEl.style.top = `${y}px`;

    // Detect column under pointer
    // Temporarily hide ghost so elementFromPoint works
    ctx.ghostEl.style.display = 'none';
    const colStatus = getColumnFromPoint(e.clientX, e.clientY);
    ctx.ghostEl.style.display = '';

    // Update drop zone highlights
    if (colStatus !== ctx.currentDropTarget) {
      // Remove old highlight
      if (ctx.currentDropTarget) {
        const prev = document.querySelector(`[data-column-id="${ctx.currentDropTarget}"]`);
        prev?.classList.remove('drop-zone-active');
      }
      // Add new highlight
      if (colStatus) {
        const next = document.querySelector(`[data-column-id="${colStatus}"]`);
        next?.classList.add('drop-zone-active');
      }
      ctx.currentDropTarget = colStatus;
    }
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const ctx = dragCtx.current;
    if (!ctx) return;

    // Clean up highlights
    document.querySelectorAll('.drop-zone-active').forEach((el) => {
      el.classList.remove('drop-zone-active');
    });

    const ghost = ctx.ghostEl;
    const origin = ctx.originElement;
    const placeholder = ctx.placeholderEl;

    if (ctx.currentDropTarget) {
      // Valid drop — move task
      // Count how many cards of target status are above drop point
      const dropCols = document.querySelectorAll(`[data-column-id="${ctx.currentDropTarget}"] [data-task-id]`);
      let targetIndex = 0;
      dropCols.forEach((cardEl) => {
        const r = cardEl.getBoundingClientRect();
        if (r.top + r.height / 2 < e.clientY) targetIndex++;
      });

      moveTask(ctx.taskId, ctx.currentDropTarget, targetIndex);

      // Clean up ghost
      ghost?.remove();
      placeholder?.remove();
      if (origin) {
        origin.style.opacity = '';
        origin.style.pointerEvents = '';
      }
    } else {
      // Snap back
      if (ghost && ctx.originRect) {
        ghost.classList.add('snap-back');
        ghost.style.left = `${ctx.originRect.left}px`;
        ghost.style.top = `${ctx.originRect.top}px`;
        ghost.style.opacity = '0';
        ghost.style.transform = 'rotate(0deg) scale(1)';
        setTimeout(() => {
          ghost.remove();
          placeholder?.remove();
          if (origin) {
            origin.style.opacity = '';
            origin.style.pointerEvents = '';
          }
        }, 380);
      }
    }

    dragCtx.current = null;
  }, [moveTask]);

  return { onPointerDown, onPointerMove, onPointerUp };
}
