import { useEffect, useState } from "react";
import { Store } from "lucide-react";

/**
 * Bakery photo with an honest fallback: when there is no shop-specific photo (or it fails
 * to load) show a neutral placeholder instead of a stock bread picture.
 */
export default function BakeryImage({ src, alt, className = "" }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);

  if (!src || failed) {
    return (
      <div className={`${className} bg-surface-container-high flex items-center justify-center text-faint`} role="img" aria-label={`${alt} 사진 없음`}>
        <Store size={20} />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
