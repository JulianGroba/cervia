import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { formatMoney, roundMoney } from "@cervia/core";
import { colors } from "@cervia/ui";
import { Avatar } from "./Avatar";
import {
  SOCIOS,
  esApertura,
  resumenSocio,
  totalLinea,
  type Saldos,
  type SesionBarra,
} from "./model";

export function MiCuenta({
  socioId,
  sesion,
  saldos,
  aviso,
  onElegir,
  onAceptar,
  onCambiar,
}: {
  socioId: string | null;
  sesion: SesionBarra;
  saldos: Saldos;
  aviso: string | null;
  onElegir: (socioId: string) => void;
  onAceptar: () => void;
  onCambiar: () => void;
}) {
  const socio = socioId ? SOCIOS.find((s) => s.id === socioId) ?? null : null;

  if (!socio) {
    return (
      <View style={estilos.bloque}>
        <View>
          <Text style={estilos.eyebrow}>TU CUENTA</Text>
          <Text style={estilos.titulo}>¿Quién eres?</Text>
          <Text style={estilos.intro}>
            Elige tu nombre para ver tu saldo, aceptar lo que te ha anotado la barra y ver lo
            que te queda en la cuenta.
          </Text>
        </View>

        <View style={estilos.lista}>
          {SOCIOS.map((s) => (
            <Pressable
              key={s.id}
              onPress={() => onElegir(s.id)}
              accessibilityRole="button"
              accessibilityLabel={`Entrar en la cuenta de ${s.nombre}`}
              style={({ pressed }) => [estilos.opcion, pressed && estilos.pulsado]}
            >
              <Avatar socio={s} tamano={38} />
              <View style={estilos.opcionTexto}>
                <Text style={estilos.nombre}>{s.nombre}</Text>
                <Text style={estilos.sub}>
                  Saldo {formatMoney(saldos[s.id] ?? s.saldoInicial)}
                </Text>
              </View>
              <Text style={estilos.flecha}>›</Text>
            </Pressable>
          ))}
        </View>

        <Text style={estilos.pie}>
          En la app real cada socio entra con su usuario. En esta demo eliges tu nombre para
          ver tu cuenta como si fuera tu móvil.
        </Text>
      </View>
    );
  }

  const r = resumenSocio(sesion, saldos, socio.id);
  const pendientes = sesion.consumos.filter(
    (c) => c.socioId === socio.id && !c.aceptado
  );
  const aceptados = sesion.consumos.filter(
    (c) => c.socioId === socio.id && c.aceptado
  );
  const saldoDespues = roundMoney(r.saldo - r.porAceptar);
  const apertura = esApertura(sesion, socio.id);

  return (
    <View style={estilos.bloque}>
      <View style={estilos.cabecera}>
        <Avatar socio={socio} tamano={42} />
        <View style={estilos.cabeceraTexto}>
          <Text style={estilos.eyebrow}>TU CUENTA</Text>
          <Text style={estilos.cabNombre}>{socio.nombre}</Text>
        </View>
        <Pressable
          onPress={onCambiar}
          accessibilityRole="button"
          style={({ pressed }) => [estilos.cambiar, pressed && estilos.pulsado]}
        >
          <Text style={estilos.cambiarTexto}>Cambiar</Text>
        </Pressable>
      </View>

      <View style={estilos.saldo}>
        <Text style={estilos.saldoEtiqueta}>SALDO EN TU CUENTA</Text>
        <Text
          style={[estilos.saldoImporte, r.saldo < 0 && estilos.saldoNegativo]}
          accessibilityLiveRegion="polite"
        >
          {formatMoney(r.saldo)}
        </Text>
        <View style={estilos.saldoFila}>
          <Text style={estilos.saldoMini}>
            Aceptado en esta barra: {formatMoney(r.aceptado)}
          </Text>
          {r.porAceptar > 0 && (
            <Text style={estilos.saldoMiniAmbar}>
              Por aceptar: {formatMoney(r.porAceptar)}
            </Text>
          )}
        </View>
      </View>

      {aviso && (
        <Text style={estilos.aviso} accessibilityLiveRegion="polite">
          {aviso}
        </Text>
      )}

      <Text style={estilos.seccion}>PENDIENTE DE ACEPTAR</Text>
      {pendientes.length > 0 ? (
        <>
          <Text style={estilos.ayuda}>
            La barra te ha anotado esto. Acéptalo para que se descuente de tu saldo.
          </Text>
          <View style={estilos.lineas}>
            {pendientes.map((linea) => (
              <View key={linea.id} style={estilos.linea}>
                <View style={estilos.lineaInfo}>
                  <Text style={estilos.lineaNombre}>
                    {linea.cantidad}× {linea.nombre}
                  </Text>
                  {apertura && (
                    <Text style={estilos.lineaDetalle}>−50 % por abrir la barra</Text>
                  )}
                </View>
                <Text style={estilos.lineaImporte}>
                  {formatMoney(totalLinea(linea, sesion.abiertaPor))}
                </Text>
              </View>
            ))}
          </View>
          <Text style={[estilos.saldoDespues, saldoDespues < 0 && estilos.rojo]}>
            Tu saldo quedará en {formatMoney(saldoDespues)}.
          </Text>
          <Pressable
            onPress={onAceptar}
            accessibilityRole="button"
            accessibilityLabel={`Aceptar y descontar ${formatMoney(r.porAceptar)}`}
            style={({ pressed }) => [estilos.aceptar, pressed && estilos.pulsado]}
          >
            <Text style={estilos.aceptarTexto}>
              Aceptar y descontar {formatMoney(r.porAceptar)}
            </Text>
          </Pressable>
        </>
      ) : (
        <Text style={estilos.vacio}>Nada pendiente de aceptar. Tu saldo está al día.</Text>
      )}

      <Text style={estilos.seccion}>CONSUMOS ACEPTADOS EN ESTA BARRA</Text>
      {aceptados.length > 0 ? (
        <View style={estilos.lineas}>
          {aceptados.map((linea) => (
            <View key={linea.id} style={estilos.linea}>
              <View style={estilos.lineaInfo}>
                <Text style={estilos.lineaNombre}>
                  {linea.cantidad}× {linea.nombre}
                </Text>
                {apertura && (
                  <Text style={estilos.lineaDetalle}>−50 % por abrir la barra</Text>
                )}
              </View>
              <Text style={estilos.lineaImporte}>
                {formatMoney(totalLinea(linea, sesion.abiertaPor))}
              </Text>
            </View>
          ))}
          <View style={estilos.totalFila}>
            <Text style={estilos.totalLabel}>Total aceptado</Text>
            <Text style={estilos.totalValor}>{formatMoney(r.aceptado)}</Text>
          </View>
        </View>
      ) : (
        <Text style={estilos.vacio}>
          Todavía no has aceptado consumos en esta barra.
        </Text>
      )}

      <Text style={estilos.pie}>
        El que abre la barra anota; tú aceptas. Lo aceptado se descuenta de tu saldo.
      </Text>
    </View>
  );
}

const SERIF = Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" });

const estilos = StyleSheet.create({
  bloque: {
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
    fontSize: 32,
    lineHeight: 37,
  },
  intro: {
    color: colors.gris,
    fontSize: 13,
    lineHeight: 19.5,
    marginTop: 6,
  },
  lista: {
    gap: 7,
  },
  opcion: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: colors.crema,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 62,
  },
  opcionTexto: {
    flex: 1,
    minWidth: 0,
  },
  nombre: {
    color: colors.tinta,
    fontSize: 13.5,
    fontWeight: "700",
  },
  sub: {
    color: colors.gris,
    fontSize: 10.5,
    marginTop: 2,
  },
  flecha: {
    color: colors.cobre,
    fontSize: 20,
    fontWeight: "700",
  },
  cabecera: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  cabeceraTexto: {
    flex: 1,
    minWidth: 0,
  },
  cabNombre: {
    color: colors.tinta,
    fontFamily: SERIF,
    fontSize: 22,
    lineHeight: 26,
  },
  cambiar: {
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  cambiarTexto: {
    color: colors.tinta,
    fontSize: 10.5,
    fontWeight: "700",
  },
  saldo: {
    backgroundColor: colors.tinta,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  saldoEtiqueta: {
    color: colors.ambar,
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  saldoImporte: {
    color: colors.crema,
    fontFamily: SERIF,
    fontSize: 40,
    lineHeight: 46,
    marginTop: 2,
    fontVariant: ["tabular-nums"],
  },
  saldoNegativo: {
    color: "#ffb4a4",
  },
  saldoFila: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 3,
    rowGap: 2,
    marginTop: 8,
  },
  saldoMini: {
    color: "rgba(255, 243, 220, 0.55)",
    fontSize: 10,
    lineHeight: 14,
  },
  saldoMiniAmbar: {
    color: colors.ambar2,
    fontSize: 10,
    fontWeight: "700",
    lineHeight: 14,
    marginLeft: 10,
  },
  aviso: {
    backgroundColor: "rgba(111, 140, 78, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(111, 140, 78, 0.35)",
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 9,
    color: "#3f5a2c",
    fontSize: 11.5,
    fontWeight: "600",
    lineHeight: 16,
  },
  seccion: {
    color: colors.cobre,
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 1.4,
    marginTop: 4,
  },
  ayuda: {
    color: colors.gris,
    fontSize: 11.5,
    lineHeight: 16,
    marginTop: -4,
  },
  lineas: {
    backgroundColor: colors.crema,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 13,
    paddingHorizontal: 12,
  },
  linea: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(23, 18, 16, 0.07)",
  },
  lineaInfo: {
    flex: 1,
  },
  lineaNombre: {
    color: colors.tinta,
    fontSize: 12.5,
    fontWeight: "700",
  },
  lineaDetalle: {
    color: colors.cobre,
    fontSize: 9.5,
    marginTop: 1,
  },
  lineaImporte: {
    color: colors.tinta,
    fontSize: 12.5,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  totalFila: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
  },
  totalLabel: {
    color: colors.gris,
    fontSize: 11,
    fontWeight: "700",
  },
  totalValor: {
    color: colors.tinta,
    fontSize: 13.5,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
  },
  saldoDespues: {
    color: colors.gris,
    fontSize: 11,
    marginTop: -4,
  },
  rojo: {
    color: colors.rojo,
    fontWeight: "700",
  },
  aceptar: {
    backgroundColor: colors.ambar,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
  },
  aceptarTexto: {
    color: colors.tinta,
    fontSize: 14,
    fontWeight: "800",
  },
  vacio: {
    color: colors.gris,
    fontSize: 12,
    lineHeight: 17,
    backgroundColor: colors.crema,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  pie: {
    color: colors.gris2,
    fontSize: 9.5,
    lineHeight: 14,
    textAlign: "center",
    marginTop: 4,
  },
  pulsado: {
    opacity: 0.82,
  },
});
