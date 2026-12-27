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
import { ModalCerrar } from "./ModalCerrar";
import {
  SOCIOS,
  abrirSesion,
  anotarConsumo,
  cerrarSesion,
  cobrarSocio,
  crearSesionDemo,
  crearSesionVacia,
  deshacerUltimo,
  esApertura,
  horaCorta,
  nombreSocio,
  resumenSesion,
  resumenSocio,
  type Bebida,
  type SesionBarra,
} from "./model";
import { cargarSesion, guardarSesion } from "./storage";

const SERIF = Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" });

function leerConsulta(): {
  demo: boolean;
  socio: string | null;
  cerrar: boolean;
  resumen: boolean;
} {
  if (Platform.OS !== "web" || typeof window === "undefined") {
    return { demo: false, socio: null, cerrar: false, resumen: false };
  }

  const params = new URLSearchParams(window.location.search);
  const demoParam = params.get("demo");
  const vista = params.get("vista");
  return {
    demo: demoParam === "1" || demoParam === "",
    socio: params.get("socio"),
    cerrar: vista === "cerrar",
    resumen: vista === "resumen",
  };
}

export function BarraApp() {
  const insets = useSafeAreaInsets();
  const [consulta] = useState(leerConsulta);
  const esDemo = consulta.demo;

  const [sesion, setSesion] = useState<SesionBarra>(() => {
    if (!esDemo) return crearSesionVacia();
    const demo = crearSesionDemo();
    return consulta.resumen ? cerrarSesion(demo) : demo;
  });
  const [socioAbiertoId, setSocioAbiertoId] = useState<string | null>(() => {
    if (!esDemo || consulta.resumen) return null;
    const inicial = consulta.socio;
    return inicial && SOCIOS.some((s) => s.id === inicial) ? inicial : null;
  });
  const [openerId, setOpenerId] = useState("bea");
  const [cargada, setCargada] = useState(esDemo);
  const [cerrando, setCerrando] = useState(esDemo && consulta.cerrar);

  useEffect(() => {
    if (esDemo) return;

    let activo = true;
    cargarSesion().then((guardada) => {
      if (!activo) return;
      if (guardada) setSesion(guardada);
      setCargada(true);
    });

    return () => {
      activo = false;
    };
  }, [esDemo]);

  useEffect(() => {
    if (!cargada || esDemo) return;
    void guardarSesion(sesion);
  }, [sesion, cargada, esDemo]);

  const resumen = useMemo(() => resumenSesion(sesion), [sesion]);

  function abrir() {
    const socio = SOCIOS.find((s) => s.id === openerId) ?? SOCIOS[0];
    if (!socio) return;
    setSesion(abrirSesion(socio.id));
    setSocioAbiertoId(null);
    setCerrando(false);
  }

  function anotar(bebida: Bebida) {
    if (!socioAbiertoId) return;
    setSesion((actual) => anotarConsumo(actual, socioAbiertoId, bebida));
  }

  function deshacer() {
    if (!socioAbiertoId) return;
    setSesion((actual) => deshacerUltimo(actual, socioAbiertoId));
  }

  function cobrar() {
    if (!socioAbiertoId) return;
    setSesion((actual) => cobrarSocio(actual, socioAbiertoId));
  }

  function confirmarCierre() {
    setSesion((actual) => cerrarSesion(actual));
    setSocioAbiertoId(null);
    setCerrando(false);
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

  const socioAbierto = socioAbiertoId
    ? SOCIOS.find((s) => s.id === socioAbiertoId) ?? null
    : null;
  const sociosConDeuda = SOCIOS.filter(
    (s) => resumenSocio(sesion, s.id).pendiente > 0
  ).length;

  const contenidoCerrado = (
    <>
      <View>
        <Text style={estilos.eyebrow}>BARRA CERRADA</Text>
        <Text style={estilos.titulo}>¿Abrimos?</Text>
        <Text style={estilos.intro}>
          Abre la barra al llegar al local. Después solo tienes que tocar a un socio y
          anotar lo que está bebiendo.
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
            <Text style={estilos.resumenEtiqueta}>Cobrado</Text>
            <Text style={[estilos.resumenValor, estilos.verde]}>
              {formatMoney(resumen.cobrado)}
            </Text>
          </View>
          <View style={estilos.resumenFila}>
            <Text style={estilos.resumenEtiqueta}>Quedó pendiente</Text>
            <Text
              style={[
                estilos.resumenValor,
                resumen.pendiente > 0 && estilos.rojo,
              ]}
            >
              {formatMoney(resumen.pendiente)}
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
        <Text style={estilos.heroEtiqueta}>POR COBRAR</Text>
        <Text style={estilos.heroImporte} accessibilityLiveRegion="polite">
          {formatMoney(resumen.pendiente)}
        </Text>
        <View style={estilos.heroFila}>
          <View>
            <Text style={estilos.heroMiniEtiqueta}>COBRADO</Text>
            <Text style={estilos.heroMiniValor}>{formatMoney(resumen.cobrado)}</Text>
          </View>
          <View>
            <Text style={estilos.heroMiniEtiqueta}>CONSUMICIONES</Text>
            <Text style={estilos.heroMiniValor}>{resumen.consumiciones}</Text>
          </View>
          <View>
            <Text style={estilos.heroMiniEtiqueta}>CON DEUDA</Text>
            <Text style={estilos.heroMiniValor}>
              {sociosConDeuda} / {SOCIOS.length}
            </Text>
          </View>
        </View>
      </View>

      <Text style={estilos.heroAyuda}>
        Toca un socio para anotar lo que está bebiendo.
      </Text>

      <View style={estilos.listaCab}>
        <Text style={estilos.seccion}>SOCIOS</Text>
        <Text style={estilos.listaAyuda}>Toca para anotar o cobrar</Text>
      </View>

      <View style={estilos.listaSocios}>
        {SOCIOS.map((socio) => {
          const suyo = resumenSocio(sesion, socio.id);
          const apertura = esApertura(sesion, socio.id);
          const debe = suyo.pendiente > 0;

          const sub = debe
            ? suyo.texto
            : suyo.pagado > 0
              ? "Ya pagó · al día"
              : "Sin consumos";

          const etiqueta = debe
            ? `${socio.nombre}, debe ${formatMoney(suyo.pendiente)}. Toca para anotar`
            : `${socio.nombre}, sin deuda. Toca para anotar`;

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
                <Text style={estilos.socioSub} numberOfLines={1}>
                  {sub}
                </Text>
              </View>
              <View style={estilos.socioDerecha}>
                {debe ? (
                  <Text style={estilos.socioImporte}>{formatMoney(suyo.pendiente)}</Text>
                ) : (
                  <Text style={estilos.socioAlDia}>
                    {suyo.pagado > 0 ? "Pagado" : "Al día"}
                  </Text>
                )}
                <Text style={estilos.socioAnotar}>anotar +</Text>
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

          {sesion.abierta ? (
            <View style={estilos.cabeceraDer}>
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
            </View>
          ) : (
            <View style={estilos.demoPill}>
              <Text style={estilos.demoPillTexto}>DEMO</Text>
            </View>
          )}
        </View>

        <ScrollView
          style={estilos.scroll}
          contentContainerStyle={[
            estilos.contenido,
            { paddingBottom: insets.bottom + 30 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {sesion.abierta ? contenidoAbierto : contenidoCerrado}
        </ScrollView>
      </View>

      {socioAbierto && (
        <HojaSocio
          socio={socioAbierto}
          sesion={sesion}
          onCerrar={() => setSocioAbiertoId(null)}
          onAnotar={anotar}
          onDeshacer={deshacer}
          onCobrar={cobrar}
        />
      )}

      <ModalCerrar
        visible={cerrando}
        pendiente={resumen.pendiente}
        cobrado={resumen.cobrado}
        onSeguir={() => setCerrando(false)}
        onCerrar={confirmarCierre}
      />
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
    paddingHorizontal: 20,
    paddingBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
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
    gap: 7,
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
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  cerrarBtnTexto: {
    color: colors.crema,
    fontSize: 10.5,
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
  scroll: {
    flex: 1,
  },
  contenido: {
    paddingHorizontal: 18,
    paddingTop: 18,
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
  socioDerecha: {
    alignItems: "flex-end",
  },
  socioImporte: {
    color: colors.tinta,
    fontSize: 14.5,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  socioAlDia: {
    color: colors.lupulo,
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
