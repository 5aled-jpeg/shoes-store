import React, {
  useMemo,
  useState,
  useEffect,
  useRef,
  Suspense,
} from "react";
import { Canvas } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { Leva } from "leva";
import shoes from "../../../backend/shoes.json";
import MiniMap from "../MiniMap";
import { DEFAULT_CONFIG, CONFIG } from "./gridConfig";
import {
  rigState,
  calculateGridDimensions,
  EMPTY_COLORS,
  matchesFilter,
} from "./gridState";
import { useGridConfig } from "./useGridConfig";
import { Rig } from "./Rig";
import { GridCanvas } from "./GridCanvas";
import { UnifiedControlBar } from "../GridUI";
import Header from "../Header";
import { TopologyBackground } from "../TopologyBackground";
import { ProductDetailsOverlay } from "../ProductDetailsOverlay";
import "../HoloCardMaterial";

// Preload all local shoe textures cleanly
shoes.forEach((shoe) => {
  useTexture.preload(shoe.image_url);
});

const CATEGORY_DEFS = [
  { slug: "sneakers", label: "Sneakers" },
  { slug: "fall-winter-2027", label: "Fall-Winter '27" },
  { slug: "hiver-2026", label: "Hiver 2026" },
  { slug: "la-collection-premium-v4", label: "Premium V4" },
  { slug: "classic", label: "Classic" },
];

export default function ShoeGrid() {
  const canvasStageRef = useRef(null);
  const [selection, setSelection] = useState(null);
  const [initialZoom] = useState(DEFAULT_CONFIG.zoomOut);
  const [currentZoom, setCurrentZoom] = useState(rigState.zoom);
  const controls = useGridConfig();

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentZoom(rigState.zoom);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const [hasActiveSelection, setHasActiveSelection] = useState(false);
  useEffect(() => {
    const interval = setInterval(() => {
      setHasActiveSelection(rigState.activeId !== null);
    }, 16);
    return () => clearInterval(interval);
  }, []);

  const isZoomedIn = currentZoom <= CONFIG.zoomIn + 0.5;

  useEffect(() => {
    const updateResponsiveZoom = () => {
      const width = window.innerWidth;
      let newZoomOut;
      if (width < 480) {
        newZoomOut = 48;
      } else if (width < 768) {
        newZoomOut = 38;
      } else {
        newZoomOut = DEFAULT_CONFIG.zoomOut;
      }
      CONFIG.zoomOut = newZoomOut;
      if (rigState.zoom > CONFIG.zoomIn + 2) {
        rigState.zoom = newZoomOut;
        setCurrentZoom(newZoomOut);
      }
    };
    updateResponsiveZoom();
    window.addEventListener("resize", updateResponsiveZoom);
    return () => window.removeEventListener("resize", updateResponsiveZoom);
  }, []);

  const [activeFilter, setActiveFilter] = useState("all"); // 'all' | 'leather' | 'budget'
  const [colorFilter, setColorFilter] = useState(EMPTY_COLORS);

  const collectionsData = useMemo(() => {
    return CATEGORY_DEFS.map((cat) =>
      shoes.filter((s) => Array.isArray(s.collections) && s.collections.includes(cat.slug))
    );
  }, []);

  const collectionLabels = useMemo(
    () => CATEGORY_DEFS.map((c) => c.label),
    []
  );

  const [gridLayers, setGridLayers] = useState(() => [
    {
      id: "init",
      items: shoes.filter(
        (s) => Array.isArray(s.collections) && s.collections.includes(CATEGORY_DEFS[0].slug)
      ),
      mode: "enter",
      startTime: 0,
    },
  ]);

  const [activeCollectionIdx, setActiveCollectionIdx] = useState(0);

  const handleCollectionSwitch = (index) => {
    if (index === activeCollectionIdx) return;
    const now = Date.now();
    setGridLayers((prev) => {
      const exitingLayers = prev.map((layer) =>
        layer.mode === "enter"
          ? { ...layer, mode: "exit", startTime: now }
          : layer
      );
      const newLayer = {
        id: `grid-${index}-${now}`,
        items: collectionsData[index],
        mode: "enter",
        startTime: now,
      };
      return [...exitingLayers, newLayer];
    });
    setActiveCollectionIdx(index);
    setActiveFilter("all");
    setColorFilter(EMPTY_COLORS);
    rigState.target.set(0, 2, 0);
    rigState.activeId = null;
    setTimeout(() => {
      setGridLayers((prev) => prev.filter((layer) => layer.mode === "enter"));
    }, CONFIG.cleanupTimeout);
  };

  const handleFilterChange = (filter) => {
    if (filter === activeFilter) return;
    setActiveFilter(filter);
    rigState.activeId = null;
  };

  const handleZoomTrigger = (target) => {
    if (target === "OUT") {
      rigState.zoom = CONFIG.zoomOut;
      setCurrentZoom(CONFIG.zoomOut);
      rigState.target.set(0, 2, 0);
    } else if (typeof target === "number") {
      rigState.zoom = target;
      setCurrentZoom(target);
    }
  };

  const activeLayer = gridLayers[gridLayers.length - 1];

  const filteredItemCount = useMemo(() => {
    return activeLayer.items.filter((item) =>
      matchesFilter(item, activeFilter, colorFilter)
    ).length;
  }, [activeLayer.items, activeFilter, colorFilter]);

  const activeDims = calculateGridDimensions(filteredItemCount);

  const isDetailsOpen = selection !== null;

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        backgroundColor: "#f0f0f0",
        position: "relative",
        overflow: "hidden",
        touchAction: "none",
      }}
    >
      <Leva collapsed={true} hidden={true} />
      <div
        style={{
          opacity: isDetailsOpen ? 0 : 1,
          pointerEvents: isDetailsOpen ? "none" : "auto",
          transition: "opacity 0.35s ease",
        }}
      >
        <Header />
      </div>
      <div
        ref={canvasStageRef}
        style={{
          width: "100%",
          height: "100%",
          pointerEvents: isDetailsOpen ? "none" : "auto",
          willChange: "transform",
        }}
      >
        <Canvas
          camera={{ position: [0, 0, initialZoom], fov: 45 }}
          dpr={[1, 2]}
          gl={{
            antialias: true,
            toneMapping: THREE.NoToneMapping,
          }}
        >
          <Rig gridW={activeDims.width} gridH={activeDims.height} />
          <TopologyBackground
            isZoomedIn={isZoomedIn}
            color={CONFIG.bgColor}
            opacity={CONFIG.bgOpacity}
            speed={CONFIG.bgSpeed}
            scale={CONFIG.bgScale}
            lineThickness={CONFIG.bgLineThickness}
          />
          <fog
            attach="fog"
            args={[
              "#f0f0f0",
              controls?.fogNear ?? DEFAULT_CONFIG.fogNear,
              controls?.fogFar ?? DEFAULT_CONFIG.fogFar,
            ]}
          />
          <Suspense fallback={null}>
            {gridLayers.map((layer) => (
              <GridCanvas
                key={layer.id}
                items={layer.items}
                gridVisible={layer.mode === "enter"}
                transitionStartTime={layer.startTime}
                interactive={layer.mode === "enter" && !isDetailsOpen}
                filter={activeFilter}
                colorFilter={colorFilter}
                onSelectShoe={(sel) => {
                  rigState.activeId = null;
                  setSelection(sel);
                }}
                hiddenTileIndex={selection?.index ?? null}
              />
            ))}
          </Suspense>
        </Canvas>
      </div>
      <div
        style={{
          opacity: isDetailsOpen ? 0 : 1,
          pointerEvents: isDetailsOpen ? "none" : "auto",
          transition: "opacity 0.35s ease",
        }}
      >
        <MiniMap
          gridDims={activeDims}
          rigState={rigState}
          config={CONFIG}
          totalItems={filteredItemCount}
          isZoomedIn={isZoomedIn}
        />
        <UnifiedControlBar
          collections={collectionLabels}
          currentCollection={activeCollectionIdx}
          onSwitch={handleCollectionSwitch}
          setZoomTrigger={handleZoomTrigger}
          isZoomedIn={isZoomedIn}
          hasActiveSelection={hasActiveSelection}
          activeFilter={activeFilter}
          onFilterChange={handleFilterChange}
        />
      </div>
      {selection && (
        <ProductDetailsOverlay
          key={`${selection.shoe.id}-${selection.index}`}
          selection={selection}
          canvasStageRef={canvasStageRef}
          onCloseComplete={() => setSelection(null)}
        />
      )}
    </div>
  );
}
