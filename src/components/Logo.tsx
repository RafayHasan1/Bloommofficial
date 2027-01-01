// The Bloom logo. To change it, replace /public/logo.png (keep the 360 x 150 shape).
export function Logo({ decorative = false }: { decorative?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="logo" src="/logo.png" alt={decorative ? "" : "Bloom"} width={360} height={150} />;
}
