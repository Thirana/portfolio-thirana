import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Title block for index pages: large Satoshi title, Erode lede. */
export function PageIntro({
  title,
  lede,
  ledeClassName,
  children,
}: {
  title: string;
  lede: ReactNode;
  ledeClassName?: string;
  children?: ReactNode;
}) {
  return (
    <header className="space-y-4">
      <h1 className="font-sans text-[40px] leading-none font-semibold tracking-[-0.03em] text-gl-text sm:text-[52px]">
        {title}
      </h1>
      <p
        className={cn(
          "max-w-[34rem] text-[18px] leading-[1.625] text-gl-text-muted",
          ledeClassName,
        )}
      >
        {lede}
      </p>
      {children}
    </header>
  );
}
