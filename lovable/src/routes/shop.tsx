import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/shop")({
  component: ShopRedirect,
});

function ShopRedirect() {
  useEffect(() => {
    window.location.replace("/shop/index.html");
  }, []);
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#0b0b0d", color: "#fff", fontFamily: "system-ui" }}>
      Loading Lumen…
    </div>
  );
}
