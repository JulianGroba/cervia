import Link from "next/link";
import { formatMoney } from "@cervia/core";
import { getBarra, getCatas, getStock, getTurnos } from "@/lib/data";
import { partesFecha } from "@/lib/fechas";

export default async function PanelPage() {
  const [catas, turnos, stock, barra] = await Promise.all([
    getCatas(),
    getTurnos(),
    getStock(),
    getBarra(),
  ]);

  const apuntadas = catas.filter((c) => c.apuntada).length;
  const proxima = catas[0];
  const proximosTurnos = turnos.slice(0, 3);
  const alertas = [
    ...stock
      .filter((e) => e.uds < e.minimo)
      .map((e) => ({ nombre: e.nombre, detalle: `${e.formato} · ${e.uds} uds` })),
    ...barra
      .filter((b) => b.stock < b.minimo)
      .map((b) => ({ nombre: b.nombre, detalle: `${b.stock} ${b.unidad} · mínimo ${b.minimo}` })),
  ];

  return (
    <div className="stack">
      <div className="page-head">
        <div>
          <span className="app-kicker">Resumen</span>
          <h2>Hola, Bea</h2>
          <p>
            Datos de demostración. El login ya es real; las pantallas se conectarán a Supabase en la
            siguiente fase.
          </p>
        </div>
        <div className="page-head__actions">
          <Link className="btn btn--mini btn--linea" href="/socios/panel/catas">
            Ver catas
          </Link>
          <Link className="btn btn--mini btn--tinta" href="/socios/panel/stock">
            Abrir stock
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        <article className="stat-card">
          <span>Monedero</span>
          <b>{formatMoney(24.5)}</b>
          <small>Última recarga: 10 nov</small>
        </article>
        <article className="stat-card">
          <span>Catas apuntadas</span>
          <b>{apuntadas}</b>
          <small>
            Próxima: {proxima ? `${partesFecha(proxima.fecha).dia} ${partesFecha(proxima.fecha).mes}` : "—"}
          </small>
        </article>
        <article className="stat-card">
          <span>Turnos próximos</span>
          <b>{proximosTurnos.length}</b>
          <small>Jueves Mauri · findes libres</small>
        </article>
        <article className="stat-card">
          <span>Stock bajo</span>
          <b className="danger">{alertas.length}</b>
          <small>{alertas.length === 1 ? "1 aviso" : `${alertas.length} avisos`}</small>
        </article>
      </div>

      <div className="two-col">
        <section className="card">
          <div className="card__head">
            <h3>Tu próxima cata</h3>
            <span>{proxima ? `${partesFecha(proxima.fecha).dia} ${partesFecha(proxima.fecha).mes}` : "—"}</span>
          </div>
          {proxima ? (
            <div className="dashboard-cata">
              <div className="cata-date">
                <b>{partesFecha(proxima.fecha).dia}</b>
                <span>{partesFecha(proxima.fecha).mes}</span>
              </div>
              <div>
                <b>{proxima.titulo}</b>
                <p>{proxima.descripcion}</p>
                <p className="muted small">
                  {proxima.hora} h · {proxima.apuntados ?? 0}/{proxima.plazas} plazas ·{" "}
                  {formatMoney(proxima.precioSocio)} socio
                </p>
              </div>
              <span className="badge badge--ok">{proxima.apuntada ? "Apuntada" : "Abierta"}</span>
            </div>
          ) : (
            <p className="muted">No hay catas programadas.</p>
          )}
          <p className="muted small" style={{ marginTop: "0.8rem" }}>
            <Link href="/socios/panel/catas">Ver todas las catas →</Link>
          </p>
        </section>

        <section className="card">
          <div className="card__head">
            <h3>Turnos de barra</h3>
            <Link href="/socios/panel/turnos" className="link">
              Ver calendario
            </Link>
          </div>
          <div className="turno-list">
            {proximosTurnos.map((t) => {
              const f = partesFecha(t.fecha);
              const nombre = t.fijo ? "Mauri" : t.socioNombre ?? "Plaza libre";
              return (
                <div className="turno-row" key={t.fecha}>
                  <div className="turno-date">
                    <b>{f.dia}</b>
                    <span>{f.diaSemana} · {f.mes}</span>
                  </div>
                  <div className="turno-body">
                    <b>{nombre}</b>
                    <span>
                      {t.fijo ? "Jueves fijo" : t.abierto ? "Turno abierto" : t.socioId ? "Cubierto" : "Puedes apuntarte"}
                    </span>
                  </div>
                  <span className={`badge ${t.abierto ? "badge--ok" : t.fijo ? "badge--info" : t.socioId ? "badge--ok" : "badge--info"}`}>
                    {t.abierto ? "Hoy" : t.fijo ? "Fijo" : t.socioId ? "Cubierto" : "Libre"}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="muted small" style={{ marginTop: "0.7rem" }}>
            Jueves abre Mauri. Viernes y sábados, plaza libre.
          </p>
        </section>
      </div>

      <div className="two-col">
        <section className="card">
          <div className="card__head">
            <h3>Stock que pide atención</h3>
            <span>{alertas.length} avisos</span>
          </div>
          {alertas.slice(0, 4).map((a) => (
            <div className="alerta" key={`${a.nombre}-${a.detalle}`}>
              <div>
                <b>{a.nombre}</b>
                <span>{a.detalle}</span>
              </div>
              <span className="badge badge--bad">Bajo mínimo</span>
            </div>
          ))}
          <p className="muted small" style={{ marginTop: "0.7rem" }}>
            <Link href="/socios/panel/stock">Abrir inventario →</Link>
          </p>
        </section>

        <section className="card">
          <div className="card__head">
            <h3>Accesos rápidos</h3>
            <span>Datos de demo</span>
          </div>
          <div className="quick-links">
            <Link href="/socios/panel/catas">
              <b>Catas</b>
              <span>Inscríbete y consulta el historial.</span>
            </Link>
            <Link href="/socios/panel/turnos">
              <b>Turnos</b>
              <span>Jueves de Mauri y fines de semana libres.</span>
            </Link>
            <Link href="/socios/panel/stock">
              <b>Stock</b>
              <span>Cervezas, unidades y precios de venta.</span>
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
