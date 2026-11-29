"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { Existencia } from "@cervia/core";
import { formatMoney } from "@cervia/core";
import type { InsumoBarra } from "@/lib/demo/barra";

const esBarril = (e: Existencia) => e.formato.startsWith("Barril");

function estado(e: Existencia): { texto: string; clase: string } {
  if (e.uds <= 0) return { texto: "Agotada", clase: "badge--bad" };
  if (e.uds < e.minimo) return { texto: "Bajo mínimo", clase: "badge--bad" };
  if (e.uds < e.minimo * 1.4) return { texto: "Justo", clase: "badge--warn" };
  return { texto: "OK", clase: "badge--ok" };
}

const numero = (n: number) =>
  new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 }).format(n);

export function StockDemo({ stock, barra }: { stock: Existencia[]; barra: InsumoBarra[] }) {
  const [lista, setLista] = useState(stock);
  const [tipo, setTipo] = useState("todos");
  const [formato, setFormato] = useState("todos");
  const [busqueda, setBusqueda] = useState("");
  const [aviso, setAviso] = useState<string | null>(null);

  const primera = lista.find((e) => !esBarril(e));
  const [skuId, setSkuId] = useState(primera?.id ?? "");
  const [uds, setUds] = useState(12);
  const [pvp, setPvp] = useState(primera?.pvp ?? 0);

  const tipos = ["todos", ...Array.from(new Set(lista.map((e) => e.tipo)))];
  const formatos = ["todos", ...Array.from(new Set(lista.map((e) => e.formato)))];

  const filtradas = lista.filter((e) => {
    if (tipo !== "todos" && e.tipo !== tipo) return false;
    if (formato !== "todos" && e.formato !== formato) return false;
    const q = busqueda.trim().toLowerCase();
    if (q && !`${e.nombre} ${e.fabrica}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const referencias = new Set(lista.map((e) => e.nombre)).size;
  const unidades = lista.filter((e) => !esBarril(e)).reduce((total, e) => total + e.uds, 0);
  const barriles = lista.filter(esBarril).reduce((total, e) => total + e.uds, 0);
  const bajos =
    lista.filter((e) => e.uds < e.minimo).length + barra.filter((b) => b.stock < b.minimo).length;

  function onSkuChange(event: ChangeEvent<HTMLSelectElement>) {
    const id = event.target.value;
    setSkuId(id);
    const elegida = lista.find((e) => e.id === id);
    setPvp(elegida?.pvp ?? 0);
  }

  function cargar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sku = lista.find((e) => e.id === skuId);
    const cantidad = Number(uds);
    const precio = Number(pvp);

    if (!sku || !Number.isFinite(cantidad) || cantidad <= 0) {
      setAviso("Indica una cerveza y al menos una unidad.");
      return;
    }
    if (!Number.isFinite(precio) || precio < 0) {
      setAviso("El PVP no es válido.");
      return;
    }

    setLista((prev) =>
      prev.map((e) => (e.id === sku.id ? { ...e, uds: e.uds + cantidad, pvp: precio } : e))
    );
    setAviso(
      `${cantidad} uds de ${sku.nombre} (${sku.formato}) añadidas. En producción se guardaría un movimiento en Supabase.`
    );
  }

  const barraBaja = barra.filter((b) => b.stock < b.minimo).length;

  return (
    <div className="stack">
      <div className="stat-grid">
        <article className="stat-card">
          <span>Referencias</span>
          <b>{referencias}</b>
          <small>Cervezas distintas</small>
        </article>
        <article className="stat-card">
          <span>Unidades</span>
          <b>{numero(unidades)}</b>
          <small>Botellas y latas</small>
        </article>
        <article className="stat-card">
          <span>Barriles</span>
          <b>{numero(barriles)}</b>
          <small>Para los 4 grifos</small>
        </article>
        <article className="stat-card">
          <span>Bajo mínimo</span>
          <b className="danger">{bajos}</b>
          <small>
            {lista.filter((e) => e.uds < e.minimo).length} cervezas · {barraBaja} barra
          </small>
        </article>
      </div>

      {aviso && (
        <p className="notice" role="status" aria-live="polite">
          {aviso}
        </p>
      )}

      <section className="card quick-load">
        <div className="card__head">
          <h3>Carga rápida</h3>
          <span>Demo local · se conectará a `cargar_stock`</span>
        </div>
        <form onSubmit={cargar} className="quick-load__form">
          <div className="field">
            <label htmlFor="sku">Cerveza</label>
            <select id="sku" value={skuId} onChange={onSkuChange}>
              {lista
                .filter((e) => !esBarril(e))
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.nombre} · {e.formato}
                  </option>
                ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="uds">Unidades</label>
            <input
              id="uds"
              type="number"
              min={1}
              value={uds}
              onChange={(e) => setUds(Number(e.target.value))}
            />
          </div>
          <div className="field">
            <label htmlFor="pvp">PVP (€)</label>
            <input
              id="pvp"
              type="number"
              min={0}
              step="0.1"
              value={pvp}
              onChange={(e) => setPvp(Number(e.target.value))}
            />
          </div>
          <button className="btn btn--ambar btn--mini" type="submit">
            Cargar
          </button>
        </form>
      </section>

      <section className="card">
        <div className="card__head">
          <h3>Cervezas</h3>
          <span>{filtradas.length} de {lista.length} fichas</span>
        </div>

        <div className="toolbar toolbar--wrap">
          <div className="chips">
            {tipos.map((t) => (
              <button
                key={t}
                type="button"
                className={`chip ${tipo === t ? "activo" : ""}`}
                onClick={() => setTipo(t)}
              >
                {t === "todos" ? "Todas" : t}
              </button>
            ))}
          </div>
          <select
            className="select"
            value={formato}
            onChange={(e) => setFormato(e.target.value)}
            aria-label="Filtrar por formato"
          >
            {formatos.map((f) => (
              <option key={f} value={f}>
                {f === "todos" ? "Todos los formatos" : f}
              </option>
            ))}
          </select>
          <input
            className="search"
            type="search"
            placeholder="Buscar cerveza o fábrica…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar cerveza"
          />
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Cerveza</th>
                <th>Tipo</th>
                <th>Formato</th>
                <th className="num">Uds</th>
                <th className="num">PVP</th>
                <th className="num">Mín.</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {filtradas.map((e) => {
                const est = estado(e);
                return (
                  <tr key={e.id}>
                    <td>
                      <div className="product">
                        <span className="product__thumb">{e.nombre.slice(0, 2).toUpperCase()}</span>
                        <div>
                          <b>{e.nombre}</b>
                          <span>{e.fabrica}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge">{e.tipo}</span>
                    </td>
                    <td className="muted">{e.formato}</td>
                    <td className="num strong">{numero(e.uds)}</td>
                    <td className="num">{e.pvp > 0 ? formatMoney(e.pvp) : "—"}</td>
                    <td className="num muted">{e.minimo}</td>
                    <td>
                      <span className={`badge ${est.clase}`}>{est.texto}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="muted small">
          El coste no se muestra: en producción solo barra/junta lo obtienen con `stock_barra()`.
          Datos de demo.
        </p>
      </section>

      <section className="card">
        <div className="card__head">
          <h3>Barra y gas</h3>
          <span>Lo que no es cerveza</span>
        </div>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Artículo</th>
                <th>Ubicación</th>
                <th className="num">Stock</th>
                <th className="num">Mín.</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {barra.map((b) => (
                <tr key={b.nombre}>
                  <td className="strong">{b.nombre}</td>
                  <td className="muted">{b.ubicacion}</td>
                  <td className="num">
                    {numero(b.stock)} {b.unidad}
                  </td>
                  <td className="num muted">
                    {numero(b.minimo)} {b.unidad}
                  </td>
                  <td>
                    <span className={`badge ${b.stock < b.minimo ? "badge--bad" : "badge--ok"}`}>
                      {b.stock < b.minimo ? "Bajo mínimo" : "OK"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
