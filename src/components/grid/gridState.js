import * as THREE from "three";
import { CONFIG } from "./gridConfig";

// --- GLOBAL STATE ---
export const rigState = {
  target: new THREE.Vector3(0, 2, 0),
  current: new THREE.Vector3(0, 2, 0),
  velocity: new THREE.Vector3(0, 0, 0),
  zoom: CONFIG.zoomOut,
  isDragging: false,
  activeId: null,
};

// --- HELPER: Symmetric Cutout & Spacing Metrics ---
export const getCardMetrics = () => {
  const width = CONFIG.itemSize; // 2.5
  const height = width / (CONFIG.cardAspect || 500 / 340); // 1.7
  const spacingX = width + (CONFIG.gap || 0.45);
  const spacingY = height + (CONFIG.gapY || 0.65);
  return { width, height, spacingX, spacingY };
};

export const getEffectiveCols = (count) => {
  if (count <= 0) return CONFIG.gridCols;
  if (count <= 4) return count;
  if (count <= 8) return 4; // 4x2 symmetric layout for 8-item drops like Premium V4
  return CONFIG.gridCols;
};

// --- HELPER: Grid Dimensions ---
export const calculateGridDimensions = (count) => {
  const cols = getEffectiveCols(count);
  const rows = Math.max(1, Math.ceil(count / cols));
  const { spacingX, spacingY } = getCardMetrics();
  return {
    width: cols * spacingX,
    height: rows * spacingY,
    cols,
    rows,
  };
};

// Stable empty array to avoid unnecessary re-renders
export const EMPTY_COLORS = [];

// --- HELPER: Check if item matches sub-filter ---
export const matchesFilter = (item, filter, colorFilter = EMPTY_COLORS) => {
  let matchesType = true;
  if (filter === "leather") {
    matchesType = Boolean(item.is_leather) || item.title.toLowerCase().includes("cuir");
  } else if (filter === "budget") {
    const num = item.price_num ?? parseInt(String(item.price || "99999").replace(/[^0-9]/g, ""), 10);
    matchesType = num > 0 && num < 5000;
  }

  let matchesColor = true;
  if (colorFilter.length > 0) {
    const shoeColor = item.primary_color || "";
    matchesColor = colorFilter.some((c) => {
      if (c === "gray") return shoeColor.includes("gray");
      return shoeColor === c;
    });
  }

  return matchesType && matchesColor;
};
