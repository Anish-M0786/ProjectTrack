import { useState, useRef, useCallback, useEffect } from 'react';

const ROW_HEIGHT = 56; // px
const BUFFER = 5;

export function useVirtualScroll(totalCount: number) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerHeight, setContainerHeight] = useState(600);

  // Measure container height
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    setContainerHeight(el.clientHeight);

    const ro = new ResizeObserver(([entry]) => {
      setContainerHeight(entry.contentRect.height);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const onScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop((e.target as HTMLDivElement).scrollTop);
  }, []);

  const visibleCount = Math.ceil(containerHeight / ROW_HEIGHT);
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - BUFFER);
  const endIndex = Math.min(totalCount - 1, startIndex + visibleCount + BUFFER * 2);

  const totalHeight = totalCount * ROW_HEIGHT;
  const paddingTop = startIndex * ROW_HEIGHT;
  const paddingBottom = Math.max(0, (totalCount - endIndex - 1) * ROW_HEIGHT);

  return {
    containerRef,
    onScroll,
    startIndex,
    endIndex,
    totalHeight,
    paddingTop,
    paddingBottom,
    ROW_HEIGHT,
  };
}
