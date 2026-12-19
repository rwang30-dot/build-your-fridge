"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavContextValue {
  setImmersiveHidden: (hidden: boolean) => void;
}

const NavVisibilityContext = createContext<NavContextValue>({
  setImmersiveHidden: () => {},
});

/** Hide the persistent bottom navigation bar while an immersive mini-game or modal tutorial is open. */
export function useHideBottomNav(hidden: boolean) {
  const { setImmersiveHidden } = useContext(NavVisibilityContext);
  useEffect(() => {
    setImmersiveHidden(hidden);
    return () => setImmersiveHidden(false);
  }, [hidden, setImmersiveHidden]);
}

function NavIcon({
  tab,
  active,
}: {
  tab: "fridge" | "basket" | "recipes" | "streak" | "decor";
  active: boolean;
}) {
  switch (tab) {
    case "fridge":
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
          <rect
            x="7"
            y="4"
            width="18"
            height="24"
            rx="5"
            fill={active ? "#4CD462" : "#D6E8D8"}
          />
          <rect
            x="9"
            y="6"
            width="14"
            height="8"
            rx="2.5"
            fill={active ? "#E8FAEB" : "#FAFBF5"}
          />
          <rect
            x="9"
            y="16"
            width="14"
            height="10"
            rx="2.5"
            fill={active ? "#FFFFFF" : "#FAFBF5"}
          />
          <circle cx="13" cy="20" r="1.1" fill="#1B2B22" />
          <circle cx="19" cy="20" r="1.1" fill="#1B2B22" />
          <path
            d="M 14.2 22.4 Q 16 24 17.8 22.4"
            stroke="#1B2B22"
            strokeWidth="1.3"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );
    case "basket":
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
          <path
            d="M 10 14 C 10 7 22 7 22 14"
            fill="none"
            stroke={active ? "#D93C27" : "#D89A8E"}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="13" cy="13" r="3.2" fill="#4CD462" />
          <circle cx="19" cy="13" r="3" fill="#F58220" />
          <path
            d="M 5 14 L 27 14 L 24 26 Q 16 28 8 26 Z"
            fill={active ? "#F04E3E" : "#EFA299"}
          />
          <rect
            x="4"
            y="13"
            width="24"
            height="3.5"
            rx="1.75"
            fill={active ? "#D93C27" : "#E28378"}
          />
        </svg>
      );
    case "recipes":
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
          <path
            d="M 12 7 Q 11 5 13 3.5 M 16 6.5 Q 15 4.5 17 3 M 20 7 Q 19 5 21 3.5"
            stroke={active ? "#F58220" : "#CFAF95"}
            strokeWidth="1.7"
            fill="none"
            strokeLinecap="round"
          />
          <ellipse cx="16" cy="15" rx="9" ry="5" fill="#F8CF46" />
          <circle cx="13" cy="13.5" r="2.2" fill="#4CD462" />
          <circle cx="18.5" cy="13.5" r="2.2" fill="#F04E3E" />
          <path
            d="M 5 15 Q 16 18 27 15 L 25 23 Q 16 28 7 23 Z"
            fill={active ? "#249A47" : "#A7CFAF"}
          />
          <rect
            x="3.5"
            y="14"
            width="25"
            height="2.6"
            rx="1.3"
            fill={active ? "#1D823B" : "#8DBB96"}
          />
        </svg>
      );
    case "streak":
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
          <polygon
            points="16,4 19.6,11.6 28,12.7 21.8,18.6 23.4,27 16,22.9 8.6,27 10.2,18.6 4,12.7 12.4,11.6"
            fill={active ? "#F8CF46" : "#F3E1A4"}
            stroke={active ? "#E0A419" : "#D6BD74"}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="13.8" cy="16.2" r="1.1" fill="#1B2B22" />
          <circle cx="18.2" cy="16.2" r="1.1" fill="#1B2B22" />
          <path
            d="M 14.3 18.7 Q 16 20.4 17.7 18.7"
            stroke="#1B2B22"
            strokeWidth="1.3"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );
    case "decor":
      return (
        <svg viewBox="0 0 32 32" className="w-6 h-6" aria-hidden="true">
          <rect
            x="6"
            y="6"
            width="20"
            height="20"
            rx="6"
            fill={active ? "#FCE7E3" : "#F2E9DE"}
          />
          <ellipse cx="16" cy="17.5" rx="7" ry="5.8" fill={active ? "#F04E3E" : "#E5988E"} />
          <path
            d="M 16 8 L 17.4 11.5 L 21 10.2 L 18.4 13 L 20.2 15.2 L 16 13.8 L 11.8 15.2 L 13.6 13 L 11 10.2 L 14.6 11.5 Z"
            fill={active ? "#249A47" : "#95C99E"}
          />
          <circle cx="14" cy="17.5" r="1" fill="#1B2B22" />
          <circle cx="18" cy="17.5" r="1" fill="#1B2B22" />
          <path
            d="M 14.5 19.6 Q 16 21 17.5 19.6"
            stroke="#1B2B22"
            strokeWidth="1.2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

const NAV_ITEMS: Array<{
  id: "fridge" | "basket" | "recipes" | "streak" | "decor";
  label: string;
  href: string;
  match: (pathname: string) => boolean;
}> = [
  {
    id: "fridge",
    label: "Fridge",
    href: "/shelves",
    match: (p) =>
      p.startsWith("/shelves") ||
      p.startsWith("/shelf-life") ||
      p.startsWith("/rescue"),
  },
  {
    id: "basket",
    label: "Basket",
    href: "/groceries",
    match: (p) => p.startsWith("/groceries"),
  },
  {
    id: "recipes",
    label: "Recipes",
    href: "/recipes",
    match: (p) => p.startsWith("/recipes"),
  },
  {
    id: "streak",
    label: "Streak",
    href: "/streak",
    match: (p) => p.startsWith("/streak"),
  },
  {
    id: "decor",
    label: "Decor",
    href: "/fridge",
    match: (p) => p.startsWith("/fridge"),
  },
];

export function AppChromeShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const [immersiveHidden, setImmersiveHidden] = useState(false);

  const normalizedPath =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  const isOnboarding = normalizedPath === "/" || normalizedPath === "/build-your-fridge";
  const showNav = !isOnboarding && !immersiveHidden;

  return (
    <NavVisibilityContext.Provider value={{ setImmersiveHidden }}>
      <div className="relative flex-1 min-h-0 w-full flex flex-col overflow-hidden transform-gpu">
        {children}
      </div>

      {showNav && (
        <nav
          aria-label="Primary App Navigation"
          className="shrink-0 bg-[#FFFDF8] border-t border-[#ECE2D0] px-2 pt-1.5 pb-1.5 grid grid-cols-5 gap-0.5 z-30"
        >
          {NAV_ITEMS.map((item) => {
            const active = item.match(normalizedPath);
            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center py-1 rounded-2xl transition-colors ${
                  active
                    ? "bg-[#E5F6E8] text-[#1D823B]"
                    : "text-[#7E6857] hover:bg-[#FBF8F1]"
                }`}
              >
                <NavIcon tab={item.id} active={active} />
                <span
                  className={`mt-0.5 text-[10px] leading-none ${
                    active ? "font-extrabold text-[#1D823B]" : "font-bold text-[#6E6053]"
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      )}
    </NavVisibilityContext.Provider>
  );
}
