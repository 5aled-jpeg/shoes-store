import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useCart } from "@/context/CartContext";

export function CartDrawer() {
  const {
    items,
    totalAmount,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
  } = useCart();

  const cartRef = useRef(null);
  const bgRef = useRef(null);
  const innerBgRef = useRef(null);
  const closeRef = useRef(null);
  const listRef = useRef(null);
  const totalRef = useRef(null);
  const isAnimatingRef = useRef(false);
  const [checkedOut, setCheckedOut] = useState(false);

  // Initial off-screen placement
  useEffect(() => {
    if (!cartRef.current || !bgRef.current || !innerBgRef.current) return;
    gsap.set(cartRef.current, { xPercent: 100 });
    gsap.set([bgRef.current, innerBgRef.current], { xPercent: 110 });
    if (closeRef.current) gsap.set(closeRef.current, { x: 30, autoAlpha: 0 });
    if (totalRef.current) {
      gsap.set([...totalRef.current.children], { scale: 0.9, autoAlpha: 0 });
    }
  }, []);

  // Enter animation when isOpen becomes true
  useEffect(() => {
    if (!isOpen) return;
    isAnimatingRef.current = true;

    const itemNodes = listRef.current
      ? [...listRef.current.querySelectorAll(".cart-item-anim")]
      : [];
    const totalNodes = totalRef.current ? [...totalRef.current.children] : [];

    gsap.set(cartRef.current, { xPercent: 0 });
    gsap.set([bgRef.current, innerBgRef.current], { xPercent: 110 });
    if (closeRef.current) gsap.set(closeRef.current, { x: 30, autoAlpha: 0 });
    if (itemNodes.length) gsap.set(itemNodes, { x: 30, autoAlpha: 0 });
    if (totalNodes.length) gsap.set(totalNodes, { scale: 0.9, autoAlpha: 0 });

    const tl = gsap.timeline({
      onComplete: () => {
        isAnimatingRef.current = false;
      },
    });
    tl.addLabel("start");

    tl.to(
      [bgRef.current, innerBgRef.current],
      {
        xPercent: 0,
        stagger: 0.1,
        duration: 1.8,
        ease: "expo.inOut",
      },
      "start"
    );

    if (closeRef.current) {
      tl.to(
        closeRef.current,
        {
          x: 0,
          autoAlpha: 1,
          duration: 0.85,
          ease: "power2.out",
        },
        "start+=1.0"
      );
    }

    if (itemNodes.length) {
      tl.to(
        itemNodes,
        {
          x: 0,
          autoAlpha: 1,
          stagger: 0.1,
          duration: 0.9,
          ease: "power2.out",
        },
        "start+=1.1"
      );
    }

    if (totalNodes.length) {
      tl.to(
        totalNodes,
        {
          scale: 1,
          autoAlpha: 1,
          stagger: 0.1,
          duration: 0.9,
          ease: "power2.out",
        },
        "start+=1.3"
      );
    }

    return () => tl.kill();
  }, [isOpen]);

  const handleClose = () => {
    if (isAnimatingRef.current || !isOpen) return;
    isAnimatingRef.current = true;

    const itemNodes = listRef.current
      ? [...listRef.current.querySelectorAll(".cart-item-anim")]
      : [];
    const totalNodes = totalRef.current ? [...totalRef.current.children] : [];

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set(cartRef.current, { xPercent: 100 });
        isAnimatingRef.current = false;
        setCheckedOut(false);
        closeCart();
      },
    });
    tl.addLabel("start");

    tl.to(
      [bgRef.current, innerBgRef.current],
      {
        xPercent: 110,
        stagger: 0.1,
        duration: 1.3,
        ease: "expo.inOut",
      },
      "start"
    );

    if (itemNodes.length) {
      tl.to(
        itemNodes,
        {
          x: 30,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 0.7,
          ease: "power2.out",
        },
        "start"
      );
    }

    if (closeRef.current) {
      tl.to(
        closeRef.current,
        {
          x: 30,
          autoAlpha: 0,
          duration: 0.7,
          ease: "power2.out",
        },
        "start"
      );
    }

    if (totalNodes.length) {
      tl.to(
        totalNodes,
        {
          scale: 0.9,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 0.7,
          ease: "power2.out",
        },
        "start"
      );
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  return (
    <aside
      ref={cartRef}
      aria-label="Shopping cart"
      aria-hidden={!isOpen}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1001,
        pointerEvents: isOpen ? "auto" : "none",
        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
        color: "#111",
      }}
    >
      {/* Translucent backdrop */}
      <div
        ref={bgRef}
        onClick={handleClose}
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(255, 255, 255, 0.8)",
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
        }}
      />

      {/* Sliding Drawer Container */}
      <div
        className="stars-cart-inner"
        style={{
          position: "absolute",
          top: "20px",
          right: "20px",
          width: "min(600px, calc(100vw - 40px))",
          height: "calc(100vh - 40px)",
          padding: "96px 28px 28px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div
          ref={innerBgRef}
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#EFEFEF",
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.08)",
            zIndex: 0,
          }}
        />

        <button
          ref={closeRef}
          type="button"
          onClick={handleClose}
          style={{
            position: "absolute",
            top: "22px",
            right: "28px",
            zIndex: 2,
            background: "transparent",
            border: "none",
            padding: 0,
            fontSize: "15px",
            color: "#111",
            textDecoration: "underline",
            textUnderlineOffset: "3px",
            cursor: "pointer",
          }}
        >
          Close
        </button>

        {/* Cart Items List */}
        <div
          ref={listRef}
          className="stars-cart-items"
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            gap: "42px",
            height: "62vh",
            overflowY: "auto",
            overflowX: "hidden",
            paddingBottom: "32px",
          }}
        >
          {items.length === 0 ? (
            <div
              className="cart-item-anim"
              style={{
                fontSize: "14px",
                color: "#666",
                paddingTop: "12px",
              }}
            >
              Your cart is empty. Select a pair to add it.
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.key}
                className="cart-item-anim stars-cart-grid"
                style={{
                  position: "relative",
                  display: "grid",
                  gridTemplateColumns: "100px auto",
                  gap: "44px",
                  alignItems: "flex-end",
                }}
              >
                <div
                  style={{
                    width: "100px",
                    height: "74px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "contain",
                    }}
                  />
                </div>

                <div
                  style={{
                    width: "100%",
                    fontSize: "14px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "16px",
                    paddingRight: "64px",
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontWeight: 500,
                        display: "block",
                        lineHeight: 1.3,
                      }}
                    >
                      {item.title}
                    </span>
                    <span
                      style={{
                        fontSize: "12px",
                        color: "#777",
                        display: "block",
                        marginTop: "3px",
                      }}
                    >
                      Size EU {item.size}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.key)}
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      background: "transparent",
                      border: "none",
                      padding: 0,
                      fontSize: "13px",
                      fontWeight: 500,
                      color: "rgba(0, 0, 0, 0.3)",
                      textDecoration: "underline",
                      cursor: "pointer",
                    }}
                  >
                    Remove
                  </button>

                  <div
                    style={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span style={{ color: "#666" }}>Quantity:</span>

                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "18px",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, -1)}
                        aria-label="Decrease quantity"
                        style={{
                          background: "transparent",
                          border: "none",
                          fontSize: "15px",
                          cursor: "pointer",
                          color: "#111",
                          padding: "2px 6px",
                        }}
                      >
                        -
                      </button>
                      <span style={{ minWidth: "14px", textAlign: "center" }}>
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, 1)}
                        aria-label="Increase quantity"
                        style={{
                          background: "transparent",
                          border: "none",
                          fontSize: "15px",
                          cursor: "pointer",
                          color: "#111",
                          padding: "2px 6px",
                        }}
                      >
                        +
                      </button>
                    </div>

                    <span style={{ fontWeight: 500, whiteSpace: "nowrap" }}>
                      {(item.price_num * item.quantity).toLocaleString("en-US")}{" "}
                      DA
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Cart Total Block */}
        <div
          className="stars-cart-grid"
          style={{
            position: "relative",
            zIndex: 1,
            display: "grid",
            gridTemplateColumns: "100px auto",
            gap: "44px",
            width: "100%",
            paddingTop: "16px",
            borderTop: "1px solid rgba(0, 0, 0, 0.08)",
          }}
        >
          <div
            ref={totalRef}
            style={{
              gridColumn: "2 / 2",
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "24px",
              alignItems: "end",
            }}
          >
            <div style={{ fontWeight: 500 }}>Total:</div>
            <div style={{ textAlign: "right", fontWeight: 500 }}>
              {totalAmount.toLocaleString("en-US")} DA
            </div>
            <div style={{ fontSize: "12px", color: "#555", lineHeight: 1.4 }}>
              Delivery fee and tax
              <br />
              calculated at checkout
            </div>
            <button
              type="button"
              disabled={items.length === 0}
              onClick={() => setCheckedOut(true)}
              style={{
                justifySelf: "end",
                border: "none",
                backgroundColor: checkedOut ? "#111" : "#D9D9D9",
                color: checkedOut ? "#fff" : "#111",
                fontSize: "14px",
                lineHeight: 1,
                padding: "10px 16px",
                cursor: items.length === 0 ? "not-allowed" : "pointer",
                opacity: items.length === 0 ? 0.45 : 1,
                transition: "background-color 0.35s cubic-bezier(0.33, 1, 0.68, 1), color 0.35s ease",
              }}
            >
              {checkedOut ? "Order Ready ✓" : "Checkout"}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .stars-cart-items::-webkit-scrollbar {
          width: 4px;
        }
        .stars-cart-items::-webkit-scrollbar-thumb {
          background: rgba(0,0,0,0.15);
          border-radius: 999px;
        }
        @media (max-width: 767px) {
          .stars-cart-inner {
            padding: 84px 20px 20px !important;
          }
          .stars-cart-grid {
            grid-template-columns: 64px auto !important;
            gap: 20px !important;
          }
        }
      `}</style>
    </aside>
  );
}
