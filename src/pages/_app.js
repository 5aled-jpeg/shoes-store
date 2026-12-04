import "@/styles/globals.css";
import { Inter } from "next/font/google";
import { CartProvider } from "@/context/CartContext";
import { CartButton } from "@/components/CartButton";
import { CartDrawer } from "@/components/CartDrawer";

const inter = Inter({ subsets: ["latin"] });

export default function App({ Component, pageProps }) {
  return (
    <CartProvider>
      <main className={inter.className}>
        <Component {...pageProps} />
        <CartButton />
        <CartDrawer />
      </main>
    </CartProvider>
  );
}
