import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CONFIG } from "./grid/gridConfig";

// High stiffness, moderate damping = "Snappy but smooth" (Apple feel)
const islandTransition = {
  type: "spring",
  stiffness: 500,
  damping: 32,
  mass: 1,
};

const glassSurfaceStyle = {
  background:
    "linear-gradient(135deg, rgba(255, 240, 235, 0.45) 0%, rgba(255, 255, 255, 0.35) 50%, rgba(245, 235, 255, 0.45) 100%)",
  backdropFilter: "blur(40px) saturate(200%)",
  WebkitBackdropFilter: "blur(40px) saturate(200%)",
  border: "1px solid rgba(255, 255, 255, 0.35)",
  boxShadow:
    "0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.55)",
};

export function UnifiedControlBar({
  collections = [],
  currentCollection,
  onSwitch,
  setZoomTrigger,
  isZoomedIn,
  hasActiveSelection,
  activeFilter,
  onFilterChange,
}) {
  const subFilters = [
    { id: "all", label: "All" },
    { id: "leather", label: "Cuir" },
    { id: "budget", label: "Under 5,000 DA" },
  ];

  return (
    <div
      className="control-bar-container"
      style={{
        position: "fixed",
        bottom: "20px",
        left: "0",
        right: "0",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        alignItems: "center",
        gap: "6px",
        zIndex: 100,
        pointerEvents: "none",
        padding: "0 12px",
      }}
    >
      {/* TIER 1 (TOP): Action / Zoom + Sub-filters (or Zoom Out / Buy Now when focused) */}
      <motion.div
        className="control-bar-island"
        layout
        transition={islandTransition}
        style={{
          ...glassSurfaceStyle,
          borderRadius: "32px",
          padding: "6px",
          display: "flex",
          alignItems: "center",
          pointerEvents: "auto",
          height: "52px",
          overflow: "hidden",
          maxWidth: "calc(100vw - 24px)",
        }}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {hasActiveSelection ? (
            <motion.button
              key="buy-now-mode"
              initial={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
              transition={{ ...islandTransition, opacity: { duration: 0.2 } }}
              onClick={() => {
                // Kept intact for next-phase custom action
              }}
              style={{
                background: "#000",
                color: "#fff",
                border: "none",
                borderRadius: "24px",
                padding: "0 24px",
                height: "40px",
                fontSize: "14px",
                fontWeight: "600",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                whiteSpace: "nowrap",
              }}
              whileTap={{ scale: 0.95 }}
            >
              Buy Now
            </motion.button>
          ) : isZoomedIn ? (
            <motion.div
              key="compact-mode"
              initial={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
              transition={{ ...islandTransition, opacity: { duration: 0.2 } }}
              style={{ display: "flex" }}
            >
              <ControlButton
                icon="remove"
                onClick={() => setZoomTrigger("OUT")}
                label="Zoom Out"
              />
            </motion.div>
          ) : (
            <motion.div
              key="expanded-mode"
              initial={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, scale: 0.9, filter: "blur(4px)" }}
              transition={{ ...islandTransition, opacity: { duration: 0.2 } }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
              }}
            >
              <ControlButton
                icon="add"
                onClick={() => setZoomTrigger(CONFIG.zoomIn)}
                label="Zoom In"
              />

              {/* Vertical Divider */}
              <div
                style={{
                  width: "1px",
                  height: "22px",
                  background: "rgba(0,0,0,0.08)",
                  margin: "0 2px",
                  boxShadow: "0 0 1px rgba(255, 255, 255, 0.3)",
                }}
              />

              {/* Sub-filter Chips */}
              <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                {subFilters.map((filter) => (
                  <FilterChip
                    key={filter.id}
                    isActive={activeFilter === filter.id}
                    onClick={() => onFilterChange(filter.id)}
                    layoutGroup="top-filters"
                  >
                    {filter.label}
                  </FilterChip>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* TIER 2 (BELOW): Separated Categories Pill */}
      <AnimatePresence>
        {!isZoomedIn && !hasActiveSelection && (
          <motion.nav
            aria-label="Shoe categories"
            className="categories-bar-island"
            initial={{ opacity: 0, y: 16, scale: 0.96, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 16, scale: 0.96, filter: "blur(4px)" }}
            transition={{ ...islandTransition, opacity: { duration: 0.2 } }}
            style={{
              ...glassSurfaceStyle,
              borderRadius: "28px",
              padding: "5px",
              display: "flex",
              alignItems: "center",
              gap: "2px",
              pointerEvents: "auto",
              maxWidth: "calc(100vw - 24px)",
              overflowX: "auto",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            {collections.map((name, index) => (
              <TabButton
                key={name}
                isActive={currentCollection === index}
                onClick={() => onSwitch(index)}
              >
                {name}
              </TabButton>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>

      <style>{`
        .categories-bar-island::-webkit-scrollbar {
          display: none;
        }
        @media (max-height: 760px) {
          .control-bar-container {
            bottom: 18px !important;
            gap: 6px !important;
          }
          .control-bar-island {
            height: 46px !important;
            padding: 4px !important;
          }
          .categories-bar-island {
            padding: 4px !important;
          }
        }
        @media (max-width: 600px) {
          .control-bar-container {
            bottom: 16px !important;
            gap: 6px !important;
          }
          .control-bar-island {
            height: 44px !important;
            padding: 4px !important;
          }
          .control-button {
            width: 34px !important;
            height: 34px !important;
          }
          .tab-button {
            padding: 6px 11px !important;
            font-size: 12px !important;
          }
          .filter-chip {
            padding: 5px 9px !important;
            font-size: 11px !important;
          }
        }
      `}</style>
    </div>
  );
}

// --- Sub-components ---

function ControlButton({ onClick, icon, label }) {
  return (
    <motion.button
      layout="position"
      onClick={onClick}
      className="control-button"
      whileHover={{
        scale: 1.05,
        backgroundColor: "rgba(0,0,0,0.05)",
      }}
      whileTap={{ scale: 0.9 }}
      transition={{ duration: 0.2 }}
      style={{
        width: "40px",
        height: "40px",
        borderRadius: "50%",
        border: "none",
        background: "transparent",
        color: "#111",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        outline: "none",
        flexShrink: 0,
      }}
      aria-label={label}
    >
      {icon === "add" ? (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      ) : (
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      )}
    </motion.button>
  );
}

function TabButton({ children, isActive, onClick }) {
  return (
    <motion.button
      layout
      onClick={onClick}
      className="tab-button"
      style={{
        position: "relative",
        border: "none",
        background: "transparent",
        color: isActive ? "#000" : "#666",
        padding: "7px 14px",
        borderRadius: "20px",
        fontSize: "13px",
        fontWeight: isActive ? "600" : "500",
        cursor: "pointer",
        whiteSpace: "nowrap",
        zIndex: 1,
        transition: "color 0.2s ease",
        flexShrink: 0,
      }}
    >
      {children}
      {isActive && (
        <motion.div
          layoutId="activeTabIndicator"
          transition={islandTransition}
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(255, 255, 255, 0.72)",
            backdropFilter: "blur(20px)",
            WebkitBackdropFilter: "blur(20px)",
            borderRadius: "20px",
            border: "1px solid rgba(255, 255, 255, 0.55)",
            boxShadow:
              "0 2px 8px rgba(0,0,0,0.06), inset 0 1px 0 rgba(255, 255, 255, 0.7)",
            zIndex: -1,
          }}
        />
      )}
    </motion.button>
  );
}

function FilterChip({ children, isActive, onClick, layoutGroup = "default" }) {
  return (
    <motion.button
      layout
      onClick={onClick}
      className="filter-chip"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.95 }}
      transition={islandTransition}
      style={{
        position: "relative",
        border: "none",
        background: "transparent",
        color: isActive ? "#fff" : "#555",
        padding: "6px 12px",
        borderRadius: "14px",
        fontSize: "12px",
        fontWeight: "500",
        cursor: "pointer",
        whiteSpace: "nowrap",
        zIndex: 1,
        flexShrink: 0,
      }}
    >
      {isActive && (
        <motion.div
          layoutId={`activeFilterIndicator-${layoutGroup}`}
          transition={islandTransition}
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(0, 0, 0, 0.85)",
            borderRadius: "14px",
            zIndex: -1,
          }}
        />
      )}
      {!isActive && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(0, 0, 0, 0.05)",
            borderRadius: "14px",
            zIndex: -1,
          }}
        />
      )}
      {children}
    </motion.button>
  );
}
