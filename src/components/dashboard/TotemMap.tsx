import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { TOTENS, STATUS_LABEL } from "@/lib/mock-data";

mapboxgl.accessToken =
  "pk.eyJ1IjoibWFudXV1MjAwOCIsImEiOiJjbXVrOHNyOTYwdjhiMndxMzVnMnJlOHM2In0.7UdKx37dPYUEr1yrj12gBA";

const COLOR = { online: "var(--success)", manutencao: "var(--warning)", offline: "var(--destructive)" };

export default function TotemMap() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    const map = new mapboxgl.Map({
      container: ref.current,
      style: "mapbox://styles/mapbox/light-v11",
      center: [-50.99, -29.94],
      zoom: 11.6,
      attributionControl: false,
    });
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
    TOTENS.forEach((t) => {
      const el = document.createElement("div");
      el.style.cssText = `width:16px;height:16px;border-radius:9999px;background:${COLOR[t.status]};border:3px solid var(--card);box-shadow:0 1px 4px rgb(0 0 0 / .35);cursor:pointer`;
      const popup = new mapboxgl.Popup({ offset: 12, closeButton: false }).setHTML(
        `<div style="font-family:Manrope,sans-serif;font-size:12px"><strong>${t.nome}</strong><br/>${t.bairro} · ${STATUS_LABEL[t.status]}</div>`,
      );
      const marker = new mapboxgl.Marker({ element: el }).setLngLat([t.lng, t.lat]).setPopup(popup).addTo(map);
      el.addEventListener("mouseenter", () => popup.addTo(map));
      el.addEventListener("mouseleave", () => popup.remove());
      void marker;
    });
    return () => map.remove();
  }, []);
  return <div ref={ref} className="h-full w-full" />;
}
