/** Routes that skip public site chrome, globals fetch, and Supabase session refresh in middleware. */
const BARE_PREFIXES = ["/admin", "/qr", "/docforclient", "/docforreview"] as const;

export function isBareRoute(pathname: string) {
  if (!pathname) return false;
  return BARE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}