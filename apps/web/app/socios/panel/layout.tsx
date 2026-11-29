import type { ReactNode } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/app/sidebar";

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <header className="app-top">
          <div className="app-top__title">
            <span className="app-kicker">CERVIA</span>
            <b>Área de socios</b>
          </div>
          <div className="app-top__acc">
            <span className="app-badge">Datos de demo</span>
            <Link className="btn btn--mini btn--linea" href="/socios">
              Entrar
            </Link>
          </div>
        </header>
        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}
