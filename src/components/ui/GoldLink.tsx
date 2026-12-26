"use client";

import type { ReactNode } from "react";
import { LiquidButton } from "@/components/ui/LiquidButton";
import { cn } from "@/lib/utils";

export function GoldLink({
  href,
  children,
  className = "",
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <LiquidButton href={href} variant="gradient" className={cn(className)}>
      {children}
    </LiquidButton>
  );
}