"use client";

import { useState, useCallback } from "react";

/**
 * Tracks newly added item indices in an admin array so they render at the top
 * with a highlight badge while keeping the underlying array order intact on save.
 */
export function useNewRowOrder() {
  const [newIndices, setNewIndices] = useState<number[]>([]);

  const markAdded = useCallback((newIndex: number) => {
    setNewIndices((prev) => [newIndex, ...prev]);
  }, []);

  const markRemoved = useCallback((removedIndex: number) => {
    setNewIndices((prev) =>
      prev.filter((i) => i !== removedIndex).map((i) => (i > removedIndex ? i - 1 : i))
    );
  }, []);

  const orderedIndices = useCallback(
    (length: number) => {
      const rest: number[] = [];
      for (let i = 0; i < length; i++) {
        if (!newIndices.includes(i)) rest.push(i);
      }
      return [...newIndices.filter((i) => i >= 0 && i < length), ...rest];
    },
    [newIndices]
  );

  const isNew = useCallback((idx: number) => newIndices.includes(idx), [newIndices]);

  const resetNew = useCallback(() => setNewIndices([]), []);

  return { markAdded, markRemoved, orderedIndices, isNew, resetNew };
}
