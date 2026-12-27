import { useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { formatMoney } from "@cervia/core";
import { colors } from "@cervia/ui";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Avatar } from "./Avatar";
import {
  bebidaGrifo,
  bebidaManual,
  esApertura,
  parsePrecio,
  precioATexto,
  precioParaSocio,
  resumenSocio,
  totalLinea,
  type Bebida,
  type PreciosBarra,
  type Saldos,
  type SesionBarra,
  type Socio,
} from "./model";

type TipoManual = "Botella" | "Cata";

function tipoManualDesde(valor: string | null | undefined): TipoManual | null {
  if (valor === "botella") return "Botella";
  if (valor === "cata") return "Cata";
  return null;
}

export function HojaSocio({
  socio,
  sesion,
  saldos,
  precios,
  manualInicial,
  onCerrar,
  onAnotar,
  onDeshacer,
  onPasarACuenta,
}: {
  socio: Socio;
  sesion: SesionBarra;
  saldos: Saldos;
  precios: PreciosBarra;
  manualInicial?: string | null;
  onCerrar: () => void;
  onAnotar: (bebida: Bebida) => void;
  onDeshacer: () => void;
  onPasarACuenta: () => void;
}) {
  const insets = useSafeAreaInsets();
  const apertura = esApertura(sesion, socio.id);
  const resumen = resumenSocio(sesion, saldos, socio.id);
  const pendientes = sesion.consumos.filter(
    (consumo) => consumo.socioId === socio.id && !consumo.aceptado
  );

  const [manual, setManual] = useState<{ tipo: TipoManual; precio: string } | null>(() => {
    const tipo = tipoManualDesde(manualInicial);
    if (!tipo) return null;
    const base = tipo === "Botella" ? precios.botella : precios.cata;
    return { tipo, precio: precioATexto(base) };
  });
  const [errorManual, setErrorManual] = useState<string | null>(null);

  function abrirManual(tipo: TipoManual) {
    const base = tipo === "Botella" ? precios.botella : precios.cata;
    setErrorManual(null);
    setManual({ tipo, precio: precioATexto(base) });
  }

  function cerrarManual() {
    setErrorManual(null);
    setManual(null);
  }

  function confirmarManual() {
    if (!manual) return;
    const precio = parsePrecio(manual.precio);
    if (precio === null) {
      setErrorManual("Escribe un precio mayor que 0.");
      return;
    }
    onAnotar(bebidaManual(manual.tipo, precio));
    setErrorManual(null);
    setManual(null);
  }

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
                    : "Anota lo que bebe; lo acepta en «Mi cuenta»"}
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

            <View style={estilos.saldo}>
              <View style={estilos.saldoTexto}>
                <Text style={estilos.saldoEtiqueta}>SALDO EN SU CUENTA</Text>
                <Text
                  style={[
                    estilos.saldoImporte,
                    resumen.saldo < 0 && estilos.saldoNegativo,
                  ]}
                  accessibilityLiveRegion="polite"
                >
                  {formatMoney(resumen.saldo)}
                </Text>
                <Text style={estilos.saldoDetalle}>
                  {resumen.aceptado > 0
                    ? `Aceptado en esta barra: ${formatMoney(resumen.aceptado)}`
                    : "Aún no ha aceptado consumos"}
                </Text>
              </View>
              {resumen.porAceptar > 0 && (
                <View style={estilos.porAceptarChip}>
                  <Text style={estilos.porAceptarChipTexto}>
                    Por aceptar{"\n"}
                    {formatMoney(resumen.porAceptar)}
                  </Text>
                </View>
              )}
            </View>

            <Text style={estilos.seccion}>GRIFOS · CAÑA O PINTA</Text>
            <View style={estilos.grifos}>
              {precios.grifos.map((grifo) => (
                <View key={grifo.id} style={estilos.grifoFila}>
                  <View style={estilos.grifoInfo}>
                    <Text style={estilos.grifoNumero}>Grifo {grifo.numero}</Text>
                    <Text style={estilos.grifoNombre} numberOfLines={1}>
                      {grifo.nombre}
                    </Text>
                  </View>

                  {(["cana", "pinta"] as const).map((formato) => {
                    const bebida = bebidaGrifo(grifo, formato);
                    const precio = precioParaSocio(bebida.precio, apertura);
                    return (
                      <Pressable
                        key={formato}
                        onPress={() => onAnotar(bebida)}
                        accessibilityRole="button"
                        accessibilityLabel={`Anotar ${bebida.nombre} a ${socio.nombre}, ${formatMoney(precio)}`}
                        style={({ pressed }) => [
                          estilos.grifoBoton,
                          pressed && estilos.grifoBotonPulsado,
                        ]}
                      >
                        <Text style={estilos.grifoFormato}>
                          {formato === "cana" ? "Caña" : "Pinta"}
                        </Text>
                        <View style={estilos.grifoPrecioFila}>
                          <Text style={estilos.grifoPrecio}>{formatMoney(precio)}</Text>
                          {apertura && (
                            <Text style={estilos.grifoAntes}>
                              {formatMoney(bebida.precio)}
                            </Text>
                          )}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
            </View>

            <Text style={estilos.seccion}>BOTELLA O CATA · PRECIO A MANO</Text>
            {manual ? (
              <View style={estilos.manualPanel}>
                <View style={estilos.manualCab}>
                  <Text style={estilos.manualTitulo}>{manual.tipo} · precio a mano</Text>
                  <Pressable
                    onPress={cerrarManual}
                    accessibilityRole="button"
                    accessibilityLabel="Cancelar precio manual"
                  >
                    <Text style={estilos.manualCancelar}>Cancelar</Text>
                  </Pressable>
                </View>
                <View style={estilos.manualFila}>
                  <TextInput
                    value={manual.precio}
                    onChangeText={(texto) => {
                      setManual({ ...manual, precio: texto });
                      if (errorManual) setErrorManual(null);
                    }}
                    keyboardType="decimal-pad"
                    placeholder="0,00"
                    placeholderTextColor={colors.gris2}
                    autoFocus
                    selectTextOnFocus
                    accessibilityLabel={`Precio de ${manual.tipo.toLowerCase()}`}
                    style={estilos.manualInput}
                  />
                  <Text style={estilos.manualEuro}>€</Text>
                  <Pressable
                    onPress={confirmarManual}
                    accessibilityRole="button"
                    style={({ pressed }) => [estilos.manualAnotar, pressed && estilos.pulsado]}
                  >
                    <Text style={estilos.manualAnotarTexto}>Anotar</Text>
                  </Pressable>
                </View>
                {errorManual ? (
                  <Text style={estilos.manualError}>{errorManual}</Text>
                ) : (
                  <Text style={estilos.manualAyuda}>
                    {apertura
                      ? "Precio base; como abre la barra se aplicará −50 %."
                      : "Escribe el precio y pulsa Anotar."}
                  </Text>
                )}
              </View>
            ) : (
              <View style={estilos.manualBotones}>
                {(["Botella", "Cata"] as const).map((tipo) => {
                  const base = tipo === "Botella" ? precios.botella : precios.cata;
                  const precio = precioParaSocio(base, apertura);
                  return (
                    <Pressable
                      key={tipo}
                      onPress={() => abrirManual(tipo)}
                      accessibilityRole="button"
                      accessibilityLabel={`Anotar ${tipo.toLowerCase()} con precio a mano`}
                      style={({ pressed }) => [
                        estilos.manualBoton,
                        pressed && estilos.grifoBotonPulsado,
                      ]}
                    >
                      <View style={estilos.bebidaInfo}>
                        <Text style={estilos.manualBotonNombre}>{tipo}</Text>
                        <View style={estilos.precioFila}>
                          <Text style={estilos.bebidaPrecio}>{formatMoney(precio)}</Text>
                          {apertura && (
                            <Text style={estilos.bebidaAntes}>{formatMoney(base)}</Text>
                          )}
                        </View>
                        <Text style={estilos.manualPista}>tocar para escribir el precio</Text>
                      </View>
                      <View style={estilos.mas}>
                        <Text style={estilos.manualMasTexto}>€</Text>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            )}

            <Text style={estilos.seccion}>PENDIENTE DE ACEPTAR</Text>
            {pendientes.length === 0 ? (
              <Text style={estilos.vacio}>
                {resumen.aceptado > 0
                  ? "Nada pendiente. Lo aceptado ya está descontado de su saldo."
                  : "Todavía no ha consumido nada."}
              </Text>
            ) : (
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
            )}

            {resumen.aceptado > 0 && (
              <Text style={estilos.aceptadoNota}>
                Ya aceptado en esta barra: {formatMoney(resumen.aceptado)}
              </Text>
            )}

            <View style={estilos.acciones}>
              <Pressable
                onPress={onPasarACuenta}
                accessibilityRole="button"
                style={({ pressed }) => [estilos.pasar, pressed && estilos.pulsado]}
              >
                <Text style={estilos.pasarTexto}>
                  {pendientes.length > 0
                    ? "Pasar a «Mi cuenta» para que acepte"
                    : "Abrir «Mi cuenta»"}
                </Text>
              </Pressable>

              {pendientes.length > 0 && (
                <Pressable
                  onPress={onDeshacer}
                  accessibilityRole="button"
                  style={({ pressed }) => [estilos.deshacer, pressed && estilos.pulsado]}
                >
                  <Text style={estilos.deshacerTexto}>Deshacer último</Text>
                </Pressable>
              )}
            </View>

            <Text style={estilos.notaAceptar}>
              El socio ve su saldo y acepta en «Mi cuenta». Al aceptar, el importe se descuenta
              de su cuenta.
            </Text>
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
    maxHeight: "92%",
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
    fontSize: 10.5,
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
  saldo: {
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
  saldoTexto: {
    flex: 1,
  },
  saldoEtiqueta: {
    color: colors.ambar,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.4,
  },
  saldoImporte: {
    color: colors.crema,
    fontFamily: SERIF,
    fontSize: 32,
    lineHeight: 38,
    marginTop: 1,
    fontVariant: ["tabular-nums"],
  },
  saldoNegativo: {
    color: "#ffb4a4",
  },
  saldoDetalle: {
    color: "rgba(255, 243, 220, 0.5)",
    fontSize: 9.5,
    marginTop: 2,
  },
  porAceptarChip: {
    backgroundColor: "rgba(227, 161, 40, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(227, 161, 40, 0.45)",
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  porAceptarChipTexto: {
    color: colors.ambar2,
    fontSize: 9.5,
    fontWeight: "800",
    textAlign: "center",
    lineHeight: 13,
  },
  seccion: {
    color: colors.cobre,
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 1.4,
    marginTop: 16,
    marginBottom: 8,
  },
  grifos: {
    gap: 7,
  },
  grifoFila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: colors.papel,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 13,
    paddingHorizontal: 9,
    paddingVertical: 7,
    minHeight: 54,
  },
  grifoInfo: {
    width: 88,
  },
  grifoNumero: {
    color: colors.tinta,
    fontSize: 10.5,
    fontWeight: "800",
  },
  grifoNombre: {
    color: colors.gris,
    fontSize: 9,
    marginTop: 1,
  },
  grifoBoton: {
    flex: 1,
    alignItems: "center",
    backgroundColor: colors.crema,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  grifoBotonPulsado: {
    borderColor: colors.ambar,
    backgroundColor: "rgba(227, 161, 40, 0.12)",
  },
  grifoFormato: {
    color: colors.gris,
    fontSize: 9,
    fontWeight: "700",
  },
  grifoPrecioFila: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
    marginTop: 1,
  },
  grifoPrecio: {
    color: colors.cobre,
    fontSize: 11.5,
    fontWeight: "800",
  },
  grifoAntes: {
    color: colors.gris2,
    fontSize: 8.5,
    textDecorationLine: "line-through",
  },
  manualPanel: {
    backgroundColor: colors.papel,
    borderWidth: 1,
    borderColor: colors.ambar,
    borderRadius: 13,
    padding: 10,
  },
  manualCab: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  manualTitulo: {
    color: colors.tinta,
    fontSize: 12,
    fontWeight: "800",
  },
  manualCancelar: {
    color: colors.cobre,
    fontSize: 10,
    fontWeight: "700",
  },
  manualFila: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 8,
  },
  manualInput: {
    flex: 1,
    backgroundColor: colors.crema,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: colors.tinta,
    fontSize: 16,
    fontWeight: "800",
  },
  manualEuro: {
    color: colors.gris,
    fontSize: 14,
    fontWeight: "700",
  },
  manualAnotar: {
    backgroundColor: colors.ambar,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  manualAnotarTexto: {
    color: colors.tinta,
    fontSize: 12,
    fontWeight: "800",
  },
  manualAyuda: {
    color: colors.gris,
    fontSize: 9.5,
    lineHeight: 14,
    marginTop: 6,
  },
  manualError: {
    color: colors.rojo,
    fontSize: 9.5,
    fontWeight: "700",
    marginTop: 6,
  },
  manualBotones: {
    flexDirection: "row",
    gap: 8,
  },
  manualBoton: {
    flex: 1,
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
    minHeight: 64,
  },
  manualBotonNombre: {
    color: colors.tinta,
    fontSize: 13.5,
    fontWeight: "700",
  },
  manualPista: {
    color: colors.cobre,
    fontSize: 8.5,
    fontWeight: "700",
    marginTop: 2,
  },
  bebidaInfo: {
    flex: 1,
    minWidth: 0,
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
  manualMasTexto: {
    color: colors.tinta,
    fontSize: 12,
    fontWeight: "800",
    lineHeight: 14,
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
  aceptadoNota: {
    color: colors.gris,
    fontSize: 10,
    marginTop: 7,
  },
  acciones: {
    gap: 8,
    marginTop: 16,
  },
  pasar: {
    backgroundColor: colors.ambar,
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
  },
  pasarTexto: {
    color: colors.tinta,
    fontSize: 13,
    fontWeight: "800",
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
  notaAceptar: {
    color: colors.gris2,
    fontSize: 9.5,
    lineHeight: 14,
    marginTop: 10,
  },
  pulsado: {
    opacity: 0.82,
  },
});
