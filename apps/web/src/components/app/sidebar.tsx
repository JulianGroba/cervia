"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const enlaces = [
  { href: "/socios/panel", label: "Resumen" },
  { href: "/socios/panel/catas", label: "Catas" },
  { href: "/socios/panel/turnos", label: "Turnos" },
  { href: "/socios/panel/stock", label: "Stock" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="app-side">
      <Link className="app-brand" href="/socios/panel">
        <span className="app-logo">C</span>
        <span>
          <strong>CERVIA</strong>
          <small>Área de socios</small>
        </span>
      </Link>

      <nav className="app-nav" aria-label="Secciones de socios">
        <span className="app-nav__titulo">Mi actividad</span>
        {enlaces.map((enlace) => {
          const activo =
            enlace.href === "/socios/panel"
              ? pathname === enlace.href
              : pathname.startsWith(enlace.href);
          return (
            <Link
              key={enlace.href}
              href={enlace.href}
              className={activo ? "activo" : undefined}
              aria-current={activo ? "page" : undefined}
            >
              {enlace.label}
            </Link>
          );
        })}
      </nav>

      <div className="app-side__pie">
        <div className="app-user">
          <span className="app-avatar">BC</span>
          <div>
            <b>Bea Calviño</b>
            <span>Modo demo · nº 041</span>
          </div>
        </div>
        <Link className="app-logout" href="/">
          Web pública
        </Link>
      </div>
    </aside>
  );
}
