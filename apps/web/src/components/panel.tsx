"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";

export function Panel() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;

    let activo = true;
    supabase.auth
      .getUser()
      .then(({ data, error: authError }) => {
        if (!activo) return;
        if (authError || !data.user) {
          router.replace("/socios");
          return;
        }
        setUser(data.user);
      })
      .catch((err: unknown) => {
        if (!activo) return;
        setError(err instanceof Error ? err.message : "No se pudo cargar la sesión");
      });

    return () => {
      activo = false;
    };
  }, [router]);

  async function salir() {
    await supabase?.auth.signOut();
    router.replace("/socios");
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="panel__interior">
        <p className="aviso">Configura Supabase en `.env.local` para ver el panel.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="panel__interior">
        <p className="error" role="alert">
          {error}
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="panel__interior">
        <p className="aviso" role="status" aria-live="polite">
          Cargando sesión…
        </p>
      </div>
    );
  }

  return (
    <div className="panel__interior">
      <header className="panel__cab">
        <div>
          <h1>Área de socios</h1>
          <p>
            {user.email} · esqueleto conectado a Supabase
          </p>
        </div>
        <div className="acciones">
          <Link className="btn btn--fantasma" href="/" style={{ color: "var(--tinta)", borderColor: "var(--linea)" }}>
            Web pública
          </Link>
          <button className="btn btn--ambar" type="button" onClick={salir}>
            Cerrar sesión
          </button>
        </div>
      </header>

      <div className="panel__grid">
        <article className="tarjeta">
          <b>Resumen</b>
          <p>Próxima cata, votación y avisos.</p>
        </article>
        <article className="tarjeta">
          <b>Agenda</b>
          <p>Catas y turnos de barra.</p>
        </article>
        <article className="tarjeta">
          <b>Barra</b>
          <p>Grifos, consumos y botellas compartidas.</p>
        </article>
        <article className="tarjeta">
          <b>Stock</b>
          <p>Cervezas, unidades y precios.</p>
        </article>
      </div>

      <p className="panel__nota">
        Esqueleto: las pantallas se portan desde el prototipo. La autenticación ya usa Supabase; las
        consultas y RPC se conectan en la siguiente fase.
      </p>
    </div>
  );
}
