/* ============================================================
   CERVIA · prototipo del área de socios
   Datos de demostración en memoria. Sin backend.

   Modelo:
   - Cervezas: botellas, latas y barriles (stock + PVP o coste).
   - 4 grifos con precio propio por formato (cata, caña, pinta).
   - Botellas que se pueden dividir entre varios socios.
   - Invitados: +0,50 € por consumición.
   - Quien abre el turno de barra: −50 % automático en su consumición.
   - Votaciones para elegir qué cervezas se traen.
   ============================================================ */

const state = {
  turno: { socio: "063", apertura: "18:40", descuento: 50 },
  recargoInvitado: 0.5,

  cervezas: [
    { id: "c01", nombre: "Ría Pale Ale", tipo: "Pale ale", fabrica: "Cervexa da Ría", formato: "Botella 33 cl", uds: 48, min: 12, pvp: 3.8, coste: 2.1, desc: "Pale ale fresca, cítrica y muy bebible. La que nunca falla.", foto: null },
    { id: "c02", nombre: "Ría Pale Ale", tipo: "Pale ale", fabrica: "Cervexa da Ría", formato: "Barril 30 L", uds: 2, min: 1, pvp: 0, coste: 95, desc: "Formato barril para el grifo 1.", foto: null },
    { id: "c03", nombre: "Ría Pale Ale", tipo: "Pale ale", fabrica: "Cervexa da Ría", formato: "Lata 33 cl", uds: 72, min: 24, pvp: 3.2, coste: 1.8, desc: "Lata para la nevera y para llevar.", foto: null },
    { id: "c04", nombre: "Maruxeira IPA", tipo: "IPA", fabrica: "Maruxeira", formato: "Barril 30 L", uds: 2, min: 1, pvp: 0, coste: 110, desc: "IPA americana, tropical y seca. La estrella del grifo 2.", foto: null },
    { id: "c05", nombre: "Maruxeira IPA", tipo: "IPA", fabrica: "Maruxeira", formato: "Botella 33 cl", uds: 36, min: 12, pvp: 4.8, coste: 2.6, desc: "Misma receta que el barril, para llevar a casa.", foto: null },
    { id: "c06", nombre: "Maruxeira IPA", tipo: "IPA", fabrica: "Maruxeira", formato: "Lata 33 cl", uds: 24, min: 12, pvp: 4.2, coste: 2.3, desc: "", foto: null },
    { id: "c07", nombre: "Ribeira Stout", tipo: "Stout", fabrica: "Forxa de Ribeira", formato: "Barril 30 L", uds: 1, min: 1, pvp: 0, coste: 105, desc: "Stout de café y cacao, con final seco.", foto: null },
    { id: "c08", nombre: "Ribeira Stout", tipo: "Stout", fabrica: "Forxa de Ribeira", formato: "Botella 33 cl", uds: 18, min: 12, pvp: 4.5, coste: 2.5, desc: "", foto: null },
    { id: "c09", nombre: "Saison da ría", tipo: "Saison", fabrica: "A Ribeiraña", formato: "Botella 75 cl", uds: 6, min: 6, pvp: 16, coste: 9, desc: "Saison rústica, especiada y con mucha chispa. Ideal para compartir.", foto: null },
    { id: "c10", nombre: "Froita Vermella", tipo: "Sour", fabrica: "Froita Brava", formato: "Botella 75 cl", uds: 4, min: 6, pvp: 18, coste: 10, desc: "Sour de framboesa, ácida y fresca.", foto: null },
    { id: "c11", nombre: "Vella Porter", tipo: "Porter", fabrica: "Vella Escola", formato: "Botella 33 cl", uds: 24, min: 12, pvp: 5.5, coste: 3.1, desc: "Porter de maltas tostadas y frutos secos.", foto: null },
    { id: "c12", nombre: "Vella Porter", tipo: "Porter", fabrica: "Vella Escola", formato: "Lata 33 cl", uds: 12, min: 12, pvp: 4.9, coste: 2.8, desc: "", foto: null },
    { id: "c13", nombre: "Lúpulo do Norte", tipo: "IPA", fabrica: "Costa Norte", formato: "Botella 33 cl", uds: 0, min: 12, pvp: 4.6, coste: 2.4, desc: "IPA de lúpulo fresco. Agotada hasta el próximo pedido.", foto: null },
    { id: "c14", nombre: "Trigo da Illa", tipo: "Trigo", fabrica: "Illa Brew", formato: "Botella 33 cl", uds: 30, min: 12, pvp: 4.2, coste: 2.2, desc: "Trigo alemán con plátano y clavo, muy suave.", foto: null },
    { id: "c15", nombre: "Lager de Beiramar", tipo: "Lager", fabrica: "Beiramar", formato: "Lata 33 cl", uds: 96, min: 36, pvp: 2.9, coste: 1.5, desc: "Lager limpia y directa. La más vendida de la nevera.", foto: null }
  ],

  barra: [
    { id: "b01", nombre: "CO₂ 10 kg", stock: 1, unidad: "uds", min: 2, ubicacion: "Cuarto de gas" },
    { id: "b02", nombre: "Vasos 33 cl", stock: 180, unidad: "uds", min: 100, ubicacion: "Almacén" },
    { id: "b03", nombre: "Vasos de cata", stock: 120, unidad: "uds", min: 80, ubicacion: "Almacén" },
    { id: "b04", nombre: "Limpiador de líneas", stock: 1.5, unidad: "L", min: 1, ubicacion: "Almacén" },
    { id: "b05", nombre: "Servilletas", stock: 800, unidad: "uds", min: 400, ubicacion: "Barra" }
  ],

  grifos: [
    { n: 1, lote: "L-2291", nombre: "Ría Pale Ale", estilo: "Pale ale", fabrica: "Cervexa da Ría", cap: 30, restante: 21.4, temp: 4.2, abv: 5.1, precios: { cata: 1.0, cana: 1.6, pinta: 2.6 } },
    { n: 2, lote: "L-2304", nombre: "Maruxeira IPA", estilo: "IPA americana", fabrica: "Maruxeira", cap: 30, restante: 12.3, temp: 4.0, abv: 6.4, precios: { cata: 1.2, cana: 1.9, pinta: 3.1 } },
    { n: 3, lote: "L-2287", nombre: "Ribeira Stout", estilo: "Stout", fabrica: "Forxa de Ribeira", cap: 30, restante: 3.2, temp: 4.6, abv: 5.8, precios: { cata: 1.3, cana: 2.0, pinta: 3.2 } },
    { n: 4, lote: "—", nombre: "Grifo libre", estilo: "Limpieza pendiente", fabrica: "—", cap: 30, restante: 0, temp: null, abv: null, precios: null }
  ],

  consumos: [
    { hora: "18:38", socio: "Bea Calviño", producto: "Maruxeira IPA", formato: "Cata", importe: 1.2, pago: "Monedero" },
    { hora: "18:31", socio: "Antón Ferro", producto: "Ría Pale Ale", formato: "Caña", importe: 1.6, pago: "Monedero" },
    { hora: "18:23", socio: "Mariña Couto", producto: "Ribeira Stout", formato: "Cata", importe: 1.3, pago: "Efectivo" },
    { hora: "18:17", socio: "Xoán Rivas", producto: "Maruxeira IPA", formato: "Pinta", importe: 3.1, pago: "Monedero" },
    { hora: "18:12", socio: "Bea Calviño", producto: "Ría Pale Ale", formato: "Caña", importe: 1.6, pago: "Monedero" },
    { hora: "18:05", socio: "Brais Otero", producto: "Ría Pale Ale", formato: "Caña", importe: 0.8, pago: "Monedero", dto: 50 },
    { hora: "18:02", socio: "Mariña Couto", producto: "Saison da ría", formato: "Botella ÷ 5", importe: 3.2, pago: "Monedero", grupo: "g-1802", compartida: 5 },
    { hora: "18:02", socio: "Xoán Rivas", producto: "Saison da ría", formato: "Botella ÷ 5", importe: 3.2, pago: "Monedero", grupo: "g-1802", compartida: 5 },
    { hora: "18:02", socio: "Bea Calviño", producto: "Saison da ría", formato: "Botella ÷ 5", importe: 3.2, pago: "Monedero", grupo: "g-1802", compartida: 5 },
    { hora: "18:02", socio: "Antón Ferro", producto: "Saison da ría", formato: "Botella ÷ 5", importe: 3.2, pago: "Monedero", grupo: "g-1802", compartida: 5 },
    { hora: "18:02", socio: "Sabela Nogueira", producto: "Saison da ría", formato: "Botella ÷ 5", importe: 3.2, pago: "Monedero", grupo: "g-1802", compartida: 5 }
  ],

  movimientos: [
    { fecha: "22/11 18:05", tipo: "Salida", articulo: "Maruxeira IPA · Barril 30 L", cant: "−1 ud", resp: "Xoán Rivas", nota: "Cambio al grifo 2" },
    { fecha: "22/11 17:40", tipo: "Entrada", articulo: "Saison da ría · Botella 75 cl", cant: "+12 uds", resp: "Mariña Couto", nota: "Pedido #2291 · A Ribeiraña" },
    { fecha: "21/11 19:20", tipo: "Merma", articulo: "Ribeira Stout · grifo 3", cant: "1,5 L", resp: "Brais Otero", nota: "Purga tras cambio de barril" },
    { fecha: "20/11 12:10", tipo: "Entrada", articulo: "Ría Pale Ale · Lata 33 cl", cant: "+72 uds", resp: "Xoán Rivas", nota: "Albarán 4471" },
    { fecha: "19/11 20:15", tipo: "Salida", articulo: "Maruxeira IPA · Lata 33 cl", cant: "−24 uds", resp: "Mariña Couto", nota: "Reposición de nevera" },
    { fecha: "18/11 10:30", tipo: "Ajuste", articulo: "Vella Porter · Botella 33 cl", cant: "−1 ud", resp: "Bea Calviño", nota: "Botella rota en almacén" },
    { fecha: "17/11 18:00", tipo: "Entrada", articulo: "CO₂ 10 kg", cant: "+2 uds", resp: "Xoán Rivas", nota: "Recarga de Carburos Vigo" },
    { fecha: "15/11 21:00", tipo: "Salida", articulo: "Ría Pale Ale · Barril 30 L", cant: "−1 ud", resp: "Brais Otero", nota: "Cambio de grifo" }
  ],

  socios: [
    { num: "003", nombre: "Mauri", rol: "Socio barra", alta: "2019-01-10", cuota: "Pagada", monedero: 30.0 },
    { num: "007", nombre: "Mariña Couto", rol: "Junta · presidencia", alta: "2019-01-20", cuota: "Pagada", monedero: 41.2 },
    { num: "012", nombre: "Xoán Rivas", rol: "Junta · secretaría", alta: "2019-02-01", cuota: "Pagada", monedero: 8.0 },
    { num: "029", nombre: "Sabela Nogueira", rol: "Socia", alta: "2020-11-30", cuota: "Pendiente", monedero: 15.0 },
    { num: "041", nombre: "Bea Calviño", rol: "Socia", alta: "2021-03-12", cuota: "Pagada", monedero: 24.5 },
    { num: "063", nombre: "Brais Otero", rol: "Socio barra", alta: "2023-05-22", cuota: "Pagada", monedero: 12.0 },
    { num: "078", nombre: "Antón Ferro", rol: "Socio", alta: "2025-09-04", cuota: "Pagada", monedero: 3.5 },
    { num: "084", nombre: "Uxío Vila", rol: "Socio", alta: "2026-01-09", cuota: "Pagada", monedero: 6.8 },
    { num: "085", nombre: "Lucía Pereira", rol: "Socia", alta: "2026-01-15", cuota: "Pendiente", monedero: 0 }
  ],

  catas: [
    { id: 1, dia: "05", mes: "Dic", anio: "2026", titulo: "Lúpulos del Pacífico · IPA americanas", refs: "6 referencias", hora: "19:00", guia: "Mariña Couto", plazas: 20, apuntados: 14, apuntada: true, desc: "Cata comparada con guía de notas y ficha de maridaje." },
    { id: 2, dia: "09", mes: "Ene", anio: "2027", titulo: "Cervezas de abadía belgas", refs: "5 referencias", hora: "19:00", guia: "Xoán Rivas", plazas: 20, apuntados: 7, apuntada: false, desc: "Dubbel, tripel y quadrupel: azúcar, especias y paciencia." },
    { id: 3, dia: "13", mes: "Feb", anio: "2027", titulo: "Maridaje con conservas de la ría", refs: "4 pases", hora: "19:30", guia: "A Conserveira", plazas: 20, apuntados: 11, apuntada: false, desc: "Cuatro pases con conservas artesanas y cervezas de la casa." },
    { id: 4, dia: "13", mes: "Mar", anio: "2027", titulo: "Cervezas ahumadas", refs: "6 referencias", hora: "19:00", guia: "Brais Otero", plazas: 20, apuntados: 3, apuntada: false, desc: "Rauchbier, maltas ahumadas y un par de sorpresas." }
  ],

  historial: [
    { fecha: "08 nov 2026", titulo: "Sour & wild: fermentación mixta", asistentes: 18, nota: "4,2", material: "Notas de cata" },
    { fecha: "11 oct 2026", titulo: "Lager: el arte de la paciencia", asistentes: 20, nota: "4,0", material: "Notas de cata" },
    { fecha: "13 sep 2026", titulo: "Cerveza y queso de tetilla", asistentes: 16, nota: "4,5", material: "Maridaje" },
    { fecha: "14 jun 2026", titulo: "Trigo y witbier", asistentes: 17, nota: "3,9", material: "Notas de cata" }
  ],

  turnos: [
    { fecha: "2026-11-27", dia: "Vie", mes: "nov", socioNum: "063" },
    { fecha: "2026-11-28", dia: "Sáb", mes: "nov", socioNum: null },
    { fecha: "2026-12-03", dia: "Jue", mes: "dic", socioNum: "003", fijo: true },
    { fecha: "2026-12-04", dia: "Vie", mes: "dic", socioNum: "063", actual: true },
    { fecha: "2026-12-05", dia: "Sáb", mes: "dic", socioNum: null, nota: "Cata a las 19:00" },
    { fecha: "2026-12-10", dia: "Jue", mes: "dic", socioNum: "003", fijo: true },
    { fecha: "2026-12-11", dia: "Vie", mes: "dic", socioNum: "012" },
    { fecha: "2026-12-12", dia: "Sáb", mes: "dic", socioNum: null, nota: "Asamblea general" },
    { fecha: "2026-12-17", dia: "Jue", mes: "dic", socioNum: "003", fijo: true },
    { fecha: "2026-12-18", dia: "Vie", mes: "dic", socioNum: null },
    { fecha: "2026-12-19", dia: "Sáb", mes: "dic", socioNum: "078" }
  ],

  votaciones: [    {
      id: 1,
      pregunta: "¿Qué cerveza subimos al grifo 3 en diciembre?",
      detalle: "La más votada entra en el grifo 3 la semana del 21 de diciembre. Puedes cambiar tu voto hasta el cierre.",
      cierra: "15 dic 2026",
      estado: "abierta",
      miVoto: null,
      opciones: [
        { id: "a", texto: "Saison da ría", votos: 12 },
        { id: "b", texto: "West Coast IPA", votos: 21 },
        { id: "c", texto: "Stout con café", votos: 9 },
        { id: "d", texto: "Sour de frambuesa", votos: 18 }
      ]
    },
    {
      id: 2,
      pregunta: "¿Qué estilo queremos para la cata de enero?",
      detalle: "Consulta cerrada. El resultado se lleva a la reunión de la junta para cerrar el calendario.",
      cierra: "cerrada el 15 nov",
      estado: "cerrada",
      miVoto: "a",
      opciones: [
        { id: "a", texto: "Cervezas belgas", votos: 28 },
        { id: "b", texto: "Cervezas ahumadas", votos: 12 },
        { id: "c", texto: "Sours y wild ales", votos: 9 }
      ]
    }
  ],

  docsJunta: [
    { nombre: "Acta de la asamblea general 2026", meta: "PDF · 420 KB · 21 oct 2026", tipo: "PDF" },
    { nombre: "Estatutos de CERVIA (v3)", meta: "PDF · 180 KB · 12 feb 2024", tipo: "PDF" },
    { nombre: "Cuentas del ejercicio 2025", meta: "XLSX · 64 KB · 28 feb 2026", tipo: "XLS" },
    { nombre: "Reglamento de uso del local", meta: "PDF · 96 KB · 5 nov 2025", tipo: "PDF" },
    { nombre: "Convocatoria asamblea 12 dic", meta: "PDF · 88 KB · 18 nov 2026", tipo: "PDF" },
    { nombre: "Póliza de responsabilidad civil", meta: "PDF · 210 KB · 1 ene 2026", tipo: "PDF" }
  ],

  docsElab: [
    { nombre: "Ficha de cata · Lúpulos del Pacífico", meta: "PDF · 320 KB · 20 nov 2026", tipo: "PDF" },
    { nombre: "Guía de estilos de cerveza", meta: "PDF · 1,1 MB · 4 sep 2026", tipo: "PDF" },
    { nombre: "Protocolo de limpieza de grifos", meta: "PDF · 150 KB · 2 sep 2026", tipo: "PDF" },
    { nombre: "Plantilla de notas de cata", meta: "PDF · 74 KB · 15 ene 2026", tipo: "PDF" },
    { nombre: "Proveedores y contacto", meta: "XLSX · 48 KB · 10 nov 2026", tipo: "XLS" }
  ]
};

const FORMATOS = {
  cata: { etiqueta: "Cata", ml: 100 },
  cana: { etiqueta: "Caña", ml: 250 },
  pinta: { etiqueta: "Pinta", ml: 400 }
};

const TITULOS = {
  resumen: "Resumen",
  catas: "Agenda",
  votaciones: "Votaciones",
  inventario: "Cervezas y stock",
  consumos: "Consumos y barra",
  documentos: "Documentos",
  socios: "Socios y cuotas"
};

const HOY = "2026-12-04";
const YO = "041";

/* ---------------- utilidades ---------------- */

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const eur = n => n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
const num = n => n.toLocaleString("es-ES", { maximumFractionDigits: 2 });
const r2 = n => Math.round(n * 100) / 100;
const esBarril = c => c.formato.startsWith("Barril");
const iniciales = t => t.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase();

let minutoDemo = 18 * 60 + 42;
function horaDemo() {
  minutoDemo += 1;
  const h = Math.floor(minutoDemo / 60) % 24;
  const m = minutoDemo % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
function selloDemo() {
  return `27/11 ${horaDemo()}`;
}

function toast(msg) {
  const box = $("#toasts");
  const el = document.createElement("div");
  el.className = "toast";
  el.innerHTML = msg;
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = "0"; el.style.transition = "opacity .3s"; }, 3400);
  setTimeout(() => el.remove(), 3800);
}

function estadoStock(stock, min) {
  if (stock <= 0) return { texto: "Agotada", clase: "pildora--mal", color: "var(--rojo)" };
  if (stock < min) return { texto: "Bajo mínimo", clase: "pildora--mal", color: "var(--rojo)" };
  if (stock < min * 1.4) return { texto: "Justo", clase: "pildora--alerta", color: "var(--ambar)" };
  return { texto: "OK", clase: "pildora--ok", color: "var(--lupulo)" };
}

function thumbCerveza(c) {
  return `<span class="thumb">${c.foto ? `<img src="${c.foto}" alt="">` : iniciales(c.nombre)}</span>`;
}

/* ---------------- navegación ---------------- */

function irVista(vista) {
  $$(".vista").forEach(v => v.classList.toggle("activa", v.dataset.vista === vista));
  $$("[data-vista]").forEach(b => {
    if (b.classList.contains("enlace-nav") || b.closest(".nav-movil")) {
      b.classList.toggle("activo", b.dataset.vista === vista);
    }
  });
  $("#titulo-vista").textContent = TITULOS[vista] || "";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

$$(".enlace-nav[data-vista], .nav-movil button[data-vista]").forEach(btn => {
  btn.addEventListener("click", () => irVista(btn.dataset.vista));
});

$$("[data-ir]").forEach(btn => {
  btn.addEventListener("click", () => irVista(btn.dataset.ir));
});

document.addEventListener("click", e => {
  const el = e.target.closest("[data-toast]");
  if (!el) return;
  e.preventDefault();
  toast(el.dataset.toast);
});

/* ---------------- fecha ---------------- */

(function fecha() {
  const d = new Date(2026, 11, 4);
  const txt = d.toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  $("#fecha-hoy").textContent = txt.charAt(0).toUpperCase() + txt.slice(1);
})();

/* ---------------- grifos ---------------- */

function pintarGrifos(contenedor, compacto) {
  contenedor.innerHTML = state.grifos.map(g => {
    const pct = Math.max(0, Math.min(100, (g.restante / g.cap) * 100));
    const color = pct < 15 ? "linear-gradient(180deg,#d8866f,#bf4530)" : "linear-gradient(180deg,var(--ambar-2),var(--cobre))";
    const vacio = g.restante <= 0;
    return `
      <article class="tarjeta grifo">
        <div class="grifo__cab">
          <b>Grifo ${g.n}</b>
          ${vacio ? '<span class="pildora pildora--alerta">Vacío</span>'
                  : `<span class="pildora ${pct < 20 ? "pildora--alerta" : "pildora--ok"}">${Math.round(pct)} %</span>`}
        </div>
        <h3>${g.nombre}</h3>
        <div class="grifo__keg"><i style="height:${pct}%;background:${color}"></i></div>
        <div class="grifo__pie">
          <span>${g.lote !== "—" ? g.lote : "sin barril"}</span>
          <b>${vacio ? "—" : num(g.restante) + " L"}</b>
        </div>
        ${compacto ? "" : `
          <div class="grifo__pie"><span>${g.fabrica}</span><span>${g.temp ? g.temp + " °C · " + g.abv + " %" : "—"}</span></div>
          <div class="grifo__pie" style="border-top:1px solid var(--linea);padding-top:.35rem">
            <span>${g.precios ? "Caña " + eur(g.precios.cana) : "Sin barril"}</span>
            <b>${g.precios ? "Pinta " + eur(g.precios.pinta) : ""}</b>
          </div>`}
      </article>`;
  }).join("");
}

pintarGrifos($("#grifos-resumen"), true);
pintarGrifos($("#grifos-completo"), false);

/* ---------------- alertas de stock ---------------- */

function listaAlertas() {
  return [
    ...state.cervezas.filter(c => c.uds < c.min).map(c => ({
      nombre: `${c.nombre} · ${c.formato}`,
      detalle: `${num(c.uds)} uds en stock · mínimo ${c.min}`,
      critico: c.uds === 0
    })),
    ...state.barra.filter(b => b.stock < b.min).map(b => ({
      nombre: b.nombre,
      detalle: `${num(b.stock)} ${b.unidad} · mínimo ${num(b.min)}`,
      critico: b.stock === 0
    }))
  ];
}

function pintarAlertas() {
  const alertas = listaAlertas();
  $("#badge-stock").textContent = alertas.length;
  $("#resumen-alertas").textContent = alertas.length;
  $("#alertas-resumen").innerHTML = alertas.map(a => `
    <div class="aviso">
      <span class="aviso__punto ${a.critico ? "aviso__punto--mal" : ""}"></span>
      <div style="flex:1"><b>${a.nombre}</b><span>${a.detalle}</span></div>
      <span class="pildora ${a.critico ? "pildora--mal" : "pildora--alerta"}">${a.critico ? "Agotada" : "Bajo mínimo"}</span>
    </div>`).join("");
}

/* ---------------- inventario ---------------- */

let filtroTipo = "todos";
let filtroFormato = "todos";
let busquedaCerveza = "";

function formatosDisponibles() {
  return [...new Set(state.cervezas.map(c => c.formato))];
}

function pintarStatsInventario() {
  const refs = new Set(state.cervezas.map(c => c.nombre)).size;
  const unidades = state.cervezas.filter(c => !esBarril(c)).reduce((a, c) => a + c.uds, 0);
  const barriles = state.cervezas.filter(esBarril).reduce((a, c) => a + c.uds, 0);
  const valor = state.cervezas.reduce((a, c) => a + c.uds * (c.pvp || c.coste), 0);
  const bajos = listaAlertas().length;

  $("#inv-referencias").textContent = refs;
  $("#inv-unidades").textContent = num(unidades);
  $("#inv-barriles").textContent = num(barriles);
  $("#inv-bajos").textContent = bajos;
  $("#inv-valor").textContent = `Valor: ${eur(valor)}`;
}

function pintarFiltros() {
  const tipos = ["todos", ...new Set(state.cervezas.map(c => c.tipo))];
  $("#filtros-tipo").innerHTML = tipos.map(t => `
    <button class="chip ${t === filtroTipo ? "activo" : ""}" data-tipo="${t}">
      ${t === "todos" ? "Todas" : t}
    </button>`).join("");

  const formats = ["todos", ...formatosDisponibles()];
  $("#filtro-formato").innerHTML = formats.map(f => `
    <option value="${f}" ${f === filtroFormato ? "selected" : ""}>
      ${f === "todos" ? "Todos los formatos" : f}
    </option>`).join("");
}

function cervezasFiltradas() {
  const q = busquedaCerveza.toLowerCase().trim();
  return state.cervezas.filter(c => {
    if (filtroTipo !== "todos" && c.tipo !== filtroTipo) return false;
    if (filtroFormato !== "todos" && c.formato !== filtroFormato) return false;
    if (q && !(c.nombre.toLowerCase().includes(q) || c.fabrica.toLowerCase().includes(q))) return false;
    return true;
  });
}

function pintarTablaCervezas() {
  const lista = cervezasFiltradas();
  $("#contador-cervezas").textContent = `${lista.length} de ${state.cervezas.length} fichas`;

  $("#tabla-cervezas").innerHTML = `<table class="tabla">
    <thead><tr><th>Cerveza</th><th>Tipo</th><th>Formato</th><th class="num">Uds</th><th class="num">Precio</th><th class="num">Mín.</th><th>Estado</th><th class="num">Acciones</th></tr></thead>
    <tbody>${lista.map(c => {
      const e = estadoStock(c.uds, c.min);
      const desc = c.desc ? (c.desc.length > 54 ? c.desc.slice(0, 54) + "…" : c.desc) : "Sin descripción";
      const grifo = esBarril(c) ? state.grifos.find(g => g.nombre === c.nombre && g.precios && g.restante > 0) : null;
      return `<tr>
        <td><div class="celda-prod">${thumbCerveza(c)}
          <div style="min-width:0"><div class="fuerte">${c.nombre}</div><div class="tenue">${c.fabrica} · ${desc}</div></div>
        </div></td>
        <td><span class="pildora">${c.tipo}</span></td>
        <td class="tenue">${c.formato}${grifo ? `<div style="color:var(--cobre);font-weight:600">Grifo ${grifo.n} · ${num(grifo.restante)} L</div>` : ""}</td>
        <td class="num"><b>${num(c.uds)}</b></td>
        <td class="num"><b>${c.pvp ? eur(c.pvp) : "—"}</b>${!c.pvp ? `<div class="tenue">coste ${eur(c.coste)}</div>` : ""}</td>
        <td class="num tenue">${c.min}</td>
        <td><span class="pildora ${e.clase}">${e.texto}</span></td>
        <td class="num">
          <span class="acciones-stock">
            <button type="button" class="btn-stock btn-stock--menos" data-baja="${c.id}" title="Descontar 1 unidad">−1</button>
            <button type="button" class="btn-stock btn-stock--mas" data-alta="${c.id}" title="Añadir 1 unidad">+1</button>
          </span>
        </td>
      </tr>`;
    }).join("") || `<tr><td colspan="8" class="tenue" style="text-align:center;padding:1.6rem">No hay cervezas con esos filtros.</td></tr>`}</tbody>
  </table>`;
}

/* ----- descontar / reponer desde la tabla ----- */

$("#tabla-cervezas").addEventListener("click", e => {
  const baja = e.target.closest("[data-baja]");
  const alta = e.target.closest("[data-alta]");
  if (!baja && !alta) return;

  const id = (baja && baja.dataset.baja) || (alta && alta.dataset.alta);
  const c = state.cervezas.find(x => x.id === id);
  if (!c) return;

  if (baja) {
    if (c.uds <= 0) {
      toast(`<b>${c.nombre}</b> ya está agotada.`);
      return;
    }
    c.uds -= 1;
    state.movimientos.unshift({
      fecha: selloDemo(), tipo: "Salida",
      articulo: `${c.nombre} · ${c.formato}`,
      cant: "−1 ud", resp: "Bea Calviño", nota: "Descuento rápido desde inventario"
    });
    toast(`1 ud de <b>${c.nombre}</b> (${c.formato}) descontada. Quedan <b>${c.uds}</b>.`);
  } else {
    c.uds += 1;
    state.movimientos.unshift({
      fecha: selloDemo(), tipo: "Entrada",
      articulo: `${c.nombre} · ${c.formato}`,
      cant: "+1 ud", resp: "Bea Calviño", nota: "Reposición rápida desde inventario"
    });
    toast(`1 ud de <b>${c.nombre}</b> (${c.formato}) repuesta. Hay <b>${c.uds}</b>.`);
  }

  refrescarInventario();
});

function pintarBarra() {
  $("#tabla-barra").innerHTML = `<table class="tabla">
    <thead><tr><th>Artículo</th><th>Ubicación</th><th class="num">Stock</th><th class="num">Mínimo</th><th>Estado</th></tr></thead>
    <tbody>${state.barra.map(b => {
      const e = estadoStock(b.stock, b.min);
      return `<tr>
        <td><div class="celda-prod"><span class="mini-ico">${iniciales(b.nombre)}</span><span class="fuerte">${b.nombre}</span></div></td>
        <td class="tenue">${b.ubicacion}</td>
        <td class="num"><b>${num(b.stock)} ${b.unidad}</b></td>
        <td class="num tenue">${num(b.min)} ${b.unidad}</td>
        <td><span class="pildora ${e.clase}">${e.texto}</span></td>
      </tr>`;
    }).join("")}</tbody></table>`;
}

function pintarMovimientos() {
  $("#tabla-movimientos").innerHTML = state.movimientos.slice(0, 8).map(m => {
    const clase = m.tipo === "Entrada" ? "pildora--ok" : m.tipo === "Merma" ? "pildora--mal" : m.tipo === "Ajuste" ? "pildora--alerta" : "pildora--info";
    return `<tr>
      <td class="tenue">${m.fecha}</td>
      <td><span class="pildora ${clase}">${m.tipo}</span></td>
      <td class="fuerte">${m.articulo}</td>
      <td class="num">${m.cant}</td>
      <td>${m.resp}</td>
      <td class="tenue">${m.nota}</td>
    </tr>`;
  }).join("");
}

/* ----- carga rápida ----- */

function nombresCerveza() {
  return [...new Set(state.cervezas.map(c => c.nombre))].sort((a, b) => a.localeCompare(b));
}

function formatosDe(nombre) {
  return [...new Set(state.cervezas.filter(c => c.nombre === nombre).map(c => c.formato))];
}

function skuDe(nombre, formato) {
  return state.cervezas.find(c => c.nombre === nombre && c.formato === formato);
}

function pintarCargaNombres() {
  const nombres = nombresCerveza();
  const actual = $("#q-cerveza").value;
  $("#q-cerveza").innerHTML = nombres.map(n => `<option value="${n}">${n}</option>`).join("");
  if (nombres.includes(actual)) $("#q-cerveza").value = actual;
  pintarCargaFormatos();
}

function pintarCargaFormatos() {
  const nombre = $("#q-cerveza").value;
  const formats = formatosDe(nombre);
  const actual = $("#q-formato").value;
  $("#q-formato").innerHTML = formats.map(f => `<option value="${f}">${f}</option>`).join("");
  if (formats.includes(actual)) $("#q-formato").value = actual;
  actualizarPrecioCarga();
}

function actualizarPrecioCarga() {
  const c = skuDe($("#q-cerveza").value, $("#q-formato").value);
  const barril = ($("#q-formato").value || "").startsWith("Barril");
  $("#q-pvp-label").textContent = barril ? "Coste (€)" : "PVP (€)";
  $("#q-pvp").value = c ? (barril ? c.coste : c.pvp) : "";
}

pintarCargaNombres();

$("#q-cerveza").addEventListener("change", pintarCargaFormatos);
$("#q-formato").addEventListener("change", actualizarPrecioCarga);

$("#form-carga").addEventListener("submit", e => {
  e.preventDefault();
  const nombre = $("#q-cerveza").value;
  const formato = $("#q-formato").value;
  const uds = Math.max(0, parseInt($("#q-uds").value, 10) || 0);
  const precio = parseFloat($("#q-pvp").value) || 0;

  if (!nombre || !formato || uds <= 0) {
    toast("Indica una cerveza, un formato y al menos una unidad.");
    return;
  }

  const barril = formato.startsWith("Barril");
  let sku = skuDe(nombre, formato);

  if (sku) {
    sku.uds += uds;
    if (precio > 0) {
      if (barril) sku.coste = precio;
      else sku.pvp = precio;
    }
  } else {
    const base = state.cervezas.find(c => c.nombre === nombre);
    state.cervezas.push({
      id: "c" + Date.now(),
      nombre, formato,
      tipo: base ? base.tipo : "Otra",
      fabrica: base ? base.fabrica : "Sin proveedor",
      uds,
      min: Math.max(2, Math.round(uds * 0.25)),
      pvp: barril ? 0 : precio,
      coste: barril ? precio : r2(precio * 0.55),
      desc: base ? base.desc : "",
      foto: base ? base.foto : null
    });
    toast(`Alta de <b>${nombre}</b> en ${formato.toLowerCase()} con ${uds} uds.`);
  }

  state.movimientos.unshift({
    fecha: selloDemo(), tipo: "Entrada",
    articulo: `${nombre} · ${formato}`,
    cant: `+${uds} uds`, resp: "Bea Calviño", nota: "Carga rápida de stock"
  });

  refrescarInventario();
  pintarCargaNombres();
  const actualizado = skuDe(nombre, formato);
  toast(`${uds} uds de <b>${nombre}</b> (${formato}) añadidas. Quedan <b>${actualizado ? actualizado.uds : uds}</b>.`);
});

function refrescarInventario() {
  pintarStatsInventario();
  pintarFiltros();
  pintarTablaCervezas();
  pintarBarra();
  pintarMovimientos();
  pintarAlertas();
  pintarBotellaSelect();
  pintarOpcionesMovimiento();
}

/* ----- filtros ----- */

$("#filtros-tipo").addEventListener("click", e => {
  const chip = e.target.closest("[data-tipo]");
  if (!chip) return;
  filtroTipo = chip.dataset.tipo;
  pintarFiltros();
  pintarTablaCervezas();
});

$("#filtro-formato").addEventListener("change", e => {
  filtroFormato = e.target.value;
  pintarTablaCervezas();
});

$("#busca-cerveza").addEventListener("input", e => {
  busquedaCerveza = e.target.value;
  pintarTablaCervezas();
});

/* ----- ficha / alta de cerveza ----- */

let fotoTemporal = null;

function abrirModalCerveza() {
  $("#form-cerveza").reset();
  $("#n-uds").value = 12;
  $("#n-pvp-label").textContent = "PVP (€)";
  fotoTemporal = null;
  const preview = $("#n-foto-preview");
  preview.style.display = "none";
  preview.removeAttribute("src");
  $("#modal-cerveza").classList.add("abierto");
}

$("#btn-nueva-cerveza").addEventListener("click", abrirModalCerveza);

$("#n-formato").addEventListener("change", e => {
  $("#n-pvp-label").textContent = e.target.value.startsWith("Barril") ? "Coste (€)" : "PVP (€)";
});

$("#n-foto").addEventListener("change", e => {
  const f = e.target.files[0];
  if (!f) return;
  fotoTemporal = URL.createObjectURL(f);
  const preview = $("#n-foto-preview");
  preview.src = fotoTemporal;
  preview.style.display = "block";
});

$("#form-cerveza").addEventListener("submit", e => {
  e.preventDefault();
  const nombre = $("#n-nombre").value.trim();
  const formato = $("#n-formato").value;
  const tipo = $("#n-tipo").value;
  const fabrica = $("#n-fabrica").value.trim() || "Sin proveedor";
  const uds = Math.max(0, parseInt($("#n-uds").value, 10) || 0);
  const precio = parseFloat($("#n-pvp").value) || 0;
  const desc = $("#n-desc").value.trim();
  const barril = formato.startsWith("Barril");
  const existente = skuDe(nombre, formato);

  if (!nombre) return;

  if (existente) {
    existente.uds += uds;
    existente.tipo = tipo;
    existente.fabrica = fabrica;
    if (desc) existente.desc = desc;
    if (fotoTemporal) existente.foto = fotoTemporal;
    if (precio > 0) barril ? (existente.coste = precio) : (existente.pvp = precio);
    toast(`<b>${nombre}</b> ya existía en ${formato.toLowerCase()}: sumadas ${uds} uds.`);
  } else {
    state.cervezas.push({
      id: "c" + Date.now(), nombre, tipo, fabrica, formato, uds,
      min: Math.max(2, Math.round(uds * 0.25)),
      pvp: barril ? 0 : precio,
      coste: barril ? precio : r2(precio * 0.55),
      desc,
      foto: fotoTemporal
    });
    toast(`<b>${nombre}</b> dada de alta en ${formato.toLowerCase()} con ${uds} uds.`);
  }

  state.movimientos.unshift({
    fecha: selloDemo(), tipo: "Entrada",
    articulo: `${nombre} · ${formato}`,
    cant: `+${uds} uds`, resp: "Bea Calviño", nota: "Alta de cerveza"
  });

  $("#modal-cerveza").classList.remove("abierto");
  refrescarInventario();
  pintarCargaNombres();
});

/* ---------------- consumos: grifos ---------------- */

function pintarSociosSelect() {
  $("#c-socio").innerHTML = state.socios.map(s =>
    `<option value="${s.num}" ${s.num === state.turno.socio ? "selected" : ""}>${s.nombre} · nº ${s.num}</option>`
  ).join("") + `<option value="invitado">Invitado / no socio · +0,50 €</option>`;
}

function pintarGrifosSelect() {
  $("#c-grifo").innerHTML = state.grifos
    .filter(g => g.restante > 0 && g.precios)
    .map(g => `<option value="${g.n}">${g.nombre} · grifo ${g.n} (${num(g.restante)} L)</option>`).join("");
  pintarFormatos();
}

function pintarFormatos() {
  const g = state.grifos.find(x => x.n === Number($("#c-grifo").value));
  const actual = $("#c-formato").value || "cana";
  if (!g || !g.precios) {
    $("#c-formato").innerHTML = "";
    actualizarNotaConsumo();
    return;
  }
  $("#c-formato").innerHTML = Object.entries(FORMATOS).map(([k, f]) =>
    `<option value="${k}" ${k === actual ? "selected" : ""}>${f.etiqueta} ${f.ml} ml · ${eur(g.precios[k])}</option>`
  ).join("");
  actualizarNotaConsumo();
}

function actualizarNotaConsumo() {
  const nota = $("#nota-turno");
  if (!nota) return;
  const g = state.grifos.find(x => x.n === Number($("#c-grifo").value));
  const fmt = $("#c-formato").value || "cana";
  const socioNum = $("#c-socio").value;
  const persona = state.socios.find(s => s.num === socioNum);
  const turno = state.socios.find(s => s.num === state.turno.socio);
  const base = g && g.precios ? g.precios[fmt] : 0;
  const nombreFmt = FORMATOS[fmt] ? FORMATOS[fmt].etiqueta : "";

  if (socioNum === "invitado") {
    nota.innerHTML = `Invitado sin carné: <b>${nombreFmt} + 0,50 €</b> = <b>${eur(base + state.recargoInvitado)}</b>. El pago va en efectivo.`;
  } else if (persona && persona.num === state.turno.socio) {
    nota.innerHTML = `Turno de barra de <b>${turno.nombre}</b>: <b>${nombreFmt} ${eur(base)} − ${state.turno.descuento} %</b> = <b>${eur(r2(base * (1 - state.turno.descuento / 100)))}</b>.`;
  } else {
    nota.innerHTML = `Precio de socio: <b>${nombreFmt} ${eur(base)}</b>. Los invitados pagan +0,50 €; quien abre el turno tiene −${state.turno.descuento} %.`;
  }
}

$("#c-grifo").addEventListener("change", pintarFormatos);
$("#c-formato").addEventListener("change", actualizarNotaConsumo);

$("#c-socio").addEventListener("change", e => {
  const invitado = e.target.value === "invitado";
  const pago = $("#c-pago");
  pago.querySelector('option[value="monedero"]').disabled = invitado;
  pago.querySelector('option[value="invitacion"]').disabled = invitado;
  if (invitado) pago.value = "efectivo";
  else if (pago.value === "efectivo") pago.value = "monedero";
  actualizarNotaConsumo();
});

pintarSociosSelect();
pintarGrifosSelect();

function pintarConsumos() {
  $("#tabla-consumos").innerHTML = state.consumos.map(c => {
    const extras = [
      c.dto ? `<span class="dto">−${c.dto} %</span>` : "",
      c.recargo ? `<span class="dto">+${eur(c.recargo)}</span>` : ""
    ].join("");
    return `<tr>
      <td class="tenue">${c.hora}</td>
      <td>${c.socio}</td>
      <td>${c.producto}</td>
      <td class="tenue">${c.formato}</td>
      <td class="num"><b>${eur(c.importe)}</b>${extras}</td>
      <td><span class="pildora ${c.pago === "Monedero" ? "pildora--ok" : "pildora--info"}">${c.pago}</span></td>
    </tr>`;
  }).join("");

  const total = state.consumos.reduce((a, c) => a + c.importe, 0);
  $("#total-hoy").textContent = `${state.consumos.length} consumiciones · ${eur(total)}`;

  const bea = state.socios.find(s => s.num === YO);
  if (bea && $("#resumen-monedero")) $("#resumen-monedero").textContent = eur(bea.monedero);
}

pintarConsumos();

$("#form-consumo").addEventListener("submit", e => {
  e.preventDefault();
  const socioNum = $("#c-socio").value;
  const grifoN = Number($("#c-grifo").value);
  const fmtKey = $("#c-formato").value;
  const pagoSel = $("#c-pago").value;
  const grifo = state.grifos.find(g => g.n === grifoN);
  const fmt = FORMATOS[fmtKey];

  if (!grifo || !fmt || !grifo.precios) {
    toast("Ese grifo no tiene barril conectado ahora mismo.");
    return;
  }

  const esInvitado = socioNum === "invitado";
  const socio = state.socios.find(s => s.num === socioNum);
  const base = grifo.precios[fmtKey];
  const dto = (!esInvitado && socioNum === state.turno.socio) ? state.turno.descuento : 0;
  const recargo = esInvitado ? state.recargoInvitado : 0;
  const importe = r2(base * (1 - dto / 100) + recargo);
  const litros = fmt.ml / 1000;

  if (grifo.restante < litros) {
    toast(`No queda suficiente ${grifo.nombre} en el grifo ${grifo.n}.`);
    return;
  }

  grifo.restante = r2(grifo.restante - litros);
  const pago = esInvitado ? "Efectivo" : (pagoSel === "monedero" ? "Monedero" : pagoSel === "efectivo" ? "Efectivo" : "Invitación");

  if (pago === "Monedero" && socio) {
    socio.monedero = r2(socio.monedero - importe);
    if (socio.monedero < 5) {
      setTimeout(() => toast(`Aviso: a ${socio.nombre.split(" ")[0]} le quedan ${eur(socio.monedero)} en el monedero.`), 700);
    }
  }

  state.consumos.unshift({
    hora: horaDemo(),
    socio: esInvitado ? "Invitado" : socio.nombre,
    invitado: esInvitado,
    producto: grifo.nombre,
    formato: fmt.etiqueta,
    importe, dto, recargo, pago
  });

  state.movimientos.unshift({
    fecha: selloDemo(), tipo: "Salida",
    articulo: `${grifo.nombre} · grifo ${grifo.n}`,
    cant: `−${fmt.ml} ml`, resp: "Bea Calviño",
    nota: `Consumo · ${esInvitado ? "invitado" : socio.nombre}`
  });

  pintarConsumos();
  pintarGrifos($("#grifos-resumen"), true);
  pintarGrifos($("#grifos-completo"), false);
  pintarGrifosSelect();
  pintarSocios();
  pintarMovimientos();
  refrescarInventario();

  const detalles = [
    dto ? `descuento de barra −${dto} %` : "",
    recargo ? `recargo de invitado +${eur(recargo)}` : ""
  ].filter(Boolean).join(" · ");

  toast(`${FORMATOS[fmtKey].etiqueta} de <b>${grifo.nombre}</b> · <b>${eur(importe)}</b>${detalles ? " (" + detalles + ")" : ""} · quedan ${num(grifo.restante)} L`);
});

/* ---------------- consumos: botellas compartidas ---------------- */

const participantes = new Set(["041"]);

function botellasDisponibles() {
  return state.cervezas.filter(c => !esBarril(c) && c.uds > 0).sort((a, b) => a.nombre.localeCompare(b.nombre));
}

function pintarBotellaSelect() {
  const botellas = botellasDisponibles();
  const select = $("#b-botella");
  if (!select) return;
  const actual = select.value;
  select.innerHTML = botellas.map(c =>
    `<option value="${c.id}">${c.nombre} · ${c.formato} · ${eur(c.pvp)} (${c.uds} uds)</option>`
  ).join("");
  if (botellas.some(c => c.id === actual)) select.value = actual;
  else {
    const preferida = botellas.find(c => c.nombre === "Saison da ría") || botellas[0];
    if (preferida) select.value = preferida.id;
  }
  actualizarSplit();
}

function botellaSeleccionada() {
  return state.cervezas.find(c => c.id === $("#b-botella").value);
}

function pintarParticipantes() {
  const cont = $("#b-participantes");
  if (!cont) return;
  const gente = [
    ...state.socios.map(s => ({ id: s.num, nombre: s.nombre, invitado: false })),
    { id: "invitado", nombre: "Invitado", invitado: true }
  ];

  cont.innerHTML = gente.map(p => `
    <button type="button" class="participante ${participantes.has(p.id) ? "sel" : ""} ${p.invitado ? "participante--invitado" : ""}" data-participante="${p.id}">
      <span class="avatar">${p.invitado ? "IN" : iniciales(p.nombre)}</span>
      ${p.nombre}
    </button>`).join("");
}

function actualizarSplit() {
  const b = botellaSeleccionada();
  const n = participantes.size;
  const precio = b ? b.pvp : 0;
  const per = n ? r2(precio / n) : 0;
  const hayInvitado = participantes.has("invitado");

  if ($("#b-precio")) $("#b-precio").textContent = b ? eur(precio) : "—";
  if ($("#b-cuenta")) $("#b-cuenta").textContent = `${n} seleccionado${n === 1 ? "" : "s"}`;

  const texto = $("#b-split-texto");
  if (!texto) return;
  if (!b) texto.innerHTML = "No hay botellas con stock.";
  else if (!n) texto.innerHTML = "Selecciona al menos un socio.";
  else if (n === 1) texto.innerHTML = `<b>${eur(precio)}</b> · 1 persona${hayInvitado ? " · invitado +0,50 €" : ""}`;
  else texto.innerHTML = `<b>${eur(precio)} ÷ ${n} = ${eur(per)}</b> por persona${hayInvitado ? " · el invitado paga +0,50 €" : ""}`;

  if ($("#b-precio")) $("#b-precio").textContent = b ? eur(precio) : "—";
}

$("#b-botella").addEventListener("change", actualizarSplit);

$("#b-participantes").addEventListener("click", e => {
  const btn = e.target.closest("[data-participante]");
  if (!btn) return;
  const id = btn.dataset.participante;
  if (participantes.has(id)) participantes.delete(id);
  else participantes.add(id);
  pintarParticipantes();
  actualizarSplit();
});

$("#form-botella").addEventListener("submit", e => {
  e.preventDefault();
  const b = botellaSeleccionada();
  if (!b) {
    toast("No hay botellas con stock.");
    return;
  }
  const ids = [...participantes];
  if (!ids.length) {
    toast("Elige al menos una persona para la botella.");
    return;
  }
  if (b.uds <= 0) {
    toast("Esa botella está agotada.");
    return;
  }

  const n = ids.length;
  const per = r2(b.pvp / n);
  const resto = r2(b.pvp - per * n);
  const pagoSel = $("#b-pago").value;
  const grupo = "g" + Date.now();
  const hora = horaDemo();

  ids.forEach((id, i) => {
    const esInvitado = id === "invitado";
    const socio = state.socios.find(s => s.num === id);
    const base = r2(per + (i === 0 ? resto : 0));
    const dto = (!esInvitado && id === state.turno.socio) ? state.turno.descuento : 0;
    const recargo = esInvitado ? state.recargoInvitado : 0;
    const importe = r2(base * (1 - dto / 100) + recargo);
    const pago = esInvitado ? "Efectivo" : (pagoSel === "monedero" ? "Monedero" : pagoSel === "efectivo" ? "Efectivo" : "Invitación");

    if (pago === "Monedero" && socio) socio.monedero = r2(socio.monedero - importe);

    state.consumos.unshift({
      hora, socio: esInvitado ? "Invitado" : socio.nombre, invitado: esInvitado,
      producto: `${b.nombre} · ${b.formato}`,
      formato: n > 1 ? `Botella ÷ ${n}` : "Botella",
      importe, dto, recargo, pago, grupo, compartida: n
    });
  });

  b.uds -= 1;
  state.movimientos.unshift({
    fecha: selloDemo(), tipo: "Salida",
    articulo: `${b.nombre} · ${b.formato}`,
    cant: "−1 ud", resp: "Bea Calviño",
    nota: n > 1 ? `Botella compartida entre ${n}` : "Venta de botella"
  });

  pintarConsumos();
  pintarSocios();
  refrescarInventario();
  pintarBotellaSelect();
  actualizarSplit();

  const extra = ids.includes(state.turno.socio) ? " · descuento de barra aplicado a Brais" : "";
  toast(`Botella de <b>${b.nombre}</b> · <b>${eur(b.pvp)}</b>${n > 1 ? ` ÷ ${n} = <b>${eur(per)}</b> por persona` : ""}${extra} · quedan <b>${b.uds}</b> uds`);
});

/* ----- pestañas de consumo ----- */

$("#tabs-consumo").addEventListener("click", e => {
  const chip = e.target.closest("[data-consumo]");
  if (!chip) return;
  $$("#tabs-consumo .chip").forEach(c => c.classList.toggle("activo", c === chip));
  const esGrifo = chip.dataset.consumo === "grifo";
  $("#panel-grifo").style.display = esGrifo ? "block" : "none";
  $("#panel-botella").style.display = esGrifo ? "none" : "block";
  if (!esGrifo) {
    pintarBotellaSelect();
    pintarParticipantes();
    actualizarSplit();
  }
});

pintarBotellaSelect();
pintarParticipantes();

/* ---------------- catas ---------------- */

function pintarCatas(filtro = "proximas") {
  $("#lista-catas").style.display = filtro === "proximas" ? "grid" : "none";
  $("#historial-catas").style.display = filtro === "pasadas" ? "block" : "none";
  if (filtro !== "proximas") return;

  $("#lista-catas").innerHTML = state.catas.map(c => `
    <article class="cata-fila">
      <div class="cata-fila__fecha"><b>${c.dia}</b><span>${c.mes}</span></div>
      <div>
        <h3>${c.titulo}</h3>
        <p>${c.hora} h · ${c.refs} · ${c.guia} · ${c.apuntados}/${c.plazas} plazas</p>
        <p class="tenue">${c.desc}</p>
      </div>
      <div style="display:grid;gap:.35rem;justify-items:end">
        <span class="pildora ${c.apuntada ? "pildora--ok" : "pildora--info"}">${c.apuntada ? "Apuntada" : "Plazas libres"}</span>
        <button class="btn ${c.apuntada ? "btn--fantasma" : "btn--tinta"} btn--s" data-cata="${c.id}">
          ${c.apuntada ? "Cancelar plaza" : "Apuntarme"}
        </button>
      </div>
    </article>`).join("");
}

$("#historial-catas").innerHTML = `
  <article class="tarjeta panel">
    <div class="panel__cab"><h2>Catas realizadas</h2><span>${state.historial.length} en 2026</span></div>
    <div class="tabla-wrap"><table class="tabla">
      <thead><tr><th>Fecha</th><th>Cata</th><th class="num">Asistentes</th><th class="num">Valoración</th><th>Material</th></tr></thead>
      <tbody>${state.historial.map(h => `<tr>
        <td class="tenue">${h.fecha}</td>
        <td class="fuerte">${h.titulo}</td>
        <td class="num">${h.asistentes}</td>
        <td class="num">${h.nota} / 5</td>
        <td><a href="#" class="tenue" data-toast="En producción: descarga del PDF de la cata." style="color:var(--cobre);font-weight:600">${h.material}</a></td>
      </tr>`).join("")}</tbody>
    </table></div>
  </article>`;

pintarCatas();

$("#filtros-catas").addEventListener("click", e => {
  const chip = e.target.closest(".chip");
  if (!chip) return;
  $("#filtros-catas").querySelectorAll(".chip").forEach(c => c.classList.toggle("activo", c === chip));
  pintarCatas(chip.dataset.filtro);
});

$("#lista-catas").addEventListener("click", e => {
  const btn = e.target.closest("[data-cata]");
  if (!btn) return;
  const cata = state.catas.find(c => c.id === Number(btn.dataset.cata));
  if (!cata) return;

  if (cata.apuntada) {
    cata.apuntada = false;
    cata.apuntados--;
    toast(`Plaza liberada en “${cata.titulo}”.`);
  } else if (cata.apuntados >= cata.plazas) {
    toast("Cata completa. Se ha añadido a la lista de espera.");
    return;
  } else {
    cata.apuntada = true;
    cata.apuntados++;
    toast(`Apuntada a “${cata.titulo}”. Te enviamos la ficha por correo.`);
  }
  pintarCatas();
  actualizarContadorCatas();
});

function actualizarContadorCatas() {
  const n = state.catas.filter(c => c.apuntada).length;
  $('.enlace-nav[data-vista="catas"] .contador').textContent = n;
  $('.vista[data-vista="resumen"] .stat:nth-child(3) b').textContent = n;
}

/* ---------------- turnos de barra ---------------- */

function turnosFuturos() {
  return state.turnos.filter(t => t.fecha >= HOY);
}

function pintarTurnos() {
  const futuros = turnosFuturos();

  $("#lista-turnos").innerHTML = futuros.map(t => {
    const socio = state.socios.find(s => s.num === t.socioNum);
    const esMio = t.socioNum === YO;
    const esHoy = t.fecha === HOY;
    const libre = !t.socioNum;
    const diaNum = Number(t.fecha.slice(8));

    let estado;
    let accion = "";

    if (t.fijo) {
      estado = `<span class="pildora">Fijo</span>`;
    } else if (esHoy) {
      estado = `<span class="pildora pildora--ok">Hoy · abierto</span>`;
    } else if (libre) {
      estado = `<span class="pildora pildora--info">Libre</span>`;
      accion = `<button class="btn btn--tinta btn--s" data-turno="${t.fecha}">Apuntarme</button>`;
    } else if (esMio) {
      estado = `<span class="pildora pildora--ok">Apuntada</span>`;
      accion = `<button class="btn btn--fantasma btn--s" data-turno="${t.fecha}">Cancelar</button>`;
    } else {
      estado = `<span class="pildora pildora--ok">Cubierto</span>`;
    }

    const nombre = t.fijo ? "Mauri" : (socio ? socio.nombre : "Plaza libre");
    const detalle = t.fijo
      ? "Jueves fijo · abre y cierra"
      : esHoy
        ? "Abrió a las 18:40 · descuento activo"
        : libre
          ? "Puedes apuntarte"
          : "Abre y cierra la barra";

    return `<article class="turno-fila ${esHoy ? "turno-fila--hoy" : ""}">
      <div class="turno-fila__fecha"><b>${diaNum}</b><span>${t.dia} · ${t.mes}</span></div>
      <div class="turno-fila__quien">
        <b>${nombre}</b>
        <span>${detalle}${t.nota ? " · " + t.nota : ""}</span>
      </div>
      ${estado}
      ${accion}
    </article>`;
  }).join("");

  $("#turnos-resumen").innerHTML = futuros.slice(0, 3).map(t => {
    const socio = state.socios.find(s => s.num === t.socioNum);
    const nombre = t.fijo ? "Mauri" : (socio ? socio.nombre : "Plaza libre");
    const esMio = t.socioNum === YO;
    const esHoy = t.fecha === HOY;
    const etiqueta = t.fijo ? "Fijo" : esHoy ? "Hoy" : esMio ? "Tú" : t.socioNum ? "Cubierto" : "Libre";
    const clase = !t.socioNum || t.fijo ? "pildora--info" : "pildora--ok";
    return `<div class="turno-mini">
      <span>${t.dia} ${Number(t.fecha.slice(8))}</span>
      <b>${nombre}</b>
      <span class="pildora ${clase}">${etiqueta}</span>
    </div>`;
  }).join("");
}

$("#lista-turnos").addEventListener("click", e => {
  const btn = e.target.closest("[data-turno]");
  if (!btn) return;
  const turno = state.turnos.find(t => t.fecha === btn.dataset.turno);
  if (!turno || turno.fijo) return;

  if (turno.socioNum === YO) {
    turno.socioNum = null;
    toast("Turno liberado. Avisa en el grupo para que lo cubra otra persona.");
  } else if (!turno.socioNum) {
    turno.socioNum = YO;
    toast(`Apuntada al turno del ${turno.dia} ${Number(turno.fecha.slice(8))}. Abres y cierras; tu consumición tiene −50 %.`);
  } else {
    toast("Ese turno ya está cubierto.");
    return;
  }
  pintarTurnos();
});

function abrirAgenda(tab) {
  $$("#tabs-agenda .chip").forEach(c => c.classList.toggle("activo", c.dataset.agenda === tab));
  $("#panel-catas-agenda").style.display = tab === "catas" ? "grid" : "none";
  $("#panel-turnos").style.display = tab === "turnos" ? "block" : "none";
  if (tab === "turnos") pintarTurnos();
}

$("#tabs-agenda").addEventListener("click", e => {
  const chip = e.target.closest("[data-agenda]");
  if (chip) abrirAgenda(chip.dataset.agenda);
});

document.addEventListener("click", e => {
  const btn = e.target.closest("[data-agenda-ir]");
  if (!btn) return;
  irVista("catas");
  abrirAgenda(btn.dataset.agendaIr);
});

/* ---------------- votaciones ---------------- */

function pintarVotaciones() {
  const abiertas = state.votaciones.filter(v => v.estado === "abierta");
  const cerradas = state.votaciones.filter(v => v.estado === "cerrada");
  const votos = abiertas.reduce((a, v) => a + v.opciones.reduce((x, o) => x + o.votos, 0), 0);

  $("#stat-abiertas").textContent = abiertas.length;
  $("#stat-votos").textContent = votos;
  $("#stat-participacion").textContent = Math.round((votos / 87) * 100) + " %";
  $("#stat-cerradas").textContent = cerradas.length;

  const badge = $("#badge-votos");
  const pendientes = abiertas.filter(v => !v.miVoto).length;
  badge.textContent = pendientes;
  badge.style.display = pendientes ? "" : "none";

  $("#lista-votaciones").innerHTML = state.votaciones.map(v => {
    const abierta = v.estado === "abierta";
    const total = v.opciones.reduce((a, o) => a + o.votos, 0);
    const max = Math.max(...v.opciones.map(o => o.votos));

    return `<article class="tarjeta votacion">
      <div class="votacion__top">
        <div style="min-width:0;flex:1">
          <span class="pildora ${abierta ? "pildora--ok" : ""}">${abierta ? "Abierta" : "Cerrada"}</span>
          <h2>${v.pregunta}</h2>
          <p>${v.detalle}</p>
        </div>
        <div class="votacion__cierre">${abierta ? "Cierra" : "Cerrada"}<br><b>${v.cierra}</b></div>
      </div>
      <div class="opciones">
        ${v.opciones.map(o => {
          const pct = total ? Math.round((o.votos / total) * 100) : 0;
          const sel = v.miVoto === o.id;
          const ganadora = !abierta && o.votos === max;
          return `<button type="button" class="opcion ${sel ? "sel" : ""} ${ganadora ? "ganadora" : ""}"
            data-voto="${o.id}" data-votacion="${v.id}" ${abierta ? "" : "disabled"}>
            <span class="opcion__cab"><b>${o.texto}</b><span>${o.votos} votos · ${pct} %</span></span>
            <span class="barra"><i style="width:${pct}%"></i></span>
            ${sel ? '<span class="opcion__marca">Tu voto</span>' : ganadora ? '<span class="opcion__marca">Opción ganadora</span>' : ""}
          </button>`;
        }).join("")}
      </div>
      <div class="votacion__pie">
        <span><b>${total}</b> votos emitidos${abierta ? " · puedes cambiar tu voto hasta el cierre" : ""}</span>
        <span>${abierta ? "Resultados en directo" : "Resultado final"}</span>
      </div>
    </article>`;
  }).join("");
  pintarResumenVoto();
}

function pintarResumenVoto() {
  const cont = $("#votacion-resumen");
  if (!cont) return;
  const v = state.votaciones.find(x => x.estado === "abierta");
  if (!v) {
    cont.innerHTML = `<p class="tenue" style="font-size:.82rem">No hay votaciones abiertas ahora mismo.</p>`;
    return;
  }
  const total = v.opciones.reduce((a, o) => a + o.votos, 0);
  const top = [...v.opciones].sort((a, b) => b.votos - a.votos)[0];
  const pct = total ? Math.round((top.votos / total) * 100) : 0;

  cont.innerHTML = `
    <div style="display:grid;gap:.55rem">
      <b style="font-family:var(--display);font-size:1.02rem;font-weight:600;line-height:1.25">${v.pregunta}</b>
      <div style="display:flex;justify-content:space-between;gap:1rem;font-size:.78rem"><span>${top.texto}</span><b>${pct} %</b></div>
      <span class="barra" style="background:rgba(23,18,16,.08)"><i style="width:${pct}%;background:var(--ambar)"></i></span>
      <span style="font-size:.72rem;color:var(--gris)">${total} votos · cierra el ${v.cierra}</span>
      <span class="pildora ${v.miVoto ? "pildora--ok" : "pildora--alerta"}" style="justify-self:start">${v.miVoto ? "Ya has votado" : "Te queda por votar"}</span>
    </div>`;
}

$("#lista-votaciones").addEventListener("click", e => {
  const btn = e.target.closest("[data-voto]");
  if (!btn || btn.disabled) return;
  const votacion = state.votaciones.find(v => v.id === Number(btn.dataset.votacion));
  if (!votacion || votacion.estado !== "abierta") return;

  const opcionId = btn.dataset.voto;
  if (votacion.miVoto === opcionId) {
    toast("Ya tienes ese voto. Puedes cambiarlo eligiendo otra opción.");
    return;
  }

  const anterior = votacion.opciones.find(o => o.id === votacion.miVoto);
  if (anterior) anterior.votos = Math.max(0, anterior.votos - 1);
  const nueva = votacion.opciones.find(o => o.id === opcionId);
  nueva.votos += 1;
  votacion.miVoto = opcionId;

  pintarVotaciones();
  toast(`Voto registrado: <b>${nueva.texto}</b>. Puedes cambiarlo hasta el ${votacion.cierra}.`);
});

pintarVotaciones();

/* ---------------- documentos ---------------- */

function pintarDocs(cont, docs) {
  cont.innerHTML = docs.map(d => `
    <a class="doc" href="#" data-toast="Prototipo: el archivo «${d.nombre}» se descargaría aquí.">
      <span class="doc__ico">${d.tipo}</span>
      <div style="min-width:0"><b>${d.nombre}</b><span>${d.meta}</span></div>
      <span class="pildora">Abrir</span>
    </a>`).join("");
}

pintarDocs($("#docs-junta"), state.docsJunta);
pintarDocs($("#docs-elab"), state.docsElab);

$("#busca-doc").addEventListener("input", e => {
  const q = e.target.value.toLowerCase().trim();
  const filtra = docs => docs.filter(d => d.nombre.toLowerCase().includes(q));
  pintarDocs($("#docs-junta"), filtra(state.docsJunta));
  pintarDocs($("#docs-elab"), filtra(state.docsElab));
});

/* ---------------- socios ---------------- */

function pintarSocios(filtro = "") {
  const q = filtro.toLowerCase().trim();
  const lista = state.socios.filter(s =>
    !q || s.nombre.toLowerCase().includes(q) || s.num.includes(q) || s.rol.toLowerCase().includes(q)
  );

  $("#tabla-socios").innerHTML = lista.map(s => {
    const clase = s.cuota === "Pagada" ? "pildora--ok" : "pildora--alerta";
    const color = s.monedero < 5 ? "color:var(--rojo)" : "";
    return `<tr>
      <td class="tenue">${s.num}</td>
      <td><div class="celda-prod"><span class="avatar" style="width:28px;height:28px;font-size:.6rem">${iniciales(s.nombre)}</span><span class="fuerte">${s.nombre}</span></div></td>
      <td class="tenue">${s.rol}</td>
      <td class="tenue">${s.alta.split("-").reverse().join("/")}</td>
      <td><span class="pildora ${clase}">${s.cuota}</span></td>
      <td class="num" style="${color}"><b>${eur(s.monedero)}</b></td>
    </tr>`;
  }).join("") || `<tr><td colspan="6" class="tenue" style="text-align:center;padding:1.6rem">Sin resultados para “${filtro}”.</td></tr>`;

  $("#contador-socios").textContent = `${lista.length} de ${state.socios.length} socios`;
}

pintarSocios();

$("#busca-socio").addEventListener("input", e => pintarSocios(e.target.value));

$("#busqueda-global").addEventListener("keydown", e => {
  if (e.key !== "Enter") return;
  e.preventDefault();
  const q = e.target.value;
  irVista("socios");
  $("#busca-socio").value = q;
  pintarSocios(q);
});

/* ---------------- modales ---------------- */

function cerrarModales() {
  $$(".modal-fondo").forEach(m => m.classList.remove("abierto"));
}

document.addEventListener("click", e => {
  if (e.target.closest("[data-abrir-modal]")) {
    abrirModalMovimiento();
  }
  if (e.target.closest("[data-cerrar-modal]")) {
    cerrarModales();
  }
  if (e.target.classList.contains("modal-fondo")) {
    e.target.classList.remove("abierto");
  }
});

addEventListener("keydown", e => { if (e.key === "Escape") cerrarModales(); });

/* ----- movimiento de stock ----- */

function opcionesInventario() {
  return [
    ...state.cervezas.map(c => ({ key: "c:" + c.id, label: `${c.nombre} · ${c.formato}`, tipo: "cerveza", id: c.id })),
    ...state.barra.map(b => ({ key: "b:" + b.id, label: b.nombre, tipo: "barra", id: b.id }))
  ];
}

function pintarOpcionesMovimiento() {
  const select = $("#m-art");
  if (!select) return;
  const opciones = opcionesInventario();
  const actual = select.value;
  select.innerHTML = opciones.map(o => `<option value="${o.key}">${o.label}</option>`).join("");
  if (opciones.some(o => o.key === actual)) select.value = actual;
  select.dataset.opciones = JSON.stringify(opciones);
}

function abrirModalMovimiento() {
  pintarOpcionesMovimiento();
  $("#m-nota").value = "";
  $("#m-cant").value = 1;
  $("#modal").classList.add("abierto");
}

$("#form-movimiento").addEventListener("submit", e => {
  e.preventDefault();
  const tipoKey = $("#m-tipo").value;
  const opciones = JSON.parse($("#m-art").dataset.opciones || "[]");
  const op = opciones.find(o => o.key === $("#m-art").value);
  const cant = Number($("#m-cant").value) || 0;
  const resp = $("#m-resp").value;
  const nota = $("#m-nota").value.trim() || "Sin nota";
  if (!op || cant <= 0) return;

  const tipo = { entrada: "Entrada", salida: "Salida", ajuste: "Ajuste", merma: "Merma" }[tipoKey];
  const item = op.tipo === "cerveza"
    ? state.cervezas.find(c => c.id === op.id)
    : state.barra.find(b => b.id === op.id);
  if (!item) return;

  const campo = op.tipo === "cerveza" ? "uds" : "stock";
  if (tipoKey === "entrada") item[campo] += cant;
  else if (tipoKey === "ajuste") item[campo] = cant;
  else item[campo] = Math.max(0, item[campo] - cant);

  state.movimientos.unshift({
    fecha: selloDemo(), tipo,
    articulo: op.label,
    cant: tipoKey === "entrada" ? `+${num(cant)}` : tipoKey === "ajuste" ? `= ${num(cant)}` : `−${num(cant)}`,
    resp, nota
  });

  cerrarModales();
  refrescarInventario();
  toast(`Movimiento de ${tipo.toLowerCase()} registrado: ${op.label}.`);
});

/* ---------------- login y demo ---------------- */

$("#form-login").addEventListener("submit", e => {
  e.preventDefault();
  $("#login").classList.add("oculto");
  toast("Bienvenida, Bea. Sesión iniciada en modo demostración.");
});

$("#btn-salir").addEventListener("click", () => {
  $("#login").classList.remove("oculto");
});

const paramsDemo = new URLSearchParams(location.search);
if (paramsDemo.has("demo")) $("#login").classList.add("oculto");
const vistaDemo = paramsDemo.get("vista");
if (vistaDemo && TITULOS[vistaDemo]) irVista(vistaDemo);
const agendaDemo = paramsDemo.get("agenda");
if (agendaDemo) {
  irVista("catas");
  abrirAgenda(agendaDemo);
}

/* ---------------- etiquetas para tablas en móvil ---------------- */

function etiquetarTablas() {
  $$("table.tabla").forEach(tabla => {
    const cabeceras = $$("thead th", tabla).map(th => th.textContent.trim());
    if (!cabeceras.length) return;
    $$("tbody tr", tabla).forEach(fila => {
      $$("td", fila).forEach((celda, i) => {
        if (cabeceras[i]) celda.dataset.label = cabeceras[i];
      });
    });
  });
}

new MutationObserver(etiquetarTablas).observe($(".contenido"), { childList: true, subtree: true });

/* ---------------- inicialización ---------------- */

pintarStatsInventario();
pintarFiltros();
pintarTablaCervezas();
pintarBarra();
pintarMovimientos();
pintarAlertas();
pintarTurnos();
pintarCargaNombres();
pintarBotellaSelect();
actualizarNotaConsumo();
etiquetarTablas();

/* ---------------- PWA ---------------- */

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
