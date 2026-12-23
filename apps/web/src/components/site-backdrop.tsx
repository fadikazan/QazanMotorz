import { SilkRibbons } from '@/components/silk-ribbons';

/** Ambient showroom lighting, independent of the car photos in the foreground. */
export function SiteBackdrop() {
  return (
    <div aria-hidden className="site-backdrop pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div className="site-backdrop-photo absolute inset-0" />
      <div className="site-backdrop-light absolute inset-0" />
      <SilkRibbons />
    </div>
  );
}
