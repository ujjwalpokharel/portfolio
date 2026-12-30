"use client";
import dynamic from "next/dynamic";
import { Component, useEffect, useState, type ReactNode } from "react";

const Scene = dynamic(() => import("./Scene"), { ssr: false });

/** Shows still images instead when the browser cannot start WebGL. */
class Fallback extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    document.documentElement.classList.add("no-webgl");
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Loads the 3D after the text is on screen. */
export default function SceneLoader() {
  const [mode, setMode] = useState<"wait" | "live" | "still">("wait");

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setMode(query.matches ? "still" : "live");
    const start = window.setTimeout(update, 200);
    query.addEventListener("change", update);
    return () => {
      window.clearTimeout(start);
      query.removeEventListener("change", update);
    };
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-20 h-[100lvh] lg:-z-10"
    >
      {mode !== "wait" && (
        <Fallback>
          <Scene key={mode} still={mode === "still"} />
        </Fallback>
      )}
    </div>
  );
}
