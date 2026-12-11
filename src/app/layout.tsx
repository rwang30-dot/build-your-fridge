import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const caveatBrush = localFont({
  src: "../../public/fonts/caveat-brush.woff2",
  variable: "--font-hand-brush",
  weight: "400",
  display: "swap",
});

const caveatPen = localFont({
  src: "../../public/fonts/caveat-500.woff2",
  variable: "--font-hand-pen",
  weight: "500",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Build Your Fridge",
  description: "A cheerful, modern mobile-first fridge management app.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#FBF8F1",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${caveatBrush.variable} ${caveatPen.variable}`}>
      <body className="min-h-dvh bg-[#FBF8F1] text-[#1B2B22] antialiased">
        <div className="mx-auto min-h-dvh w-full max-w-[430px] bg-[#FBF8F1] flex flex-col">
          {children}
        </div>
      </body>
    </html>
  );
}
