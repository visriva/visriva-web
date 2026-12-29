import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Data Deletion Instructions",
  description: "How to request deletion of personal data associated with Visriva services and Meta integrations.",
  alternates: { canonical: "/data-deletion" },
};

const email = "visriva.work@gmail.com";
const requestLink = "mailto:" + email + "?subject=Data%20Deletion%20Request";

export default function DataDeletionPage() {
  return (
    <section className="mx-auto w-full max-w-3xl px-6 pb-20 pt-24 md:px-10">
      <h1 className="mb-6 text-4xl font-semibold text-[#D4AF37] md:text-5xl">
        Data Deletion Instructions
      </h1>
      <div className="space-y-6 text-base leading-relaxed text-white/90">
        <p>
          You can request deletion of personal information held by Visriva in
          connection with our website, Facebook, Instagram, and WhatsApp Business
          services.
        </p>
        <h2 className="text-xl font-semibold text-white">How to submit a request</h2>
        <ol className="list-decimal space-y-3 pl-6">
          <li>Email <a className="underline" href={requestLink}>{email}</a> with the subject “Data Deletion Request”.</li>
          <li>Include the name and email address or phone number associated with your interactions with Visriva, and describe the information you want deleted.</li>
          <li>Do not include passwords, access tokens, payment card numbers, or verification codes.</li>
        </ol>
        <a href={requestLink} className="inline-block rounded-lg bg-[#D4AF37] px-5 py-3 font-semibold text-[#011F15]">
          Email a data deletion request
        </a>
        <h2 className="text-xl font-semibold text-white">What happens next</h2>
        <p>
          Our team will review your request, verify your identity when necessary,
          and respond by email. Information may need to be retained where required
          by law or for legitimate record-keeping or security purposes.
          Data held independently by Meta can be managed through the relevant
          Facebook, Instagram, or WhatsApp account settings.
        </p>
        <p>For questions about your request, contact <a className="underline" href={requestLink}>{email}</a>.</p>
      </div>
    </section>
  );
}
