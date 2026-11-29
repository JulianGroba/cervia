"use client";

import { useState } from "react";
import type { Turno } from "@cervia/core";
import { partesFecha } from "@/lib/fechas";

const HOY_DEMO = "2026-12-04";

export function TurnosDemo({
  turnos: iniciales,
  yo,
  nombre,
}: {
  turnos: Turno[];
  yo: string;
  nombre: string;
}) {
  const [turnos, setTurnos] = useState(iniciales);
  const [aviso, setAviso] = useState<string | null>(null);

  function alternar(fecha: string) {
    const turno = turnos.find((t) => t.fecha === fecha);
    if (!turno || turno.fijo) return;

    if (turno.socioId === yo) {
      setTurnos((prev) =>
        prev.map((t) => (t.fecha === fecha ? { ...t, socioId: null, socioNombre: null } : t))
      );
      setAviso("Turno liberado. En producción se avisaría al grupo.");
      return;
    }

    if (turno.socioId) {
      setAviso("Ese turno ya está cubierto.");
      return;
    }

    setTurnos((prev) =>
      prev.map((t) => (t.fecha === fecha ? { ...t, socioId: yo, socioNombre: nombre } : t))
    );
    setAviso(`Apuntada al turno del ${partesFecha(fecha).dia}. Abres y cierras; −50 % en tu consumición.`);
  }

  return (
    <div className="stack">
      <div className="turno-rules">
        <div>
          <b>Jueves</b>
          <span>Mauri · fijo</span>
        </div>
        <div>
          <b>Viernes y sábados</b>
          <span>Libre · una persona por noche</span>
        </div>
        <div>
          <b>Quien abre</b>
          <span>−50 % en su consumición</span>
        </div>
      </div>

      {aviso && (
        <p className="notice" role="status" aria-live="polite">
          {aviso}
        </p>
      )}

      <div className="turno-list">
        {turnos.map((turno) => {
          const fecha = partesFecha(turno.fecha);
          const esHoy = turno.fecha === HOY_DEMO;
          const libre = !turno.socioId;
          const mio = turno.socioId === yo;
          const nombreTurno = turno.fijo ? "Mauri" : turno.socioNombre ?? "Plaza libre";

          const detalle = turno.fijo
            ? "Jueves fijo · abre y cierra"
            : esHoy
              ? "Abrió a las 18:40 · descuento activo"
              : libre
                ? "Puedes apuntarte"
                : "Abre y cierra la barra";

          return (
            <article className={`turno-row ${esHoy ? "turno-row--hoy" : ""}`} key={turno.fecha}>
              <div className="turno-date">
                <b>{fecha.dia}</b>
                <span>
                  {fecha.diaSemana} · {fecha.mes}
                </span>
              </div>
              <div className="turno-body">
                <b>{nombreTurno}</b>
                <span>
                  {detalle}
                  {turno.nota ? ` · ${turno.nota}` : ""}
                </span>
              </div>
              <div className="turno-actions">
                <span
                  className={`badge ${
                    turno.fijo
                      ? "badge--info"
                      : esHoy
                        ? "badge--ok"
                        : mio
                          ? "badge--ok"
                          : libre
                            ? "badge--info"
                            : "badge--ok"
                  }`}
                >
                  {turno.fijo
                    ? "Fijo"
                    : esHoy
                      ? "Hoy · abierto"
                      : mio
                        ? "Apuntada"
                        : libre
                          ? "Libre"
                          : "Cubierto"}
                </span>
                {!turno.fijo && !esHoy && (libre || mio) && (
                  <button
                    type="button"
                    className={`btn btn--mini ${mio ? "btn--linea" : "btn--tinta"}`}
                    onClick={() => alternar(turno.fecha)}
                  >
                    {mio ? "Cancelar" : "Apuntarme"}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <p className="muted small">
        Abrir incluye montar la barra, revisar los grifos y cerrar caja al final. Si no puedes cubrir
        tu turno, avisa en el grupo con 24 h. Datos de demo.
      </p>
    </div>
  );
}
