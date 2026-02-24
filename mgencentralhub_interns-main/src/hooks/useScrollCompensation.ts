import { useEffect } from "react";

/**
 * Compensates for scrollbar width when modals open/close
 * Prevents page layout shift by adding padding when scrollbar disappears
 */
export function useScrollCompensation() {
  useEffect(() => {
    const getScrollbarWidth = (): number => {
      // Create a temporary element to measure scrollbar width
      const outer = document.createElement("div");
      outer.style.visibility = "hidden";
      outer.style.overflow = "scroll";
      document.body.appendChild(outer);

      const inner = document.createElement("div");
      outer.appendChild(inner);

      const scrollbarWidth = outer.offsetWidth - inner.offsetWidth;
      outer.remove();

      return scrollbarWidth;
    };

    const scrollbarWidth = getScrollbarWidth();

    // Observe when body overflow is changed (Dialog adds overflow: hidden)
    const observer = new MutationObserver(() => {
      const bodyStyle = window.getComputedStyle(document.body);
      const isOverflowHidden = bodyStyle.overflow === "hidden";

      if (isOverflowHidden && scrollbarWidth > 0) {
        // Modal is open, add padding to compensate
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      } else {
        // Modal is closed, remove padding
        document.body.style.paddingRight = "";
      }
    });

    // Watch for changes to body attributes and styles
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["style"],
      subtree: false,
    });

    return () => {
      observer.disconnect();
      document.body.style.paddingRight = "";
    };
  }, []);
}
