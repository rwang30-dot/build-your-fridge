import Link from "next/link";
import { WelcomeFridgeIllustration } from "@/components/WelcomeFridgeIllustration";

export default function WelcomePage() {
  return (
    <main className="tile-wall-bg flex-1 flex flex-col justify-between h-full min-h-0 overflow-hidden text-[#3E4F3D]">
      {/* Header: Large Hand-Brushed Green Headline + Handwritten Oval Tag */}
      <header className="px-4 pt-6 pb-0 text-center flex flex-col items-center z-10">
        <h1 className="font-hand-brush text-[68px] leading-[0.88] tracking-[0.01em] text-[#4CD462] font-normal">
          Build Your
          <br />
          Fridge
        </h1>

        <div className="mt-2 inline-flex items-center justify-center rounded-full border-[1.6px] border-[#4CD462] bg-[#FFF7DF]/90 px-6 py-0.5">
          <span className="font-hand-pen text-[24px] leading-tight text-[#4CD462]">
            daily fresh kitchen
          </span>
        </div>
      </header>

      {/* Extra-Large Cozy Storybook Fridge + Tabletop Illustration */}
      <section className="relative flex-1 w-full flex flex-col justify-end items-center overflow-hidden">
        <WelcomeFridgeIllustration />

        {/* Functional Green Get Started Button resting cleanly on the cream tabletop */}
        <div className="w-full bg-[#FCF9F1] px-8 pt-0 pb-6 -mt-2 flex flex-col items-center z-20">
          <Link
            href="/fridge"
            className="font-hand-brush w-full max-w-[280px] h-14 rounded-full bg-[#4CD462] hover:bg-[#3CC052] active:scale-[0.98] transition-all flex items-center justify-center text-white text-[28px] tracking-wide"
          >
            Get Started
          </Link>
        </div>
      </section>
    </main>
  );
}
