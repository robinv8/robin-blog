// The index is generated before the build and is absent on a fresh checkout.
declare module "@/lib/generated/og.json" {
  const images: Record<string, string>;
  export default images;
}
