export const INSTANT_PHOTOBOOTH_FAQS = [
  {
    q: "How fast is the instant photobooth?",
    a: "Finished 2×6 photo strips print in approximately 11 seconds using DNP dye-sub printers. Guests walk away with a dry print while the next person steps in.",
  },
  {
    q: "What is included in the instant photobooth package?",
    a: "Attended crew, high-speed printer, custom-branded strips, booth setup, and unlimited prints during your booked hours. QR digital copies are available on request.",
  },
  {
    q: "Is it suitable for large corporate events in Bangalore?",
    a: "Yes. We regularly run multiple high-speed units for events with 200–1000+ guests across Bengaluru, with dedicated operators managing flow.",
  },
  {
    q: "How long does setup take?",
    a: "Most instant photobooth setups are complete in under 45 minutes. We arrive early so the station is ready before guests arrive.",
  },
  {
    q: "Do guests get both print and digital?",
    a: "Prints are included. Digital copies via QR code can be added so guests can share instantly while still taking the physical strip home.",
  },
] as const;

export const INSTANT_PHOTOBOOTH_PACKAGES = [
  { name: "Starter Instant iPad", price: "₹15,000", detail: "3 hrs · 150 prints" },
  { name: "Unlimited Instant iPad", price: "₹25,000", detail: "4 hrs · Unlimited prints" },
  { name: "Unlimited Instant DSLR", price: "₹30,000", detail: "4 hrs · DSLR · Unlimited" },
] as const;

export const INSTANT_PHOTOBOOTH_STEPS = [
  { step: "01", title: "Step in", desc: "Guest enters the booth. Capture on iPad or DSLR." },
  { step: "02", title: "11-second print", desc: "DNP dye-sub strip prints and dries fast." },
  { step: "03", title: "Take it home", desc: "Physical strip + optional QR digital copy." },
] as const;

export const INSTANT_PHOTOBOOTH_WHATSAPP_BRIEF =
  "Hi Visriva, I want an instant photobooth for my event in Bengaluru.";