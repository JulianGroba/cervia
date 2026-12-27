import { Modal, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { formatMoney } from "@cervia/core";
import { colors } from "@cervia/ui";

export function ModalCerrar({
  visible,
  pendiente,
  cobrado,
  onSeguir,
  onCerrar,
}: {
  visible: boolean;
  pendiente: number;
  cobrado: number;
  onSeguir: () => void;
  onCerrar: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onSeguir}
      statusBarTranslucent
    >
      <View style={estilos.fondo}>
        <View style={estilos.tarjeta}>
          <Text style={estilos.etiqueta}>CERRAR BARRA</Text>
          <Text style={estilos.titulo}>¿Cerramos?</Text>
          <Text style={estilos.texto}>
            {pendiente > 0
              ? `Quedan ${formatMoney(pendiente)} por cobrar.`
              : "Todo está cobrado."}
          </Text>
          {cobrado > 0 && (
            <Text style={estilos.detalle}>Cobrado en esta barra: {formatMoney(cobrado)}</Text>
          )}
          <View style={estilos.botones}>
            <Pressable
              onPress={onSeguir}
              accessibilityRole="button"
              style={({ pressed }) => [estilos.seguir, pressed && estilos.pulsado]}
            >
              <Text style={estilos.seguirTexto}>Seguir</Text>
            </Pressable>
            <Pressable
              onPress={onCerrar}
              accessibilityRole="button"
              style={({ pressed }) => [estilos.cerrar, pressed && estilos.pulsado]}
            >
              <Text style={estilos.cerrarTexto}>Cerrar barra</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const SERIF = Platform.select({ ios: "Georgia", android: "serif", default: "Georgia" });

const estilos = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: "rgba(12, 9, 7, 0.62)",
    alignItems: "center",
    justifyContent: "center",
    padding: 22,
  },
  tarjeta: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: colors.crema,
    borderRadius: 20,
    padding: 20,
  },
  etiqueta: {
    color: colors.cobre,
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 1.5,
  },
  titulo: {
    color: colors.tinta,
    fontFamily: SERIF,
    fontSize: 28,
    marginTop: 4,
  },
  texto: {
    color: colors.gris,
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: 8,
  },
  detalle: {
    color: colors.gris2,
    fontSize: 11.5,
    marginTop: 4,
  },
  botones: {
    flexDirection: "row",
    gap: 8,
    marginTop: 18,
  },
  seguir: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 999,
    paddingVertical: 13,
    alignItems: "center",
  },
  seguirTexto: {
    color: colors.tinta,
    fontSize: 13,
    fontWeight: "700",
  },
  cerrar: {
    flex: 1.2,
    backgroundColor: colors.tinta,
    borderRadius: 999,
    paddingVertical: 13,
    alignItems: "center",
  },
  cerrarTexto: {
    color: colors.crema,
    fontSize: 13,
    fontWeight: "800",
  },
  pulsado: {
    opacity: 0.82,
  },
});
