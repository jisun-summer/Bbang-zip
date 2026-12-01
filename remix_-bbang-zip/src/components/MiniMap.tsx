import { useEffect, useRef, useState } from "react";

/**
 * Small, non-interactive Naver map preview with one marker. Clicking it opens the
 * Bbang Zip map tab (via onClick) instead of an external map service.
 */
export default function MiniMap({
  lat,
  lng,
  label,
  onClick,
}: {
  lat: number;
  lng: number;
  label: string;
  onClick: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(() => typeof window !== "undefined" && !!window.naver?.maps);

  // The Naver script loads asynchronously; wait for it
  useEffect(() => {
    if (ready) return;
    const timer = setInterval(() => {
      if (window.naver?.maps) {
        setReady(true);
        clearInterval(timer);
      }
    }, 200);
    return () => clearInterval(timer);
  }, [ready]);

  useEffect(() => {
    if (!ready || !ref.current) return;
    const { maps } = window.naver;
    const position = new maps.LatLng(lat, lng);
    const map = new maps.Map(ref.current, {
      center: position,
      zoom: 16,
      draggable: false,
      pinchZoom: false,
      scrollWheel: false,
      keyboardShortcuts: false,
      disableDoubleClickZoom: true,
      disableDoubleTapZoom: true,
      disableTwoFingerTapZoom: true,
      zoomControl: false,
      mapDataControl: false,
      scaleControl: false,
    });
    new maps.Marker({ position, map });
    return () => map.destroy?.();
  }, [ready, lat, lng]);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label} 위치를 Bbang Zip 지도에서 보기`}
      className="relative block w-full h-44 rounded-2xl overflow-hidden border border-hairline bg-surface-container-low cursor-pointer"
    >
      <div ref={ref} className="absolute inset-0 pointer-events-none" />
    </button>
  );
}
