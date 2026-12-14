import { Dela_Gothic_One, Archivo } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import FloatingActions from "@/components/FloatingActions";
import "./globals.css";

const title = Dela_Gothic_One({
  variable: "--font-title",
  subsets: ["latin"],
  weight: "400",
});

const body = Archivo({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata = {
  title: "Homemade Cakes",
  description: "Freshly baked homemade cakes, made to order.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${title.variable} ${body.variable} antialiased`}>
      <body>
        <SmoothScroll>
          <Header />
          {children}
          <FloatingActions />
        </SmoothScroll>
      </body>
    </html>
  );
}
