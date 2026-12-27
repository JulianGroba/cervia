import { StyleSheet, Text, View } from "react-native";
import { colors } from "@cervia/ui";
import type { Socio } from "./model";

export function Avatar({ socio, tamano = 44 }: { socio: Socio; tamano?: number }) {
  return (
    <View
      style={[
        estilos.avatar,
        {
          width: tamano,
          height: tamano,
          borderRadius: tamano / 2,
          backgroundColor: socio.color,
        },
      ]}
    >
      <Text style={[estilos.iniciales, { fontSize: Math.round(tamano * 0.31) }]}>
        {socio.iniciales}
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  avatar: {
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  iniciales: {
    color: colors.crema,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
});
