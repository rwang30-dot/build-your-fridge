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
  description: "A cheerful, iPhone-first fridge management & cooking game web app.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#FBF8F1",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${caveatBrush.variable} ${caveatPen.variable}`}>
      <body className="h-dvh w-full overflow-hidden bg-[#FBF8F1] sm:bg-[#EDE4D4] text-[#1B2B22] antialiased sm:flex sm:flex-col sm:items-center sm:justify-center sm:p-4">
        {/* Desktop iPhone 390x844 Frame; fills exact mobile viewport edge-to-edge on actual iPhone */}
        <div className="relative w-full h-dvh sm:w-[390px] sm:h-[min(844px,calc(100dvh-56px))] sm:rounded-[48px] sm:border-[10px] sm:border-[#1E2421] sm:shadow-2xl sm:ring-2 sm:ring-[#D7CCB8] bg-[#FBF8F1] flex flex-col overflow-hidden transform-gpu">
          {/* Desktop Simulated iPhone Dynamic Island Header (hidden on actual mobile) */}
          <div
            className="hidden sm:flex shrink-0 h-8 px-7 pt-1 items-center justify-between bg-[#FBF8F1]/90 text-[11px] font-bold text-[#1B2B22] select-none pointer-events-none z-50"
            aria-hidden="true"
          >
            <span>9:41</span>
            <div className="w-[90px] h-[22px] rounded-full bg-[#1B2420]" />
            <div className="flex items-center gap-1">
              <span className="w-3 h-2 rounded-xs bg-[#1B2B22] inline-block" />
              <span className="w-4 h-2.5 rounded-sm border border-[#1B2B22] p-[1px] inline-flex items-center">
                <span className="w-full h-full bg-[#249A47] rounded-[1px]" />
              </span>
            </div>
          </div>

          {/* Mobile Safari Top Safe Area Spacer */}
          <div className="sm:hidden shrink-0 h-[env(safe-area-inset-top)] bg-[#FBF8F1]" />

          {/* Main Bounded iPhone Screen Content */}
          <div className="relative flex-1 min-h-0 w-full flex flex-col overflow-hidden transform-gpu">
            {children}
          </div>

          {/* Desktop iPhone Home Indicator / Mobile Safari Bottom Safe Area */}
          <div
            className="hidden sm:flex shrink-0 h-5 items-center justify-center bg-[#FBF8F1] select-none pointer-events-none z-50"
            aria-hidden="true"
          >
            <div className="w-28 h-1 rounded-full bg-[#1B2B22]/25" />
          </div>
          <div className="sm:hidden shrink-0 h-[env(safe-area-inset-bottom)] bg-[#FBF8F1]" />
        </div>

        {/* Subtle Desktop Caption */}
        <p className="hidden sm:block mt-2.5 text-[11px] font-semibold text-[#7E6857] tracking-wide">
          iPhone Mobile Web Experience · 390 × 844
        </p>
      </body>
    </html>
  );
}
