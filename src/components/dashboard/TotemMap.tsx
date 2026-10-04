import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import { STATUS_LABEL, type Totem } from "@/lib/dashboard-data";

mapboxgl.accessToken =
  "pk.eyJ1IjoibWFudXV1MjAwOCIsImEiOiJjbXVrOHNyOTYwdjhiMndxMzVnMnJlOHM2In0.7UdKx37dPYUEr1yrj12gBA";

const COLOR = { online: "var(--success)", manutencao: "var(--warning)", offline: "var(--destructive)" };
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export default function TotemMap({ totens }: { totens: Totem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markers = useRef<mapboxgl.Marker[]>([]);
  const fitted = useRef(false);

  useEffect(() => {
    if (!ref.current) return;
    const map = new mapboxgl.Map({ container: ref.current, style: "mapbox://styles/mapbox/light-v11", center: [-50.99, -29.94], zoom: 11.1, attributionControl: false });
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markers.current.forEach((m) => m.remove());
    markers.current = totens.map((t) => {
      const el = document.createElement("div");
      el.style.cssText = `width:16px;height:16px;border-radius:9999px;background:${COLOR[t.status]};border:3px solid var(--card);box-shadow:0 1px 4px rgb(0 0 0 / .35);cursor:pointer`;
      const popup = new mapboxgl.Popup({ offset: 12, closeButton: false }).setHTML(
        `<div style="font-family:Manrope,sans-serif;font-size:12px"><strong>${esc(t.nome)}</strong><br/>${esc(t.bairro ?? "")} · ${STATUS_LABEL[t.status]}</div>`,
      );
      el.addEventListener("mouseenter", () => popup.setLngLat([t.lng, t.lat]).addTo(map));
      el.addEventListener("mouseleave", () => popup.remove());
      return new mapboxgl.Marker({ element: el }).setLngLat([t.lng, t.lat]).addTo(map);
    });
    if (!fitted.current && totens.length) {
      const b = new mapboxgl.LngLatBounds();
      totens.forEach((t) => b.extend([t.lng, t.lat]));
      map.fitBounds(b, { padding: 40, maxZoom: 14, duration: 0 });
      fitted.current = true;
    }
  }, [totens]);

  return <div ref={ref} className="h-full w-full" />;
}
