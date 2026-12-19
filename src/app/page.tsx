import Link from "next/link";
import { WelcomeFridgeIllustration } from "@/components/WelcomeFridgeIllustration";

export default function WelcomePage() {
  return (
    <main className="tile-wall-bg flex-1 flex flex-col justify-between h-full min-h-0 overflow-hidden text-[#3E4F3D]">
      {/* Header: Rounded Fredoka Headline + Clean Tag */}
      <header className="px-5 pt-7 pb-0 text-center flex flex-col items-center z-10">
        <h1 className="font-display text-[54px] font-bold leading-[0.94] tracking-tight text-[#249A47]">
          Build Your
          <br />
          Fridge
        </h1>

        <div className="mt-2.5 inline-flex items-center justify-center rounded-full bg-white/90 px-5 py-1">
          <span className="text-sm font-extrabold tracking-wide text-[#249A47]">
            daily fresh kitchen
          </span>
        </div>
      </header>

      {/* Extra-Large Cozy Storybook Fridge + Tabletop Illustration */}
      <section className="relative flex-1 w-full flex flex-col justify-end items-center overflow-hidden">
        <WelcomeFridgeIllustration />

        {/* Functional Green Get Started Button resting cleanly on the cream tabletop */}
        <div className="w-full bg-[#FCF9F1] px-8 pt-1 pb-6 -mt-2 flex flex-col items-center z-20">
          <Link
            href="/fridge"
            className="font-display w-full max-w-[280px] h-14 rounded-full bg-[#249A47] hover:bg-[#1D823B] active:scale-[0.98] transition-all flex items-center justify-center text-white text-2xl font-bold tracking-wide"
          >
            Get Started
          </Link>
        </div>
      </section>
    </main>
  );
}
