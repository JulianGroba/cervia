import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { formatMoney } from "@cervia/core";
import { colors } from "@cervia/ui";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "./Avatar";
import {
  BEBIDAS,
  esApertura,
  precioParaSocio,
  resumenSocio,
  totalLinea,
  type Bebida,
  type SesionBarra,
  type Socio,
} from "./model";

export function HojaSocio({
  socio,
  sesion,
  onCerrar,
  onAnotar,
  onDeshacer,
  onCobrar,
}: {
  socio: Socio;
  sesion: SesionBarra;
  onCerrar: () => void;
  onAnotar: (bebida: Bebida) => void;
  onDeshacer: () => void;
  onCobrar: () => void;
}) {
  const insets = useSafeAreaInsets();
  const apertura = esApertura(sesion, socio.id);
  const resumen = resumenSocio(sesion, socio.id);
  const lineas = sesion.consumos.filter(
    (consumo) => consumo.socioId === socio.id && !consumo.pagado
  );

  const etiqueta =
    resumen.pendiente > 0
      ? "DEBE AHORA"
      : resumen.pagado > 0
        ? "AL DÍA"
        : "SIN CONSUMOS";

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      onRequestClose={onCerrar}
      statusBarTranslucent
    >
      <View style={estilos.fondo}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onCerrar}
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
        />

        <View style={[estilos.hoja, { paddingBottom: insets.bottom + 14 }]}>
          <View style={estilos.asa} />

          <ScrollView
            contentContainerStyle={estilos.contenido}
            showsVerticalScrollIndicator={false}
          >
            <View style={estilos.cabecera}>
              <Avatar socio={socio} tamano={46} />
              <View style={estilos.cabeceraTexto}>
                <Text style={estilos.nombre}>{socio.nombre}</Text>
                <Text style={[estilos.sub, apertura && estilos.subApertura]}>
                  {apertura
                    ? "Abre la barra · −50 % en sus consumiciones"
                    : "Toca una bebida para anotarla"}
                </Text>
              </View>
              <Pressable
                onPress={onCerrar}
                accessibilityRole="button"
                accessibilityLabel="Cerrar hoja"
                style={({ pressed }) => [estilos.hecho, pressed && estilos.pulsado]}
              >
                <Text style={estilos.hechoTexto}>Hecho</Text>
              </Pressable>
            </View>

            <View style={estilos.deuda}>
              <View style={estilos.deudaTexto}>
                <Text style={estilos.deudaEtiqueta}>{etiqueta}</Text>
                <Text
                  style={[
                    estilos.deudaImporte,
                    resumen.pendiente === 0 && estilos.deudaImporteCero,
                  ]}
                  accessibilityLiveRegion="polite"
                >
                  {formatMoney(resumen.pendiente)}
                </Text>
              </View>
              {resumen.pagado > 0 && (
                <View style={estilos.pagadoChip}>
                  <Text style={estilos.pagadoChipTexto}>
                    Ya pagó {formatMoney(resumen.pagado)}
                  </Text>
                </View>
              )}
            </View>

            <Text style={estilos.seccion}>ANOTAR CONSUMO</Text>
            <View style={estilos.bebidas}>
              {BEBIDAS.map((bebida) => {
                const precio = precioParaSocio(bebida.precio, apertura);
                return (
                  <Pressable
                    key={bebida.id}
                    onPress={() => onAnotar(bebida)}
                    accessibilityRole="button"
                    accessibilityLabel={`Anotar ${bebida.nombre} a ${socio.nombre}, ${formatMoney(precio)}`}
                    style={({ pressed }) => [
                      estilos.bebida,
                      pressed && estilos.bebidaPulsada,
                    ]}
                  >
                    <View style={estilos.bebidaInfo}>
                      <Text style={estilos.bebidaNombre}>{bebida.nombre}</Text>
                      <View style={estilos.precioFila}>
                        <Text style={estilos.bebidaPrecio}>{formatMoney(precio)}</Text>
                        {apertura && (
                          <Text style={estilos.bebidaAntes}>
                            {formatMoney(bebida.precio)}
                          </Text>
                        )}
                      </View>
                    </View>
                    <View style={estilos.mas}>
                      <Text style={estilos.masTexto}>+</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Text style={estilos.seccion}>SU CUENTA</Text>
            {lineas.length === 0 ? (
              <Text style={estilos.vacio}>
                {resumen.pagado > 0
                  ? "Todo cobrado. Si pide algo más, se suma aquí."
                  : "Todavía no ha consumido nada."}
              </Text>
            ) : (
              <View style={estilos.lineas}>
                {lineas.map((linea) => (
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
            )}

            <View style={estilos.acciones}>
              <Pressable
                onPress={onCobrar}
                disabled={resumen.pendiente <= 0}
                accessibilityRole="button"
                accessibilityState={{ disabled: resumen.pendiente <= 0 }}
                style={({ pressed }) => [
                  estilos.cobrar,
                  resumen.pendiente <= 0 && estilos.desactivado,
                  pressed && estilos.pulsado,
                ]}
              >
                <Text style={estilos.cobrarTexto}>
                  {resumen.pendiente > 0
                    ? `Cobrar ${formatMoney(resumen.pendiente)}`
                    : "Nada que cobrar"}
                </Text>
              </Pressable>

              {resumen.consumiciones > 0 && (
                <Pressable
                  onPress={onDeshacer}
                  accessibilityRole="button"
                  style={({ pressed }) => [estilos.deshacer, pressed && estilos.pulsado]}
                >
                  <Text style={estilos.deshacerTexto}>Deshacer último</Text>
                </Pressable>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const SERIF = Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" });

const estilos = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: "rgba(12, 9, 7, 0.55)",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  hoja: {
    width: "100%",
    maxWidth: 480,
    maxHeight: "91%",
    backgroundColor: colors.crema,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingHorizontal: 18,
  },
  asa: {
    width: 38,
    height: 4,
    borderRadius: 999,
    backgroundColor: "rgba(23, 18, 16, 0.16)",
    alignSelf: "center",
    marginBottom: 10,
  },
  contenido: {
    paddingBottom: 4,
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
  nombre: {
    color: colors.tinta,
    fontFamily: SERIF,
    fontSize: 22,
    lineHeight: 26,
  },
  sub: {
    color: colors.gris,
    fontSize: 11,
    lineHeight: 15,
    marginTop: 2,
  },
  subApertura: {
    color: colors.cobre,
    fontWeight: "700",
  },
  hecho: {
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  hechoTexto: {
    color: colors.tinta,
    fontSize: 11,
    fontWeight: "700",
  },
  deuda: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    backgroundColor: colors.tinta,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 14,
  },
  deudaTexto: {
    flex: 1,
  },
  deudaEtiqueta: {
    color: colors.ambar,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  deudaImporte: {
    color: colors.crema,
    fontFamily: SERIF,
    fontSize: 32,
    lineHeight: 38,
    marginTop: 1,
    fontVariant: ["tabular-nums"],
  },
  deudaImporteCero: {
    color: "rgba(255, 243, 220, 0.5)",
  },
  pagadoChip: {
    backgroundColor: "rgba(111, 140, 78, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(111, 140, 78, 0.35)",
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 5,
    maxWidth: 140,
  },
  pagadoChipTexto: {
    color: "#cfe0b9",
    fontSize: 9.5,
    fontWeight: "700",
    textAlign: "center",
  },
  seccion: {
    color: colors.cobre,
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 1.4,
    marginTop: 16,
    marginBottom: 8,
  },
  bebidas: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  bebida: {
    width: "48%",
    flexGrow: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    backgroundColor: colors.papel,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 13,
    paddingHorizontal: 10,
    paddingVertical: 9,
    minHeight: 58,
  },
  bebidaPulsada: {
    borderColor: colors.ambar,
    backgroundColor: "rgba(227, 161, 40, 0.12)",
  },
  bebidaInfo: {
    flex: 1,
    minWidth: 0,
  },
  bebidaNombre: {
    color: colors.tinta,
    fontSize: 13.5,
    fontWeight: "700",
  },
  precioFila: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 5,
    marginTop: 2,
  },
  bebidaPrecio: {
    color: colors.cobre,
    fontSize: 11.5,
    fontWeight: "800",
  },
  bebidaAntes: {
    color: colors.gris2,
    fontSize: 9.5,
    textDecorationLine: "line-through",
  },
  mas: {
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: colors.ambar,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  masTexto: {
    color: colors.tinta,
    fontSize: 16,
    fontWeight: "800",
    lineHeight: 18,
  },
  vacio: {
    color: colors.gris,
    fontSize: 12,
    lineHeight: 17,
    backgroundColor: colors.papel,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  lineas: {
    backgroundColor: colors.papel,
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
  acciones: {
    gap: 8,
    marginTop: 16,
  },
  cobrar: {
    backgroundColor: colors.ambar,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
  },
  cobrarTexto: {
    color: colors.tinta,
    fontSize: 14,
    fontWeight: "800",
  },
  desactivado: {
    opacity: 0.4,
  },
  deshacer: {
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 999,
    paddingVertical: 11,
    alignItems: "center",
  },
  deshacerTexto: {
    color: colors.tinta,
    fontSize: 12,
    fontWeight: "700",
  },
  pulsado: {
    opacity: 0.82,
  },
});
