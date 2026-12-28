import Image, { type ImageProps } from "next/image";

/** Admin uploads (Supabase, etc.) must not use `/_next/image` on Cloudflare — optimization returns 400. */
export function isRemoteCmsAsset(src: string) {
  return src.startsWith("http://") || src.startsWith("https://");
}

export function CmsImage({ src, alt, unoptimized, ...rest }: ImageProps) {
  const remote = typeof src === "string" && isRemoteCmsAsset(src);
  return <Image src={src} alt={alt} unoptimized={unoptimized ?? remote} {...rest} />;
}