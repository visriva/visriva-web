import Link from "next/link";

/** Internal link strip for /services/photo-booth → dedicated instant landing. */
export function InstantPhotoboothCrossLink() {
  return (
    <p className="border-b border-[#C9A227]/25 bg-[#0D2117] px-5 py-3 text-center text-sm text-[#E5C158] sm:px-8">
      Looking for instant prints? See our{" "}
      <Link href="/instant-photobooth-bengaluru" className="font-semibold underline underline-offset-4 hover:text-[#F4E29A]">
        Instant Photobooth Bengaluru
      </Link>{" "}
      page.
    </p>
  );
}