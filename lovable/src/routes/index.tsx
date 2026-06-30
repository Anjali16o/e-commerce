import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lumen — Premium Goods, Quietly Designed" },
      { name: "description", content: "Lumen is a premium e-commerce experience — curated objects, calm interfaces, beautiful checkout." },
      { property: "og:title", content: "Lumen — Premium Goods" },
      { property: "og:description", content: "Curated objects. Calm interfaces. Beautiful checkout." },
    ],
  }),
  component: Index,
});

function Index() {
  useEffect(() => {
    window.location.replace("/shop/index.html");
  }, []);
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#0b0b0d", color: "#fff", fontFamily: "system-ui" }}>
      Loading Lumen…
    </div>
  );
}
