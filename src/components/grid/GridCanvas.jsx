import { useMemo, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { CONFIG } from "./gridConfig";
import {
  EMPTY_COLORS,
  matchesFilter,
  calculateGridDimensions,
  getCardMetrics,
} from "./gridState";
import { ShoeTile } from "./ShoeTile";

// --- OPTIMIZED COMPONENT: GRID CANVAS ---
// Renders a single set of items with Time-Sliced mounting & centered symmetric rows
export function GridCanvas({
  items,
  gridVisible,
  transitionStartTime,
  interactive,
  filter = "all",
  colorFilter = EMPTY_COLORS,
  onSelectShoe,
  hiddenTileIndex = null,
}) {
  const { mappedItems, filteredGridDims } = useMemo(() => {
    const { spacingX, spacingY } = getCardMetrics();
    const filteredItems = items.filter((item) =>
      matchesFilter(item, filter, colorFilter)
    );
    const filteredCount = filteredItems.length;
    const filteredDims = calculateGridDimensions(filteredCount);
    const originalDims = calculateGridDimensions(items.length);

    const maxDelay = gridVisible
      ? CONFIG.enterStaggerDelay
      : CONFIG.exitStaggerDelay;

    const totalRows = Math.ceil(filteredCount / filteredDims.cols);
    const lastRowCount = filteredCount % filteredDims.cols || filteredDims.cols;

    let filteredIdx = 0;
    const mapped = items.map((shoe, i) => {
      const matches = matchesFilter(shoe, filter, colorFilter);
      let targetPos;
      if (matches) {
        const col = filteredIdx % filteredDims.cols;
        const row = Math.floor(filteredIdx / filteredDims.cols);
        // Center the last row horizontally if incomplete for clean symmetry
        const isLastRow = row === totalRows - 1;
        const rowItems = isLastRow ? lastRowCount : filteredDims.cols;
        const rowWidth = rowItems * spacingX;

        targetPos = {
          x: col * spacingX - rowWidth / 2 + spacingX / 2,
          y: -(row * spacingY) + filteredDims.height / 2 - spacingY / 2,
        };
        filteredIdx++;
      } else {
        const col = i % originalDims.cols;
        const row = Math.floor(i / originalDims.cols);
        targetPos = {
          x: col * spacingX - originalDims.width / 2 + spacingX / 2,
          y: -(row * spacingY) + originalDims.height / 2 - spacingY / 2,
        };
      }
      return {
        ...shoe,
        index: i,
        randomDelay: Math.random() * maxDelay,
        basePos: targetPos,
        matchesFilter: matches,
      };
    });
    return {
      mappedItems: mapped,
      filteredGridDims: filteredDims,
    };
  }, [items, filter, colorFilter, gridVisible]);

  // Time-sliced mounting to avoid GPU upload spikes
  const [mountedCount, setMountedCount] = useState(
    gridVisible ? 0 : items.length
  );
  useFrame(() => {
    if (mountedCount < mappedItems.length) {
      setMountedCount((prev) => Math.min(prev + 5, mappedItems.length));
    }
  });

  return (
    <>
      {mappedItems.map((item, i) => {
        if (i > mountedCount) return null;
        return (
          <ShoeTile
            key={item.product_url || item.id || item.index}
            data={item}
            index={item.index}
            basePos={item.basePos}
            gridVisible={gridVisible}
            transitionStartTime={transitionStartTime}
            interactive={interactive && item.matchesFilter}
            matchesFilter={item.matchesFilter}
            gridHeight={filteredGridDims.height}
            onSelectShoe={onSelectShoe}
            isHidden={interactive && hiddenTileIndex === item.index}
          />
        );
      })}
    </>
  );
}
