import Link from "next/link";
import { APP_NAME } from "@cervia/core";

export default function HomePage() {
  return (
    <main className="landing">
      <div className="contenedor">
        <p className="eyebrow">{APP_NAME} · esqueleto de producción</p>
        <h1>
          Cervexa diferente.
          <br />
          Servida para <em>compartir</em>.
        </h1>
        <p className="sub">
          Web y área de socios en construcción. La demo completa y el prototipo siguen disponibles
          mientras se porta la interfaz a Next.js y se conecta la persistencia.
        </p>
        <div className="acciones">
          <Link className="btn btn--ambar" href="/socios">
            Entrar al área de socios
          </Link>
          <a
            className="btn btn--fantasma"
            href="https://juliangroba.github.io/cervia/demo.html"
            target="_blank"
            rel="noreferrer"
          >
            Ver demo
          </a>
          <Link className="btn btn--fantasma" href="/socios/panel">
            Ver área demo
          </Link>
        </div>
        <p className="nota">
          Si Supabase no está configurado, el login mostrará un aviso. Copia `.env.example` a
          `.env.local` y rellena las claves públicas.
        </p>
      </div>
    </main>
  );
}
