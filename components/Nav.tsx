"use client";
import { useEffect, useState } from "react";
import { nav, profile } from "@/data/content";

export default function Nav() {
  const [active, setActive] = useState("");

  useEffect(() => {
    const update = () => {
      let current = "";
      for (const name of nav) {
        const el = document.getElementById(name.toLowerCase());
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.5)
          current = name;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-30 bg-ground">
      <nav
        aria-label="Main"
        className="wrap flex h-14 items-center justify-between gap-6"
      >
        <a href="#top" className="hidden py-3 font-semibold sm:block">
          {profile.name}
        </a>
        <ul className="flex flex-1 justify-between text-[0.9rem] sm:flex-none sm:gap-7 sm:text-base">
          {nav.map((name) => (
            <li key={name}>
              <a
                href={`#${name.toLowerCase()}`}
                aria-current={active === name ? "true" : undefined}
                className="nav-link"
              >
                {name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
