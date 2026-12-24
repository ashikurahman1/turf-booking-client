import { useEffect, useRef } from "react";

// For rows that scroll sideways: keeps the selected item in view.
// It moves only the row itself, never the page.
export function useShowSelected<T extends HTMLElement>(selected: string) {
  const row = useRef<T>(null);
  useEffect(() => {
    const item = row.current?.querySelector<HTMLElement>('[aria-pressed="true"], [aria-current="page"]');
    if (!row.current || !item) return;
    const rowBox = row.current.getBoundingClientRect();
    const itemBox = item.getBoundingClientRect();
    if (itemBox.left < rowBox.left || itemBox.right > rowBox.right)
      row.current.scrollLeft += itemBox.left - rowBox.left - (rowBox.width - itemBox.width) / 2;
  }, [selected]);
  return row;
}
