import { useEffect, useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatMoney } from "@cervia/core";
import { colors } from "@cervia/ui";
import { Avatar } from "./Avatar";
import { HojaSocio } from "./HojaSocio";
import { MiCuenta } from "./MiCuenta";
import { ModalCerrar } from "./ModalCerrar";
import { ModalPrecios } from "./ModalPrecios";
import {
  SOCIOS,
  abrirSesion,
  aceptarConsumos,
  anotarConsumo,
  cerrarSesion,
  crearEstadoDemo,
  crearPreciosDefecto,
  crearSesionVacia,
  deshacerUltimo,
  esApertura,
  horaCorta,
  nombreSocio,
  resumenSesion,
  resumenSocio,
  saldosIniciales,
  type Bebida,
  type EstadoBarra,
  type PreciosBarra,
  type Saldos,
  type SesionBarra,
} from "./model";
import { cargarEstado, guardarEstado } from "./storage";

const SERIF = Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" });

type Vista = "barra" | "cuenta";

function leerConsulta(): {
  demo: boolean;
  socio: string | null;
  cerrar: boolean;
  resumen: boolean;
  cuenta: boolean;
  precios: boolean;
  manual: string | null;
} {
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return {
      demo: false,
      socio: null,
      cerrar: false,
      resumen: false,
      cuenta: false,
      precios: false,
      manual: null,
    };
  }

  const params = new URLSearchParams(window.location.search);
  const demoParam = params.get("demo");
  const vista = params.get("vista");

  return {
    demo: demoParam === "1" || demoParam === "",
    socio: params.get("socio"),
    cerrar: vista === "cerrar",
    resumen: vista === "resumen",
    cuenta: vista === "cuenta",
    precios: vista === "precios",
    manual: params.get("manual"),
  };
}

export function BarraApp() {
  const insets = useSafeAreaInsets();
  const [consulta] = useState(leerConsulta);
  const esDemo = consulta.demo;

  const [inicial] = useState<EstadoBarra | null>(() =>
    esDemo ? crearEstadoDemo() : null
  );

  const [sesion, setSesion] = useState<SesionBarra>(() => {
    if (!inicial) return crearSesionVacia();
    return consulta.resumen ? cerrarSesion(inicial.sesion) : inicial.sesion;
  });
  const [saldos, setSaldos] = useState<Saldos>(() =>
    inicial ? inicial.saldos : saldosIniciales()
  );
  const [precios, setPrecios] = useState<PreciosBarra>(() =>
    inicial ? inicial.precios : crearPreciosDefecto()
  );

  const [vista, setVista] = useState<Vista>(() => (consulta.cuenta ? "cuenta" : "barra"));
  const [miSocioId, setMiSocioId] = useState<string | null>(() => {
    const inicialSocio = consulta.socio;
    return consulta.cuenta &&
      inicialSocio &&
      SOCIOS.some((s) => s.id === inicialSocio)
      ? inicialSocio
      : null;
  });
  const [socioAbiertoId, setSocioAbiertoId] = useState<string | null>(() => {
    if (!esDemo || consulta.resumen || consulta.cuenta) return null;
    const inicialSocio = consulta.socio;
    return inicialSocio && SOCIOS.some((s) => s.id === inicialSocio)
      ? inicialSocio
      : null;
  });
  const [openerId, setOpenerId] = useState("bea");
  const [cargada, setCargada] = useState(esDemo);
  const [cerrando, setCerrando] = useState(esDemo && consulta.cerrar);
  const [preciosAbiertos, setPreciosAbiertos] = useState(esDemo && consulta.precios);
  const [avisoCuenta, setAvisoCuenta] = useState<string | null>(null);

  useEffect(() => {
    if (esDemo) return;

    let activo = true;
    cargarEstado().then((estado) => {
      if (!activo) return;
      if (estado) {
        setSesion(estado.sesion);
        setSaldos(estado.saldos);
        setPrecios(estado.precios);
      }
      setCargada(true);
    });

    return () => {
      activo = false;
    };
  }, [esDemo]);

  useEffect(() => {
    if (!cargada || esDemo) return;
    void guardarEstado({ sesion, saldos, precios });
  }, [sesion, saldos, precios, cargada, esDemo]);

  const resumen = useMemo(() => resumenSesion(sesion), [sesion]);

  const socioAbierto = socioAbiertoId
    ? SOCIOS.find((s) => s.id === socioAbiertoId) ?? null
    : null;
  const pendientesSocios = SOCIOS.filter(
    (s) => resumenSocio(sesion, saldos, s.id).porAceptar > 0
  ).length;

  function abrir() {
    const socio = SOCIOS.find((s) => s.id === openerId) ?? SOCIOS[0];
    if (!socio) return;
    setSesion(abrirSesion(socio.id));
    setSocioAbiertoId(null);
    setCerrando(false);
    setVista("barra");
    setAvisoCuenta(null);
  }

  function anotar(bebida: Bebida) {
    if (!socioAbiertoId) return;
    setSesion((actual) => anotarConsumo(actual, socioAbiertoId, bebida));
  }

  function deshacer() {
    if (!socioAbiertoId) return;
    setSesion((actual) => deshacerUltimo(actual, socioAbiertoId));
  }

  function aceptar(socioId: string) {
    const resultado = aceptarConsumos(sesion, saldos, socioId);
    if (resultado.importe <= 0) return;
    setSesion(resultado.sesion);
    setSaldos(resultado.saldos);
    setAvisoCuenta(
      `Aceptado. Se han descontado ${formatMoney(resultado.importe)} de tu saldo.`
    );
  }

  function pasarACuenta(socioId: string) {
    setSocioAbiertoId(null);
    setVista("cuenta");
    setMiSocioId(socioId);
    setAvisoCuenta(null);
  }

  function confirmarCierre() {
    setSesion((actual) => cerrarSesion(actual));
    setSocioAbiertoId(null);
    setCerrando(false);
    setVista("barra");
    setAvisoCuenta(null);
  }

  function cambiarVista(nueva: Vista) {
    setVista(nueva);
    setAvisoCuenta(null);
    if (nueva === "barra") setSocioAbiertoId(null);
  }

  if (!cargada) {
    return (
      <View style={estilos.raiz}>
        <StatusBar style="light" />
        <View style={[estilos.telefono, estilos.splash]}>
          <Text style={estilos.splashMarca}>CERVIA</Text>
          <Text style={estilos.splashSub}>Cargando barra…</Text>
        </View>
      </View>
    );
  }

  const contenidoCerrado = (
    <>
      <View>
        <Text style={estilos.eyebrow}>BARRA CERRADA</Text>
        <Text style={estilos.titulo}>¿Abrimos?</Text>
        <Text style={estilos.intro}>
          Abre la barra al llegar al local. Después toca a cada socio y anota lo que bebe:
          lo acepta en «Mi cuenta» y se descuenta de su saldo.
        </Text>
      </View>

      <View style={estilos.tarjeta}>
        <View>
          <Text style={estilos.tarjetaTitulo}>¿Quién abre?</Text>
          <Text style={estilos.tarjetaSub}>
            Quien abre tiene −50 % en sus consumiciones.
          </Text>
        </View>

        <View style={estilos.sociosGrid} accessibilityRole="radiogroup">
          {SOCIOS.map((socio) => {
            const activo = openerId === socio.id;
            return (
              <Pressable
                key={socio.id}
                onPress={() => setOpenerId(socio.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected: activo }}
                accessibilityLabel={`Abre ${socio.nombre}`}
                style={({ pressed }) => [
                  estilos.opcion,
                  activo && estilos.opcionActiva,
                  pressed && estilos.pulsado,
                ]}
              >
                <Avatar socio={socio} tamano={28} />
                <Text
                  style={[estilos.opcionTexto, activo && estilos.opcionTextoActivo]}
                  numberOfLines={1}
                >
                  {socio.nombre}
                </Text>
                {activo && (
                  <View style={estilos.check}>
                    <Text style={estilos.checkTexto}>✓</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>

        <Pressable
          onPress={abrir}
          accessibilityRole="button"
          style={({ pressed }) => [estilos.primario, pressed && estilos.pulsado]}
        >
          <Text style={estilos.primarioTexto}>Abrir barra</Text>
        </Pressable>
      </View>

      {sesion.consumos.length > 0 && (
        <View style={estilos.tarjeta}>
          <Text style={estilos.tarjetaTitulo}>Última barra</Text>
          <View style={estilos.resumenFila}>
            <Text style={estilos.resumenEtiqueta}>Consumido</Text>
            <Text style={estilos.resumenValor}>{formatMoney(resumen.total)}</Text>
          </View>
          <View style={estilos.resumenFila}>
            <Text style={estilos.resumenEtiqueta}>Aceptado</Text>
            <Text style={[estilos.resumenValor, estilos.verde]}>
              {formatMoney(resumen.aceptado)}
            </Text>
          </View>
          <View style={estilos.resumenFila}>
            <Text style={estilos.resumenEtiqueta}>Sin aceptar</Text>
            <Text
              style={[
                estilos.resumenValor,
                resumen.porAceptar > 0 && estilos.rojo,
              ]}
            >
              {formatMoney(resumen.porAceptar)}
            </Text>
          </View>
        </View>
      )}

      <Text style={estilos.pie}>
        Demo local · los datos se guardan solo en este dispositivo.
      </Text>
    </>
  );

  const contenidoAbierto = (
    <>
      <View style={estilos.abiertaFila}>
        <View style={estilos.punto} />
        <Text style={estilos.abiertaLineaTexto}>
          Abierta por{" "}
          <Text style={estilos.negrita}>{nombreSocio(sesion.abiertaPor)}</Text>
          {sesion.abiertaEn ? ` · ${horaCorta(sesion.abiertaEn)}` : ""}
        </Text>
      </View>

      <View style={estilos.hero}>
        <Text style={estilos.heroEtiqueta}>POR ACEPTAR</Text>
        <Text style={estilos.heroImporte} accessibilityLiveRegion="polite">
          {formatMoney(resumen.porAceptar)}
        </Text>
        <View style={estilos.heroFila}>
          <View>
            <Text style={estilos.heroMiniEtiqueta}>ACEPTADO</Text>
            <Text style={estilos.heroMiniValor}>{formatMoney(resumen.aceptado)}</Text>
          </View>
          <View>
            <Text style={estilos.heroMiniEtiqueta}>CONSUMICIONES</Text>
            <Text style={estilos.heroMiniValor}>{resumen.consumiciones}</Text>
          </View>
          <View>
            <Text style={estilos.heroMiniEtiqueta}>PENDIENTES</Text>
            <Text style={estilos.heroMiniValor}>
              {pendientesSocios} / {SOCIOS.length}
            </Text>
          </View>
        </View>
      </View>

      <Text style={estilos.heroAyuda}>
        Toca un socio para anotar lo que bebe. Cada socio lo acepta en «Mi cuenta» y se
        descuenta de su saldo.
      </Text>

      <View style={estilos.listaCab}>
        <Text style={estilos.seccion}>SOCIOS</Text>
        <Text style={estilos.listaAyuda}>Toca para anotar o ver su cuenta</Text>
      </View>

      <View style={estilos.listaSocios}>
        {SOCIOS.map((socio) => {
          const suyo = resumenSocio(sesion, saldos, socio.id);
          const apertura = esApertura(sesion, socio.id);
          const pendiente = suyo.porAceptar > 0;

          const sub = `Saldo ${formatMoney(suyo.saldo)}${
            pendiente
              ? ` · ${suyo.consumicionesPorAceptar} por aceptar`
              : suyo.aceptado > 0
                ? " · al día"
                : ""
          }`;

          const etiqueta = `${socio.nombre}, saldo ${formatMoney(suyo.saldo)}${
            pendiente
              ? `, ${formatMoney(suyo.porAceptar)} por aceptar`
              : ", sin consumos pendientes"
          }. Toca para anotar o ver su cuenta.`;

          return (
            <Pressable
              key={socio.id}
              onPress={() => setSocioAbiertoId(socio.id)}
              accessibilityRole="button"
              accessibilityLabel={etiqueta}
              style={({ pressed }) => [
                estilos.socioFila,
                pressed && estilos.socioFilaPulsada,
              ]}
            >
              <Avatar socio={socio} tamano={42} />
              <View style={estilos.socioInfo}>
                <View style={estilos.socioNombreFila}>
                  <Text style={estilos.socioNombre} numberOfLines={1}>
                    {socio.nombre}
                  </Text>
                  {apertura && (
                    <View style={estilos.abrePill}>
                      <Text style={estilos.abrePillTexto}>ABRE −50 %</Text>
                    </View>
                  )}
                </View>
                <Text
                  style={[estilos.socioSub, suyo.saldo < 0 && estilos.socioSubRojo]}
                  numberOfLines={1}
                >
                  {sub}
                </Text>
              </View>
              <View style={estilos.socioDerecha}>
                {pendiente ? (
                  <>
                    <Text style={estilos.socioImporte}>
                      {formatMoney(suyo.porAceptar)}
                    </Text>
                    <Text style={estilos.socioAnotar}>por aceptar</Text>
                  </>
                ) : (
                  <>
                    <Text
                      style={
                        suyo.aceptado > 0 ? estilos.socioAlDia : estilos.socioSin
                      }
                    >
                      {suyo.aceptado > 0 ? "Al día" : "Sin consumos"}
                    </Text>
                    <Text style={estilos.socioAnotar}>anotar +</Text>
                  </>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>

      <Text style={estilos.pie}>Demo local · sin Supabase</Text>
    </>
  );

  return (
    <View style={estilos.raiz}>
      <StatusBar style="light" />

      <View style={estilos.telefono}>
        <View style={[estilos.cabecera, { paddingTop: insets.top + 14 }]}>
          <View>
            <Text style={estilos.marca}>CERVIA</Text>
            <Text style={estilos.marcaSub}>Barra · socios</Text>
          </View>

          <View style={estilos.cabeceraDer}>
            <Pressable
              onPress={() => setPreciosAbiertos(true)}
              accessibilityRole="button"
              accessibilityLabel="Configurar precios"
              style={({ pressed }) => [estilos.cerrarBtn, pressed && estilos.pulsado]}
            >
              <Text style={estilos.cerrarBtnTexto}>Precios</Text>
            </Pressable>
            {sesion.abierta ? (
              <>
                <View style={estilos.abiertaPill}>
                  <View style={estilos.punto} />
                  <Text style={estilos.abiertaPillTexto}>ABIERTA</Text>
                </View>
                <Pressable
                  onPress={() => setCerrando(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Cerrar barra"
                  style={({ pressed }) => [estilos.cerrarBtn, pressed && estilos.pulsado]}
                >
                  <Text style={estilos.cerrarBtnTexto}>Cerrar</Text>
                </Pressable>
              </>
            ) : (
              <View style={estilos.demoPill}>
                <Text style={estilos.demoPillTexto}>DEMO</Text>
              </View>
            )}
          </View>
        </View>

        <View style={estilos.tabs}>
          <Pressable
            onPress={() => cambiarVista("barra")}
            accessibilityRole="tab"
            accessibilityState={{ selected: vista === "barra" }}
            style={[estilos.tab, vista === "barra" && estilos.tabActiva]}
          >
            <Text
              style={[estilos.tabTexto, vista === "barra" && estilos.tabTextoActivo]}
            >
              Barra
            </Text>
          </Pressable>
          <Pressable
            onPress={() => cambiarVista("cuenta")}
            accessibilityRole="tab"
            accessibilityState={{ selected: vista === "cuenta" }}
            style={[estilos.tab, vista === "cuenta" && estilos.tabActiva]}
          >
            <Text
              style={[estilos.tabTexto, vista === "cuenta" && estilos.tabTextoActivo]}
            >
              Mi cuenta
            </Text>
          </Pressable>
        </View>

        <ScrollView
          style={estilos.scroll}
          contentContainerStyle={[
            estilos.contenido,
            { paddingBottom: insets.bottom + 30 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {vista === "cuenta" ? (
            <MiCuenta
              socioId={miSocioId}
              sesion={sesion}
              saldos={saldos}
              aviso={avisoCuenta}
              onElegir={(socioId) => {
                setMiSocioId(socioId);
                setAvisoCuenta(null);
              }}
              onAceptar={() => {
                if (miSocioId) aceptar(miSocioId);
              }}
              onCambiar={() => {
                setMiSocioId(null);
                setAvisoCuenta(null);
              }}
            />
          ) : sesion.abierta ? (
            contenidoAbierto
          ) : (
            contenidoCerrado
          )}
        </ScrollView>
      </View>

      {socioAbierto && (
        <HojaSocio
          socio={socioAbierto}
          sesion={sesion}
          saldos={saldos}
          precios={precios}
          manualInicial={consulta.manual}
          onCerrar={() => setSocioAbiertoId(null)}
          onAnotar={anotar}
          onDeshacer={deshacer}
          onPasarACuenta={() => pasarACuenta(socioAbierto.id)}
        />
      )}

      <ModalCerrar
        visible={cerrando}
        porAceptar={resumen.porAceptar}
        aceptado={resumen.aceptado}
        onSeguir={() => setCerrando(false)}
        onCerrar={confirmarCierre}
      />

      {preciosAbiertos && (
        <ModalPrecios
          precios={precios}
          onCerrar={() => setPreciosAbiertos(false)}
          onGuardar={(nuevos) => {
            setPrecios(nuevos);
            setPreciosAbiertos(false);
          }}
        />
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: {
    flex: 1,
    backgroundColor: "#0f0c0a",
    alignItems: "center",
  },
  telefono: {
    flex: 1,
    width: "100%",
    maxWidth: 480,
    backgroundColor: colors.papel,
    overflow: "hidden",
  },
  splash: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tinta,
  },
  splashMarca: {
    color: colors.ambar,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 5,
  },
  splashSub: {
    color: "rgba(255, 253, 248, 0.55)",
    fontSize: 10.5,
    letterSpacing: 1.2,
    marginTop: 6,
  },
  cabecera: {
    backgroundColor: colors.tinta,
    paddingHorizontal: 16,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  marca: {
    color: colors.ambar,
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 4,
  },
  marcaSub: {
    color: "rgba(255, 253, 248, 0.55)",
    fontSize: 8.5,
    fontWeight: "700",
    letterSpacing: 1.5,
    textTransform: "uppercase",
    marginTop: 2,
  },
  cabeceraDer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  abiertaPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: "rgba(111, 140, 78, 0.5)",
    backgroundColor: "rgba(111, 140, 78, 0.18)",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  punto: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#9cc27a",
  },
  abiertaPillTexto: {
    color: "#d3e6be",
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.1,
  },
  cerrarBtn: {
    borderWidth: 1,
    borderColor: "rgba(255, 253, 248, 0.25)",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  cerrarBtnTexto: {
    color: colors.crema,
    fontSize: 10,
    fontWeight: "700",
  },
  demoPill: {
    borderWidth: 1,
    borderColor: "rgba(227, 161, 40, 0.4)",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  demoPillTexto: {
    color: colors.ambar,
    fontSize: 8,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  tabs: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 4,
    backgroundColor: colors.papel,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: "rgba(23, 18, 16, 0.06)",
  },
  tabActiva: {
    backgroundColor: colors.tinta,
  },
  tabTexto: {
    color: colors.gris,
    fontSize: 12,
    fontWeight: "700",
  },
  tabTextoActivo: {
    color: colors.crema,
  },
  scroll: {
    flex: 1,
  },
  contenido: {
    paddingHorizontal: 18,
    paddingTop: 14,
    gap: 12,
  },
  eyebrow: {
    color: colors.cobre,
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  titulo: {
    color: colors.tinta,
    fontFamily: SERIF,
    fontSize: 33,
    lineHeight: 38,
  },
  intro: {
    color: colors.gris,
    fontSize: 13,
    lineHeight: 19.5,
    marginTop: 6,
  },
  tarjeta: {
    backgroundColor: colors.crema,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  tarjetaTitulo: {
    color: colors.tinta,
    fontSize: 14.5,
    fontWeight: "700",
  },
  tarjetaSub: {
    color: colors.gris,
    fontSize: 11,
    lineHeight: 15.5,
    marginTop: 2,
  },
  sociosGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 7,
  },
  opcion: {
    flexBasis: "47%",
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    minHeight: 42,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 12,
    backgroundColor: colors.papel,
  },
  opcionActiva: {
    backgroundColor: colors.tinta,
    borderColor: colors.tinta,
  },
  opcionTexto: {
    flex: 1,
    color: colors.tinta,
    fontSize: 11.5,
    fontWeight: "600",
  },
  opcionTextoActivo: {
    color: colors.crema,
  },
  check: {
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: colors.ambar,
    alignItems: "center",
    justifyContent: "center",
  },
  checkTexto: {
    color: colors.tinta,
    fontSize: 10,
    fontWeight: "800",
    lineHeight: 12,
  },
  primario: {
    backgroundColor: colors.ambar,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 2,
  },
  primarioTexto: {
    color: colors.tinta,
    fontSize: 14,
    fontWeight: "800",
  },
  resumenFila: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 2,
  },
  resumenEtiqueta: {
    color: colors.gris,
    fontSize: 12,
  },
  resumenValor: {
    color: colors.tinta,
    fontSize: 13,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  verde: {
    color: colors.lupulo,
  },
  rojo: {
    color: colors.rojo,
  },
  pie: {
    color: colors.gris2,
    fontSize: 9.5,
    lineHeight: 14,
    textAlign: "center",
    marginTop: 4,
  },
  abiertaFila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  abiertaLineaTexto: {
    color: colors.gris,
    fontSize: 11.5,
  },
  negrita: {
    color: colors.tinta,
    fontWeight: "700",
  },
  hero: {
    backgroundColor: colors.tinta,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 14,
  },
  heroEtiqueta: {
    color: colors.ambar,
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  heroImporte: {
    color: colors.crema,
    fontFamily: SERIF,
    fontSize: 40,
    lineHeight: 46,
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  heroFila: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255, 253, 248, 0.12)",
  },
  heroMiniEtiqueta: {
    color: "rgba(255, 253, 248, 0.45)",
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 1.1,
  },
  heroMiniValor: {
    color: colors.crema,
    fontSize: 13,
    fontWeight: "600",
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  heroAyuda: {
    color: colors.gris,
    fontSize: 11,
    lineHeight: 15.5,
    marginTop: -4,
  },
  listaCab: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "baseline",
    marginTop: 2,
  },
  seccion: {
    color: colors.cobre,
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  listaAyuda: {
    color: colors.gris2,
    fontSize: 10,
  },
  listaSocios: {
    gap: 7,
  },
  socioFila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.crema,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 64,
  },
  socioFilaPulsada: {
    opacity: 0.82,
  },
  socioInfo: {
    flex: 1,
    minWidth: 0,
  },
  socioNombreFila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexWrap: "wrap",
  },
  socioNombre: {
    color: colors.tinta,
    fontSize: 13.5,
    fontWeight: "700",
    flexShrink: 1,
  },
  abrePill: {
    backgroundColor: "rgba(227, 161, 40, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(227, 161, 40, 0.45)",
    borderRadius: 999,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
  },
  abrePillTexto: {
    color: "#7a5200",
    fontSize: 7.5,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  socioSub: {
    color: colors.gris,
    fontSize: 10.5,
    marginTop: 2,
  },
  socioSubRojo: {
    color: colors.rojo,
    fontWeight: "700",
  },
  socioDerecha: {
    alignItems: "flex-end",
  },
  socioImporte: {
    color: colors.tinta,
    fontSize: 14,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  socioAlDia: {
    color: colors.lupulo,
    fontSize: 10.5,
    fontWeight: "700",
  },
  socioSin: {
    color: colors.gris2,
    fontSize: 10.5,
    fontWeight: "700",
  },
  socioAnotar: {
    color: colors.cobre,
    fontSize: 9,
    fontWeight: "700",
    marginTop: 2,
  },
  pulsado: {
    opacity: 0.82,
  },
});
