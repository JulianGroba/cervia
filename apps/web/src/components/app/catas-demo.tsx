"use client";

import { useState } from "react";
import type { Cata } from "@cervia/core";
import { formatMoney } from "@cervia/core";
import { fechaMedia, partesFecha } from "@/lib/fechas";
import type { HistorialCata } from "@/lib/demo/catas";

export function CatasDemo({
  catas: iniciales,
  historial,
}: {
  catas: Cata[];
  historial: HistorialCata[];
}) {
  const [catas, setCatas] = useState(iniciales);
  const [filtro, setFiltro] = useState<"proximas" | "pasadas">("proximas");
  const [aviso, setAviso] = useState<string | null>(null);

  function alternar(id: string) {
    const cata = catas.find((c) => c.id === id);
    if (!cata) return;

    const apuntados = cata.apuntados ?? 0;
    if (!cata.apuntada && apuntados >= cata.plazas) {
      setAviso("Cata completa. Se añadiría a lista de espera.");
      return;
    }

    setCatas((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        if (c.apuntada) {
          return { ...c, apuntada: false, apuntados: Math.max(0, (c.apuntados ?? 0) - 1) };
        }
        return { ...c, apuntada: true, apuntados: (c.apuntados ?? 0) + 1 };
      })
    );

    setAviso(
      cata.apuntada
        ? `Plaza liberada en “${cata.titulo}”.`
        : `Apuntada a “${cata.titulo}”. En producción se guardaría en Supabase.`
    );
  }

  return (
    <div className="stack">
      <div className="toolbar">
        <div className="chips" role="tablist" aria-label="Filtrar catas">
          <button
            type="button"
            className={`chip ${filtro === "proximas" ? "activo" : ""}`}
            onClick={() => setFiltro("proximas")}
            role="tab"
            aria-selected={filtro === "proximas"}
          >
            Próximas
          </button>
          <button
            type="button"
            className={`chip ${filtro === "pasadas" ? "activo" : ""}`}
            onClick={() => setFiltro("pasadas")}
            role="tab"
            aria-selected={filtro === "pasadas"}
          >
            Historial
          </button>
        </div>
        <span className="toolbar__nota">Datos de demo · sin persistencia</span>
      </div>

      {aviso && (
        <p className="notice" role="status" aria-live="polite">
          {aviso}
        </p>
      )}

      {filtro === "proximas" ? (
        <div className="cata-list">
          {catas.map((cata) => {
            const fecha = partesFecha(cata.fecha);
            const apuntados = cata.apuntados ?? 0;
            const pct = Math.max(0, Math.min(100, Math.round((apuntados / cata.plazas) * 100)));
            const llena = apuntados >= cata.plazas;

            return (
              <article className="cata-card" key={cata.id}>
                <div className="cata-date" aria-hidden="true">
                  <b>{fecha.dia}</b>
                  <span>{fecha.mes}</span>
                </div>
                <div className="cata-body">
                  <h3>{cata.titulo}</h3>
                  <p>{cata.descripcion}</p>
                  <div className="cata-meta">
                    <span>{cata.hora ?? "—"} h</span>
                    <span>{cata.lugar}</span>
                    <span>
                      Socio {formatMoney(cata.precioSocio)} · invitado{" "}
                      {formatMoney(cata.precioInvitado)}
                    </span>
                  </div>
                  <div className="cata-progress">
                    <span className="progress">
                      <i style={{ width: `${pct}%` }} />
                    </span>
                    <small>
                      {apuntados} / {cata.plazas} plazas
                    </small>
                  </div>
                </div>
                <div className="cata-action">
                  <span className={`badge ${cata.apuntada ? "badge--ok" : llena ? "badge--bad" : "badge--info"}`}>
                    {cata.apuntada ? "Apuntada" : llena ? "Completa" : "Plazas libres"}
                  </span>
                  <button
                    type="button"
                    className={`btn btn--mini ${cata.apuntada ? "btn--linea" : "btn--tinta"}`}
                    onClick={() => alternar(cata.id)}
                    disabled={llena && !cata.apuntada}
                  >
                    {cata.apuntada ? "Cancelar plaza" : llena ? "Completa" : "Apuntarme"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="card table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Cata</th>
                <th className="num">Asistentes</th>
                <th className="num">Valoración</th>
              </tr>
            </thead>
            <tbody>
              {historial.map((h) => (
                <tr key={`${h.fecha}-${h.titulo}`}>
                  <td className="muted">{fechaMedia(h.fecha)}</td>
                  <td className="strong">{h.titulo}</td>
                  <td className="num">{h.asistentes}</td>
                  <td className="num">{h.nota} / 5</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
