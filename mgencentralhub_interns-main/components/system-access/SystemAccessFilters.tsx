"use client";

import { RefObject, useLayoutEffect } from "react";
import { SkeletonFilterPill } from "./SystemAccessSkeletons";

interface Filter {
  id: string;
  label: string;
  color: string;
}

interface FiltersForDisplay {
  visible: Filter[];
  extra: Filter[];
}

interface SystemAccessFiltersProps {
  isLoading: boolean;
  filtersForDisplay: FiltersForDisplay;
  activeFilter: string;
  onFilterChange: (filterId: string) => void;
  showExtraFilters: boolean;
  onToggleExtraFilters: () => void;
  maxExtraVisible: number;
  setMaxExtraVisible: (n: number) => void;
  role: string;
  /** ref for the outer filter row — used for ResizeObserver */
  filtersRowRef: RefObject<HTMLDivElement>;
  /** ref for the hidden measure clone — used to calculate overflow */
  filtersMeasureRef: RefObject<HTMLDivElement>;
}

export function SystemAccessFilters({
  isLoading,
  filtersForDisplay,
  activeFilter,
  onFilterChange,
  showExtraFilters,
  onToggleExtraFilters,
  maxExtraVisible,
  setMaxExtraVisible,
  role,
  filtersRowRef,
  filtersMeasureRef,
}: SystemAccessFiltersProps) {
  // Measure available space and calculate how many extra filters fit
  useLayoutEffect(() => {
    const container = filtersRowRef.current;
    const measure = filtersMeasureRef.current;
    if (!container || !measure) return;

    const calculate = () => {
      if (role !== "admin") {
        setMaxExtraVisible(0);
        return;
      }

      const containerWidth = container.getBoundingClientRect().width;
      if (!containerWidth) return;

      const style = getComputedStyle(container);
      const gap = parseFloat(style.columnGap || style.gap || "0px") || 0;
      const children = Array.from(measure.children) as HTMLElement[];
      const mainEls = children.filter((el) => el.dataset.role === "main");
      const toggleEl = children.find((el) => el.dataset.role === "toggle");
      const extraEls = children.filter((el) => el.dataset.role === "extra");

      let used = 0;
      let count = 0;
      const addWidth = (w: number) => {
        if (count > 0) used += gap;
        used += w;
        count++;
      };

      mainEls.forEach((el) => addWidth(el.getBoundingClientRect().width));
      if (toggleEl) addWidth(toggleEl.getBoundingClientRect().width);

      let extraVisibleCount = 0;
      for (const el of extraEls) {
        const w = el.getBoundingClientRect().width;
        if (used + (count > 0 ? gap : 0) + w <= containerWidth) {
          addWidth(w);
          extraVisibleCount++;
        } else {
          break;
        }
      }
      setMaxExtraVisible(extraVisibleCount);
    };

    calculate();
    const observer = new ResizeObserver(calculate);
    observer.observe(container);
    return () => observer.disconnect();
  }, [filtersForDisplay.visible, filtersForDisplay.extra]);

  const pillBase =
    "group flex items-center gap-3 px-4 py-2 rounded-full border transition-all duration-300 ease-in-out";
  const pillActive =
    "bg-blue-600 border-blue-600 text-white shadow-md ring-2 ring-blue-200 dark:ring-blue-900";
  const pillInactive =
    "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50 dark:hover:bg-gray-700";

  const hiddenExtra = Math.max(filtersForDisplay.extra.length - maxExtraVisible, 0);

  return (
    <div
      ref={filtersRowRef}
      className="relative flex flex-wrap gap-3 mb-8 justify-center sm:justify-start"
    >
      {isLoading ? (
        [...Array(6)].map((_, i) => <SkeletonFilterPill key={i} />)
      ) : (
        <>
          {/* Visible (main) filters */}
          {filtersForDisplay.visible.map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                onClick={() => onFilterChange(filter.id)}
                className={`${pillBase} ${isActive ? pillActive : pillInactive}`}
              >
                <span className={`text-sm font-medium ${isActive ? "text-white" : ""}`}>
                  {String(filter.label)}
                </span>
              </button>
            );
          })}

          {/* Extra filters (overflow) */}
          {(showExtraFilters
            ? filtersForDisplay.extra
            : filtersForDisplay.extra.slice(0, maxExtraVisible)
          ).map((filter) => {
            const isActive = activeFilter === filter.id;
            return (
              <button
                key={filter.id}
                onClick={() => onFilterChange(filter.id)}
                className={`${pillBase} ${isActive ? pillActive : pillInactive}`}
              >
                <span className={`text-sm font-medium ${isActive ? "text-white" : ""}`}>
                  {String(filter.label)}
                </span>
              </button>
            );
          })}

          {/* Toggle overflow button */}
          {hiddenExtra > 0 && (
            <button
              onClick={onToggleExtraFilters}
              className={`${pillBase} gap-2 ${
                showExtraFilters
                  ? "bg-gray-900 text-white border-gray-900 dark:bg-gray-100 dark:text-gray-900 dark:border-gray-100"
                  : pillInactive
              }`}
              aria-expanded={showExtraFilters}
              aria-label="Toggle extra filters"
            >
              <span className="text-sm font-medium">
                {showExtraFilters ? "Hide" : `+${hiddenExtra}`}
              </span>
            </button>
          )}

          {/* Hidden measurement clone (off-screen) */}
          <div
            ref={filtersMeasureRef}
            className="absolute left-[-9999px] top-0 invisible pointer-events-none whitespace-nowrap"
          >
            {filtersForDisplay.visible.map((filter) => (
              <button
                key={`measure-main-${filter.id}`}
                data-role="main"
                className={`${pillBase}`}
              >
                <span className="text-sm font-medium">{String(filter.label)}</span>
              </button>
            ))}
            {filtersForDisplay.extra.length > 0 && (
              <button data-role="toggle" className="group flex items-center gap-2 px-4 py-2 rounded-full border">
                <span className="text-sm font-medium">+{filtersForDisplay.extra.length}</span>
              </button>
            )}
            {filtersForDisplay.extra.map((filter) => (
              <button
                key={`measure-extra-${filter.id}`}
                data-role="extra"
                className={`${pillBase}`}
              >
                <span className="text-sm font-medium">{String(filter.label)}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
