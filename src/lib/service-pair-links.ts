export type ServiceStationKey =
  | "photo-booth"
  | "ai-photo-booth"
  | "magnet-station"
  | "tote-tshirt-station"
  | "mug-printing"
  | "keychain-station";

export type PairLink = { href: string; anchor: string; blurb: string };

/** Curated cross-sells — 2–3 complementary `/services/*` routes per silo. */
export const SERVICE_PAIR_LINKS: Record<ServiceStationKey, PairLink[]> = {
  "photo-booth": [
    {
      href: "/services/ai-photo-booth",
      anchor: "AI photo booth rental India",
      blurb: "Stack AI style transforms on your instant strip line.",
    },
    {
      href: "/services/magnet-station",
      anchor: "live fridge magnet stall Bengaluru",
      blurb: "Turn booth strips into magnets guests display at home.",
    },
    {
      href: "/services/keychain-station",
      anchor: "live keychain station Bangalore",
      blurb: "Pocket keepsakes from the same capture flow.",
    },
  ],
  "ai-photo-booth": [
    {
      href: "/services/photo-booth",
      anchor: "instant photo booth Bengaluru",
      blurb: "Classic 11-second strips alongside AI portraits.",
    },
    {
      href: "/services/magnet-station",
      anchor: "live fridge magnet station India",
      blurb: "Print AI portraits as live fridge magnets.",
    },
  ],
  "magnet-station": [
    {
      href: "/services/ai-photo-booth",
      anchor: "AI photo booth rental Bengaluru",
      blurb: "AI portraits printed as acrylic or flexible magnets.",
    },
    {
      href: "/services/photo-booth",
      anchor: "photo booth rental Bangalore",
      blurb: "11-second strips feeding your magnet line.",
    },
    {
      href: "/services/keychain-station",
      anchor: "live keychain printing station",
      blurb: "Offer magnets and keychains at one reception.",
    },
  ],
  "tote-tshirt-station": [
    {
      href: "/services/mug-printing",
      anchor: "live mug printing Bengaluru",
      blurb: "Stack drinkware gifting with wearable merch.",
    },
    {
      href: "/services/photo-booth",
      anchor: "corporate photo booth Bangalore",
      blurb: "Photo engagement plus live apparel for summits.",
    },
  ],
  "mug-printing": [
    {
      href: "/services/tote-tshirt-station",
      anchor: "live tote bag printing station",
      blurb: "Pair mugs with block-printed totes at brand days.",
    },
    {
      href: "/services/magnet-station",
      anchor: "live fridge magnet stall",
      blurb: "Desktop keepsakes alongside sublimated mugs.",
    },
  ],
  "keychain-station": [
    {
      href: "/services/photo-booth",
      anchor: "instant photo booth Bengaluru",
      blurb: "Fast capture for acrylic and metal keychains.",
    },
    {
      href: "/services/magnet-station",
      anchor: "live fridge magnet station rental",
      blurb: "Let guests pick magnet or keychain formats.",
    },
  ],
};