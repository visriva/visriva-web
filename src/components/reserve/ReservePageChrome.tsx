"use client";

import { BackTrigger } from "@/components/framer-ui";

export function ReservePageChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="mx-auto max-w-4xl px-5 pt-2 sm:px-8 lg:px-12">
        <BackTrigger tone="light" />
      </div>
      {children}
    </>
  );
}