import Link from "next/link";

const PROJECT_REF = "xrscmgmfqzknjktxwqqb";

export function AdminSupabaseSetupNotice() {
  return (
    <div className="mx-auto mb-6 max-w-[1500px] rounded-2xl border border-gold/35 bg-gold/10 px-5 py-4 text-sm text-champagne sm:px-6">
      <p className="font-royal text-[10px] uppercase tracking-[0.2em] text-gold">Database</p>
      <p className="mt-2 leading-relaxed text-cream">
        <strong className="font-semibold text-gold-2">Supabase service key missing.</strong> CMS saves, leads, and services need{" "}
        <code className="text-xs text-gold-2">SUPABASE_SERVICE_ROLE_KEY</code> in your env (local:{" "}
        <code className="text-xs text-gold-2">.env.local</code>, production: Vercel / Worker secrets). You can browse admin UI; writes
        will fail until it is set.
      </p>
      <p className="mt-3 text-xs leading-relaxed text-mist">
        Copy the <em>service_role</em> secret from{" "}
        <Link
          href={`https://supabase.com/dashboard/project/${PROJECT_REF}/settings/api`}
          className="text-gold-2 underline underline-offset-2"
          target="_blank"
          rel="noopener noreferrer"
        >
          Supabase → visriva-web → API keys
        </Link>
        , then add:
      </p>
      <pre className="mt-2 overflow-x-auto rounded-lg border border-gold/20 bg-[#041A13]/80 p-3 text-[11px] text-mist">
        {`NEXT_PUBLIC_SUPABASE_URL=https://${PROJECT_REF}.supabase.co\nNEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>\nSUPABASE_SERVICE_ROLE_KEY=<service_role secret>`}
      </pre>
      <p className="mt-2 text-xs text-mist">Restart <code className="text-gold-2">npm run dev</code> after updating env.</p>
    </div>
  );
}