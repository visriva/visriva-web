import "server-only";
import { revalidateLiveSite } from "@/lib/revalidate-live-site";

export function revalidatePublicServices() {
  revalidateLiveSite();
}
