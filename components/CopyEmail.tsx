"use client";
import { useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [label, setLabel] = useState("Copy email");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setLabel("Email copied");
    } catch {
      setLabel("Select the address to copy it");
    }
    window.setTimeout(() => setLabel("Copy email"), 2500);
  };

  return (
    <button type="button" onClick={copy} className="button">
      <span aria-live="polite">{label}</span>
    </button>
  );
}
