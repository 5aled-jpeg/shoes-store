import React, { createContext, useContext, useRef, useState, useCallback } from "react";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const cartButtonRef = useRef(null);

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce(
    (sum, item) => sum + (item.price_num || 0) * item.quantity,
    0
  );

  const addItem = useCallback((shoe, size = "41") => {
    const key = `${shoe.id || shoe.handle}-${size}`;
    setItems((prev) => {
      const idx = prev.findIndex((x) => x.key === key);
      if (idx === -1) {
        return [
          ...prev,
          {
            key,
            id: shoe.id || shoe.handle,
            title: shoe.title,
            price: shoe.price,
            price_num: shoe.price_num || 0,
            image_url: shoe.image_url,
            product_url: shoe.product_url,
            size,
            quantity: 1,
          },
        ];
      }
      return prev.map((x, i) =>
        i === idx ? { ...x, quantity: x.quantity + 1 } : x
      );
    });
  }, []);

  const updateQuantity = useCallback((key, delta) => {
    setItems((prev) =>
      prev
        .map((x) => (x.key === key ? { ...x, quantity: x.quantity + delta } : x))
        .filter((x) => x.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((x) => x.key !== key));
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        totalAmount,
        isOpen,
        openCart,
        closeCart,
        addItem,
        updateQuantity,
        removeItem,
        cartButtonRef,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
