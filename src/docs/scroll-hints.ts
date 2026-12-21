import { useEffect, type RefObject } from "react";

/**
 * Fallback for the scroll hints in styles.css (`scroll-fade-x`, `scroll-shadow-y`).
 * Where scroll-driven animations work, CSS does everything and this does nothing.
 * Elsewhere it toggles `more-start` / `more-end` from two sentinels, so a scroller
 * with a hidden scrollbar still shows that there is more to see.
 */
export function useScrollHints(ref: RefObject<HTMLElement | null>, axis: "x" | "y" = "x") {
  useEffect(() => {
    const el = ref.current;
    if (!el || (typeof CSS !== "undefined" && CSS.supports("animation-timeline", "scroll()"))) return;
    const make = () => {
      const s = document.createElement("span");
      s.setAttribute("aria-hidden", "true");
      s.style.cssText = `display:inline-block;flex:none;min-inline-size:1px;min-block-size:1px;${axis === "x" ? "" : "inline-size:100%;"}`;
      return s;
    };
    const start = make();
    const end = make();
    el.prepend(start);
    el.append(end);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) el.classList.toggle(e.target === start ? "more-start" : "more-end", !e.isIntersecting);
      },
      { root: el },
    );
    io.observe(start);
    io.observe(end);
    return () => {
      io.disconnect();
      start.remove();
      end.remove();
    };
  }, [ref, axis]);
}

/** True while the element's content is wider than the element (so it needs to be keyboard-scrollable). */
export function useOverflowsX(ref: RefObject<HTMLElement | null>, set: (v: boolean) => void) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const check = () => set(el.scrollWidth > el.clientWidth + 1);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    check();
    return () => ro.disconnect();
  }, [ref, set]);
}
