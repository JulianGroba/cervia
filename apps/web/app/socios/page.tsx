import Link from "next/link";
import { LoginForm } from "@/components/login-form";

export default function SociosPage() {
  return (
    <main className="auth">
      <div className="auth__caja">
        <section className="auth__lado">
          <span className="eyebrow">Área privada</span>
          <h1>El local también está abierto cuando la puerta no.</h1>
          <p>Catas, turnos, votaciones, monedero y barra. Todo lo de dentro, en un sitio.</p>
          <p style={{ marginTop: "1rem" }}>
            <Link className="btn btn--fantasma" href="/">
              ← Volver
            </Link>
          </p>
        </section>
        <LoginForm />
      </div>
    </main>
  );
}
