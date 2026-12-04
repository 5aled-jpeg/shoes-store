import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { useCart } from "@/context/CartContext";

export function CartButton() {
  const { totalCount, openCart, cartButtonRef, isOpen } = useCart();
  const labelWrapRef = useRef(null);
  const numberRef = useRef(null);
  const bgRef = useRef(null);
  const hasShownBadgeRef = useRef(false);

  // Initial setup: badge hidden at scale 0 until first item added
  useEffect(() => {
    if (numberRef.current && bgRef.current) {
      gsap.set([numberRef.current, bgRef.current], { scale: 0 });
    }
  }, []);

  // Elastic Codrops CartButton entrance when count transitions 0 -> >0 (and reverse on 0)
  useEffect(() => {
    if (!labelWrapRef.current || !numberRef.current || !bgRef.current) return;

    if (totalCount > 0 && !hasShownBadgeRef.current) {
      hasShownBadgeRef.current = true;
      const tl = gsap.timeline();
      tl.addLabel("start");
      tl.to(
        labelWrapRef.current,
        { x: -34, duration: 0.4, ease: "power2.out" },
        "start"
      );
      tl.to(
        [numberRef.current, bgRef.current],
        {
          scale: 1,
          stagger: 0.1,
          duration: 0.8,
          ease: "elastic.out(1.3, 0.9)",
        },
        "start"
      );
    } else if (totalCount > 0 && hasShownBadgeRef.current) {
      // Subtle pop when incrementing an already-visible badge
      gsap.fromTo(
        [bgRef.current, numberRef.current],
        { scale: 1.2 },
        { scale: 1, duration: 0.45, ease: "elastic.out(1.2, 0.7)" }
      );
    } else if (totalCount === 0 && hasShownBadgeRef.current) {
      hasShownBadgeRef.current = false;
      const tl = gsap.timeline();
      tl.to([numberRef.current, bgRef.current], {
        scale: 0,
        duration: 0.3,
        ease: "power2.in",
      });
      tl.to(
        labelWrapRef.current,
        { x: 0, duration: 0.35, ease: "power2.out" },
        "<0.05"
      );
    }
  }, [totalCount]);

  return (
    <button
      ref={cartButtonRef}
      type="button"
      onClick={openCart}
      aria-label={`Open shopping cart (${totalCount} items)`}
      style={{
        position: "fixed",
        top: "20px",
        right: "32px",
        zIndex: 220,
        background: "transparent",
        border: "none",
        padding: "4px 0",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
        fontSize: "13px",
        fontWeight: 500,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        color: "#111",
        opacity: isOpen ? 0 : 1,
        pointerEvents: isOpen ? "none" : "auto",
        transition: "opacity 0.25s ease",
      }}
      className="stars-cart-button"
    >
      <div
        ref={labelWrapRef}
        style={{
          position: "relative",
          display: "inline-flex",
          flexDirection: "column",
        }}
      >
        <span>Cart</span>
        <span
          style={{
            position: "absolute",
            bottom: "-2px",
            left: 0,
            width: "100%",
            height: "1px",
            backgroundColor: "#111",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          right: 0,
          top: "50%",
          transform: "translateY(-50%)",
          display: "grid",
          gridTemplateAreas: "'element'",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <span
          ref={bgRef}
          style={{
            gridArea: "element",
            width: "25px",
            height: "25px",
            borderRadius: "50%",
            backgroundColor: "#D9D9D9",
            display: "block",
          }}
        />
        <span
          ref={numberRef}
          style={{
            gridArea: "element",
            fontSize: "11px",
            fontWeight: 600,
            textAlign: "center",
            color: "#111",
            letterSpacing: 0,
            lineHeight: 1,
          }}
        >
          {totalCount}
        </span>
      </div>

      <style>{`
        @media (max-width: 600px) {
          .stars-cart-button {
            top: 18px !important;
            right: 20px !important;
          }
        }
      `}</style>
    </button>
  );
}
