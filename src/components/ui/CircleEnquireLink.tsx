import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/ArrowUpRightIcon";
import { cn } from "@/lib/utils";

type Props = {
  href: string;
  label: string;
  className?: string;
};

/** 44px enquire control used on collection service cards. */
export function CircleEnquireLink({ href, label, className }: Props) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cn(
        "grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-[#C8D8C3] text-[#355642] transition group-hover:border-[#A88F3E] group-hover:bg-[#294937] group-hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A227]",
        className,
      )}
    >
      <ArrowUpRightIcon className="h-4 w-4" />
    </Link>
  );
}