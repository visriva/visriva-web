import { Lightbulb } from "lucide-react";

export function AdminGuideCallout({
  title,
  children,
  tone = "gold",
}: {
  title: string;
  children: React.ReactNode;
  tone?: "gold" | "sage";
}) {
  const styles =
    tone === "gold"
      ? "border-[#C9A227] bg-[#F4F0DF] text-[#203F30]"
      : "border-[#203F30] bg-[#DCE8DF] text-[#203F30]";

  return (
    <div className={`flex gap-3 rounded-2xl border-2 px-4 py-3 shadow-[4px_4px_0_0_#203F30] sm:px-5 sm:py-4 ${styles}`}>
      <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-[#6d5710]" aria-hidden />
      <div className="min-w-0 text-sm leading-relaxed">
        <p className="font-semibold uppercase tracking-[0.12em] text-[#6d5710] text-[10px]">How to</p>
        <p className="mt-1 font-display text-lg italic">{title}</p>
        <div className="mt-2 text-[#4d6358]">{children}</div>
      </div>
    </div>
  );
}