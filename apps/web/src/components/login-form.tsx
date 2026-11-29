"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!supabase) {
      setError("Supabase no está configurado. Copia .env.example a .env.local.");
      return;
    }

    setBusy(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) {
        setError(authError.message);
        return;
      }
      router.push("/socios/panel");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado al entrar");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth__form" onSubmit={onSubmit} aria-busy={busy}>
      <h2>Entra en CERVIA</h2>
      {!isSupabaseConfigured && (
        <p className="aviso">
          Faltan <code>NEXT_PUBLIC_SUPABASE_URL</code> y <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
          Copia <code>.env.example</code> a <code>.env.local</code>.
        </p>
      )}
      <div className="campo">
        <label htmlFor="email">Correo</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={busy}
        />
      </div>
      <div className="campo">
        <label htmlFor="password">Contraseña</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={busy}
        />
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <button className="btn btn--ambar" type="submit" disabled={busy || !isSupabaseConfigured}>
        {busy ? "Entrando…" : "Entrar"}
      </button>
      <p className="panel__nota">
        Acceso solo para socios. Si no tienes cuenta, pide la invitación a la junta.
      </p>
      <p className="panel__nota">
        <Link className="link" href="/socios/panel">
          Ver el área de socios en modo demo →
        </Link>
      </p>
    </form>
  );
}
