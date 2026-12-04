import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { useCart } from "@/context/CartContext";

gsap.registerPlugin(SplitText);

export function ProductDetailsOverlay({
  selection,
  canvasStageRef,
  onCloseComplete,
}) {
  const detailsRef = useRef(null);
  const thumbRef = useRef(null);
  const flyingRef = useRef(null);
  const titleRef = useRef(null);
  const priceRef = useRef(null);
  const descRef = useRef(null);
  const actionsRef = useRef(null);
  const crossRef = useRef(null);
  const galleryWrapRef = useRef(null);
  const splitInstancesRef = useRef([]);
  const isClosingRef = useRef(false);
  const isAddingRef = useRef(false);

  const { addItem, cartButtonRef } = useCart();

  const [landed, setLanded] = useState(false);
  const [selectedSize, setSelectedSize] = useState(
    () => selection?.shoe?.sizes?.[0] || "41"
  );
  const [addedToCart, setAddedToCart] = useState(false);

  const shoe = selection?.shoe;
  const sourceRect = selection?.sourceRect;

  useLayoutEffect(() => {
    if (!selection || !shoe || !sourceRect) return;
    isClosingRef.current = false;

    const isMobile = window.innerWidth <= 640;
    const panelWidth = isMobile
      ? window.innerWidth * 0.9
      : window.innerWidth * 0.5;

    const detailsEl = detailsRef.current;
    const canvasEl = canvasStageRef?.current;
    const thumbEl = thumbRef.current;
    const flyingEl = flyingRef.current;

    if (!detailsEl || !thumbEl || !flyingEl) return;

    // Reset panel & stage starting positions
    gsap.set(detailsEl, { x: panelWidth });
    if (canvasEl) gsap.set(canvasEl, { x: 0 });

    // Compute exact destination rect of .details__thumb once panel slides to x = 0
    const rawThumbRect = thumbEl.getBoundingClientRect();
    const targetRect = {
      left: rawThumbRect.left - panelWidth,
      top: rawThumbRect.top,
      width: rawThumbRect.width,
      height: rawThumbRect.height,
    };

    // Place flying shoe clone at exact 3D-projected sourceRect
    gsap.set(flyingEl, {
      position: "fixed",
      left: sourceRect.left,
      top: sourceRect.top,
      width: sourceRect.width,
      height: sourceRect.height,
      opacity: 1,
      zIndex: 9999,
      pointerEvents: "none",
    });

    // Split title & description cleanly with GSAP SplitText (masked lines)
    splitInstancesRef.current.forEach((s) => s.revert());
    splitInstancesRef.current = [];

    const titleSplit = titleRef.current
      ? new SplitText(titleRef.current, {
          type: "lines, chars",
          mask: "lines",
          charsClass: "detail-char",
        })
      : null;
    const descSplit = descRef.current
      ? new SplitText(descRef.current, {
          type: "lines",
          mask: "lines",
          linesClass: "detail-line",
        })
      : null;

    if (titleSplit) splitInstancesRef.current.push(titleSplit);
    if (descSplit) splitInstancesRef.current.push(descSplit);

    if (titleSplit?.chars?.length) {
      gsap.set(titleSplit.chars, { y: "100%" });
    }
    if (descSplit?.lines?.length) {
      gsap.set(descSplit.lines, { y: "100%" });
    }
    if (priceRef.current) {
      gsap.set(priceRef.current, { y: 24, opacity: 0 });
    }
    if (actionsRef.current) {
      gsap.set(actionsRef.current, { y: 20, opacity: 0 });
    }
    if (crossRef.current) {
      gsap.set(crossRef.current, { scale: 0 });
    }

    const tl = gsap.timeline();

    // 1. Slide canvas left and panel in simultaneously (1.2s, power3.inOut)
    if (canvasEl) {
      tl.to(
        canvasEl,
        {
          x: -panelWidth,
          duration: 1.2,
          ease: "power3.inOut",
        },
        0
      );
    }

    tl.to(
      detailsEl,
      {
        x: 0,
        duration: 1.2,
        ease: "power3.inOut",
      },
      0
    );

    // 2. Fly & zoom shoe smoothly from 3D grid rect into .details__thumb
    tl.to(
      flyingEl,
      {
        left: targetRect.left,
        top: targetRect.top,
        width: targetRect.width,
        height: targetRect.height,
        duration: 1.2,
        ease: "power3.inOut",
        onComplete: () => {
          if (!isClosingRef.current) setLanded(true);
        },
      },
      0
    );

    // 3. Reveal floating cross cursor
    if (crossRef.current && !isMobile) {
      tl.to(
        crossRef.current,
        {
          scale: 1,
          duration: 0.4,
          delay: 0.5,
          ease: "power2.out",
        },
        0
      );
    }

    // 4. Cinematic SplitText character & line reveal
    if (titleSplit?.chars?.length) {
      tl.to(
        titleSplit.chars,
        {
          y: 0,
          duration: 1.1,
          delay: 0.4,
          ease: "power3.inOut",
          stagger: 0.02,
        },
        0
      );
    }

    if (priceRef.current) {
      tl.to(
        priceRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          delay: 0.45,
          ease: "power3.inOut",
        },
        0
      );
    }

    if (descSplit?.lines?.length) {
      tl.to(
        descSplit.lines,
        {
          y: 0,
          duration: 1.1,
          delay: 0.45,
          ease: "power3.inOut",
          stagger: 0.05,
        },
        0
      );
    }

    if (actionsRef.current) {
      tl.to(
        actionsRef.current,
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          delay: 0.55,
          ease: "power3.inOut",
        },
        0
      );
    }

    return () => {
      tl.kill();
      splitInstancesRef.current.forEach((s) => s.revert());
      splitInstancesRef.current = [];
    };
  }, [selection, shoe, sourceRect, canvasStageRef]);

  const handleClose = () => {
    if (isClosingRef.current || !selection || !sourceRect) return;
    isClosingRef.current = true;
    setLanded(false);

    const isMobile = window.innerWidth <= 640;
    const panelWidth = isMobile
      ? window.innerWidth * 0.9
      : window.innerWidth * 0.5;

    const detailsEl = detailsRef.current;
    const canvasEl = canvasStageRef?.current;
    const thumbEl = thumbRef.current;
    const flyingEl = flyingRef.current;

    if (thumbEl && flyingEl) {
      const curThumbRect = thumbEl.getBoundingClientRect();
      gsap.set(flyingEl, {
        position: "fixed",
        left: curThumbRect.left,
        top: curThumbRect.top,
        width: curThumbRect.width,
        height: curThumbRect.height,
        opacity: 1,
        zIndex: 9999,
      });
    }

    const closeTl = gsap.timeline({
      onComplete: () => {
        splitInstancesRef.current.forEach((s) => s.revert());
        splitInstancesRef.current = [];
        onCloseComplete?.();
      },
    });

    if (crossRef.current) {
      closeTl.to(
        crossRef.current,
        {
          scale: 0,
          duration: 0.35,
          ease: "power2.out",
        },
        0
      );
    }

    // Reverse title chars & description lines down into masks
    if (titleRef.current) {
      const chars = titleRef.current.querySelectorAll(".detail-char");
      if (chars.length) {
        closeTl.to(
          chars,
          {
            y: "100%",
            duration: 0.55,
            ease: "power3.inOut",
            stagger: { amount: 0.025, from: "end" },
          },
          0
        );
      }
    }

    if (descRef.current) {
      const lines = descRef.current.querySelectorAll(".detail-line");
      if (lines.length) {
        closeTl.to(
          lines,
          {
            y: "100%",
            duration: 0.55,
            ease: "power3.inOut",
            stagger: 0.04,
          },
          0
        );
      }
    }

    if (priceRef.current) {
      closeTl.to(
        priceRef.current,
        { y: 16, opacity: 0, duration: 0.4, ease: "power2.inOut" },
        0
      );
    }
    if (actionsRef.current) {
      closeTl.to(
        actionsRef.current,
        { y: 16, opacity: 0, duration: 0.4, ease: "power2.inOut" },
        0
      );
    }

    // Reverse stage, panel, and flying shoe back to grid
    if (canvasEl) {
      closeTl.to(
        canvasEl,
        {
          x: 0,
          duration: 1.1,
          delay: 0.25,
          ease: "power3.inOut",
        },
        0
      );
    }

    if (detailsEl) {
      closeTl.to(
        detailsEl,
        {
          x: panelWidth,
          duration: 1.1,
          delay: 0.25,
          ease: "power3.inOut",
        },
        0
      );
    }

    if (flyingEl) {
      closeTl.to(
        flyingEl,
        {
          left: sourceRect.left,
          top: sourceRect.top,
          width: sourceRect.width,
          height: sourceRect.height,
          duration: 1.1,
          delay: 0.25,
          ease: "power3.inOut",
        },
        0
      );
    }
  };

  const handleAddToCart = () => {
    if (!shoe || isClosingRef.current || isAddingRef.current) return;
    isAddingRef.current = true;
    setAddedToCart(true);

    const thumbEl = thumbRef.current;
    const galleryEl = galleryWrapRef.current;
    const cartBtnEl = cartButtonRef?.current;

    if (!thumbEl || !galleryEl || !cartBtnEl) {
      addItem(shoe, selectedSize);
      isAddingRef.current = false;
      return;
    }

    const galleryItems = [...galleryEl.querySelectorAll(".flying-gallery-item")];
    const thumbRect = thumbEl.getBoundingClientRect();
    const cartRect = cartBtnEl.getBoundingClientRect();

    const targetX =
      cartRect.left + cartRect.width / 2 - (thumbRect.left + thumbRect.width / 2);
    const targetY =
      cartRect.top + cartRect.height / 2 - (thumbRect.top + thumbRect.height / 2);

    gsap.set(galleryEl, { autoAlpha: 1 });
    gsap.set(galleryItems, {
      x: 0,
      y: 0,
      scale: 1,
      autoAlpha: 1,
      transformOrigin: "center center",
    });

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(galleryItems, { scale: 1, autoAlpha: 1, x: 0, y: 0 });
        gsap.set(galleryEl, { autoAlpha: 0 });
        isAddingRef.current = false;
      },
    });
    tl.addLabel("start");

    tl.to(
      thumbEl,
      {
        scale: 1.05,
        duration: 0.45,
        ease: "power2.out",
      },
      "start"
    );

    tl.to(
      thumbEl,
      {
        scale: 1,
        duration: 0.65,
        ease: "power2.out",
      },
      "start+=0.45"
    );

    tl.to(
      galleryItems,
      {
        keyframes: {
          "40%": {
            y: -thumbRect.height * 0.65,
            scale: 0.55,
            autoAlpha: 1,
          },
          "100%": {
            x: targetX,
            y: targetY,
            scale: 0,
            autoAlpha: 0,
          },
        },
        stagger: {
          from: "end",
          each: 0.045,
        },
        duration: 1.5,
        ease: "power2.inOut",
      },
      "start"
    );

    tl.add(() => {
      addItem(shoe, selectedSize);
    }, "start+=0.55");

    setTimeout(() => {
      setAddedToCart(false);
    }, 1800);
  };

  // Escape key & mousemove cursor tracking for .cross
  useEffect(() => {
    if (!selection) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
    };
    const onMouseMove = (e) => {
      if (!crossRef.current || isClosingRef.current) return;
      gsap.to(crossRef.current, {
        x: e.clientX - crossRef.current.offsetWidth / 2,
        y: e.clientY - crossRef.current.offsetHeight / 2,
        duration: 0.35,
        ease: "power2.out",
      });
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("mousemove", onMouseMove);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("mousemove", onMouseMove);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selection]);

  if (!selection || !shoe) return null;

  return (
    <>
      {/* Left interactive backdrop to close on click (with custom .cross cursor) */}
      <div
        onClick={handleClose}
        className="details-backdrop"
        aria-label="Close product details"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          right: "50vw",
          zIndex: 140,
          cursor: "none",
          background: "transparent",
        }}
      />

      {/* Floating Cross Cursor (draggable-grid style) */}
      <div
        ref={crossRef}
        className="details-cross"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "40px",
          height: "40px",
          zIndex: 145,
          pointerEvents: "none",
          transform: "scale(0)",
        }}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M18 6L6 18"
            stroke="#222"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M6 6L18 18"
            stroke="#222"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Flying Shoe Clone (bridges 3D grid -> .details__thumb smoothly) */}
      <div
        ref={flyingRef}
        style={{
          opacity: landed ? 0 : 1,
          pointerEvents: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <img
          src={shoe.image_url}
          alt={shoe.title}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />
      </div>

      {/* Right Cinematic Details Panel */}
      <aside
        ref={detailsRef}
        className="details-panel"
        aria-label={shoe.title}
        style={{
          position: "fixed",
          top: 0,
          right: 0,
          width: "50vw",
          height: "100vh",
          padding: "3.5vw 4vw",
          backgroundColor: "#f1f1f1",
          zIndex: 150,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          overflowY: "auto",
          color: "#111",
          fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
        }}
      >
        {/* Top bar: close button for touch / accessibility (with room for fixed CartButton) */}
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              gap: "16px",
              marginBottom: "3.5vw",
              paddingRight: "96px",
            }}
          >
            <h2
              ref={titleRef}
              className="details-title-text"
              style={{
                fontSize: "clamp(1.75rem, 2.85vw, 3.1rem)",
                fontWeight: 400,
                lineHeight: 1.08,
                letterSpacing: "-0.025em",
                margin: 0,
                color: "#111",
              }}
            >
              {shoe.title}
            </h2>

            <button
              onClick={handleClose}
              aria-label="Close details"
              className="details-close-btn"
              style={{
                background: "transparent",
                border: "1px solid rgba(0,0,0,0.14)",
                borderRadius: "50%",
                width: "36px",
                height: "36px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                flexShrink: 0,
                color: "#222",
                transition: "background 0.2s ease, border-color 0.2s ease",
              }}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Body: Hero Shoe Thumb + Price / SplitText Description / Action */}
          <div
            className="details-body"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              gap: "2.5vw",
            }}
          >
            <div
              ref={thumbRef}
              className="details-thumb"
              style={{
                position: "relative",
                width: "23vw",
                minWidth: "240px",
                aspectRatio: "500 / 340",
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {landed && (
                <>
                  {/* Grounded soft studio floor shadow */}
                  <div
                    style={{
                      position: "absolute",
                      bottom: "6%",
                      left: "12%",
                      right: "12%",
                      height: "14px",
                      background:
                        "radial-gradient(ellipse at center, rgba(0,0,0,0.16) 0%, rgba(0,0,0,0) 72%)",
                      filter: "blur(6px)",
                      pointerEvents: "none",
                    }}
                  />
                  <img
                    src={shoe.image_url}
                    alt={shoe.title}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                      position: "relative",
                      zIndex: 2,
                    }}
                  />
                  {/* Codrops Add-to-Cart staggered flying stack */}
                  <div
                    ref={galleryWrapRef}
                    style={{
                      position: "absolute",
                      inset: 0,
                      opacity: 0,
                      visibility: "hidden",
                      pointerEvents: "none",
                      zIndex: 20,
                    }}
                  >
                    {[0, 1, 2, 3, 4].map((idx) => (
                      <img
                        key={idx}
                        className="flying-gallery-item"
                        src={shoe.image_url}
                        alt=""
                        style={{
                          position: "absolute",
                          inset: 0,
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                          pointerEvents: "none",
                        }}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            <div
              className="details-texts"
              style={{
                flex: "1 1 200px",
                maxWidth: "18rem",
                lineHeight: 1.55,
              }}
            >
              {shoe.price && (
                <div
                  ref={priceRef}
                  style={{
                    fontSize: "1.45rem",
                    fontWeight: 400,
                    letterSpacing: "-0.01em",
                    marginBottom: "1rem",
                    color: "#111",
                  }}
                >
                  {shoe.price}
                </div>
              )}

              <p
                ref={descRef}
                style={{
                  fontSize: "0.875rem",
                  lineHeight: 1.55,
                  color: "#333",
                  margin: 0,
                }}
              >
                {shoe.description}
              </p>

              <div ref={actionsRef} style={{ marginTop: "1.35rem" }}>
                {shoe.sizes?.length > 0 && (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "6px",
                      marginBottom: "1rem",
                    }}
                  >
                    {shoe.sizes.map((sz) => {
                      const active = selectedSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSelectedSize(sz)}
                          style={{
                            border: active
                              ? "1px solid #111"
                              : "1px solid rgba(0,0,0,0.16)",
                            background: active ? "#111" : "transparent",
                            color: active ? "#fff" : "#333",
                            borderRadius: "999px",
                            padding: "3px 10px",
                            fontSize: "0.75rem",
                            fontWeight: 500,
                            cursor: "pointer",
                            transition: "all 0.2s ease",
                          }}
                        >
                          {sz}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    style={{
                      appearance: "none",
                      border: "1px solid #111",
                      borderRadius: "999px",
                      backgroundColor: addedToCart ? "#111" : "transparent",
                      color: addedToCart ? "#fff" : "#111",
                      padding: "6px 18px",
                      fontSize: "0.85rem",
                      fontWeight: 500,
                      cursor: "pointer",
                      transition: "all 0.25s ease",
                    }}
                  >
                    {addedToCart ? `Added · EU ${selectedSize}` : "Add to cart"}
                  </button>

                  {shoe.product_url && (
                    <a
                      href={shoe.product_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        fontSize: "0.78rem",
                        color: "#666",
                        textDecoration: "underline",
                        textUnderlineOffset: "3px",
                      }}
                    >
                      View pair ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle editorial footer hint */}
        <div
          style={{
            marginTop: "2rem",
            paddingTop: "1rem",
            borderTop: "1px solid rgba(0,0,0,0.08)",
            display: "flex",
            justifyContent: "space-between",
            fontSize: "0.72rem",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "#888",
          }}
        >
          <span>STARS ARCHIVE</span>
          <span>ESC OR CLICK LEFT TO RETURN</span>
        </div>
      </aside>

      <style>{`
        .details-close-btn:hover {
          background: rgba(0,0,0,0.06) !important;
          border-color: rgba(0,0,0,0.3) !important;
        }
        @media (max-width: 640px) {
          .details-panel {
            width: 90vw !important;
            padding: 7vw 6vw !important;
          }
          .details-backdrop {
            right: 90vw !important;
            cursor: pointer !important;
          }
          .details-cross {
            display: none !important;
          }
          .details-thumb {
            width: 100% !important;
            min-width: 0 !important;
          }
          .details-texts {
            max-width: 100% !important;
          }
        }
      `}</style>
    </>
  );
}
