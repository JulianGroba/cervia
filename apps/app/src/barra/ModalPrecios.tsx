import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { colors } from "@cervia/ui";
import {
  parsePrecio,
  precioATexto,
  type PrecioGrifo,
  type PreciosBarra,
} from "./model";

interface GrifoBorrador {
  id: string;
  numero: number;
  nombre: string;
  cana: string;
  pinta: string;
}

interface Borrador {
  grifos: GrifoBorrador[];
  botella: string;
  cata: string;
}

function aBorrador(precios: PreciosBarra): Borrador {
  return {
    grifos: precios.grifos.map((g) => ({
      id: g.id,
      numero: g.numero,
      nombre: g.nombre,
      cana: precioATexto(g.cana),
      pinta: precioATexto(g.pinta),
    })),
    botella: precioATexto(precios.botella),
    cata: precioATexto(precios.cata),
  };
}

export function ModalPrecios({
  precios,
  onCerrar,
  onGuardar,
}: {
  precios: PreciosBarra;
  onCerrar: () => void;
  onGuardar: (precios: PreciosBarra) => void;
}) {
  const [borrador, setBorrador] = useState<Borrador>(() => aBorrador(precios));
  const [error, setError] = useState<string | null>(null);

  function cambiarGrifo(indice: number, campo: "cana" | "pinta", valor: string) {
    setBorrador((prev) => ({
      ...prev,
      grifos: prev.grifos.map((g, i) => (i === indice ? { ...g, [campo]: valor } : g)),
    }));
    if (error) setError(null);
  }

  function cambiarSimple(campo: "botella" | "cata", valor: string) {
    setBorrador((prev) => ({ ...prev, [campo]: valor }));
    if (error) setError(null);
  }

  function guardar() {
    const grifos: PrecioGrifo[] = [];

    for (const g of borrador.grifos) {
      const cana = parsePrecio(g.cana);
      const pinta = parsePrecio(g.pinta);
      if (cana === null || pinta === null) {
        setError(`Revisa los precios del grifo ${g.numero}: deben ser mayores que 0.`);
        return;
      }
      grifos.push({ id: g.id, numero: g.numero, nombre: g.nombre, cana, pinta });
    }

    const botella = parsePrecio(borrador.botella);
    const cata = parsePrecio(borrador.cata);
    if (botella === null || cata === null) {
      setError("Revisa los precios de botella y cata: deben ser mayores que 0.");
      return;
    }

    onGuardar({ grifos, botella, cata });
  }

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onCerrar}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={estilos.fondo}
      >
        <View style={estilos.tarjeta}>
          <ScrollView
            contentContainerStyle={estilos.contenido}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={estilos.etiqueta}>PRECIOS DE LA BARRA</Text>
            <Text style={estilos.titulo}>Grifos, botellas y catas</Text>
            <Text style={estilos.texto}>
              Cambia los precios cuando quieras. Solo afectan a lo que se anote a partir de
              ahora; lo ya anotado mantiene su precio.
            </Text>

            <Text style={estilos.seccion}>GRIFOS · CAÑA Y PINTA</Text>
            {borrador.grifos.map((g, indice) => (
              <View key={g.id} style={estilos.grifo}>
                <View style={estilos.grifoTexto}>
                  <Text style={estilos.grifoNumero}>Grifo {g.numero}</Text>
                  <Text style={estilos.grifoNombre} numberOfLines={1}>
                    {g.nombre}
                  </Text>
                </View>
                <View style={estilos.campo}>
                  <Text style={estilos.campoLabel}>Caña (€)</Text>
                  <TextInput
                    value={g.cana}
                    onChangeText={(texto) => cambiarGrifo(indice, "cana", texto)}
                    keyboardType="decimal-pad"
                    selectTextOnFocus
                    placeholder="0,00"
                    placeholderTextColor={colors.gris2}
                    accessibilityLabel={`Precio caña grifo ${g.numero}`}
                    style={estilos.input}
                  />
                </View>
                <View style={estilos.campo}>
                  <Text style={estilos.campoLabel}>Pinta (€)</Text>
                  <TextInput
                    value={g.pinta}
                    onChangeText={(texto) => cambiarGrifo(indice, "pinta", texto)}
                    keyboardType="decimal-pad"
                    selectTextOnFocus
                    placeholder="0,00"
                    placeholderTextColor={colors.gris2}
                    accessibilityLabel={`Precio pinta grifo ${g.numero}`}
                    style={estilos.input}
                  />
                </View>
              </View>
            ))}

            <Text style={estilos.seccion}>BOTELLA Y CATA · POR DEFECTO</Text>
            <View style={estilos.dos}>
              <View style={estilos.campo}>
                <Text style={estilos.campoLabel}>Botella (€)</Text>
                <TextInput
                  value={borrador.botella}
                  onChangeText={(texto) => cambiarSimple("botella", texto)}
                  keyboardType="decimal-pad"
                  selectTextOnFocus
                  placeholder="0,00"
                  placeholderTextColor={colors.gris2}
                  accessibilityLabel="Precio por defecto de botella"
                  style={estilos.input}
                />
              </View>
              <View style={estilos.campo}>
                <Text style={estilos.campoLabel}>Cata (€)</Text>
                <TextInput
                  value={borrador.cata}
                  onChangeText={(texto) => cambiarSimple("cata", texto)}
                  keyboardType="decimal-pad"
                  selectTextOnFocus
                  placeholder="0,00"
                  placeholderTextColor={colors.gris2}
                  accessibilityLabel="Precio por defecto de cata"
                  style={estilos.input}
                />
              </View>
            </View>
            <Text style={estilos.ayuda}>
              Al anotar una botella o una cata siempre podrás escribir otro precio a mano para
              ese consumo.
            </Text>

            {error && (
              <Text style={estilos.error} accessibilityLiveRegion="polite">
                {error}
              </Text>
            )}

            <View style={estilos.botones}>
              <Pressable
                onPress={onCerrar}
                accessibilityRole="button"
                style={({ pressed }) => [estilos.cancelar, pressed && estilos.pulsado]}
              >
                <Text style={estilos.cancelarTexto}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={guardar}
                accessibilityRole="button"
                style={({ pressed }) => [estilos.guardar, pressed && estilos.pulsado]}
              >
                <Text style={estilos.guardarTexto}>Guardar precios</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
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
    padding: 16,
  },
  tarjeta: {
    width: "100%",
    maxWidth: 460,
    maxHeight: "92%",
    backgroundColor: colors.crema,
    borderRadius: 22,
  },
  contenido: {
    padding: 18,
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
    fontSize: 26,
    lineHeight: 31,
    marginTop: 4,
  },
  texto: {
    color: colors.gris,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 6,
  },
  seccion: {
    color: colors.cobre,
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 1.4,
    marginTop: 16,
    marginBottom: 8,
  },
  grifo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: colors.papel,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 7,
    marginBottom: 6,
  },
  grifoTexto: {
    width: 98,
  },
  grifoNumero: {
    color: colors.tinta,
    fontSize: 11.5,
    fontWeight: "800",
  },
  grifoNombre: {
    color: colors.gris,
    fontSize: 9,
    marginTop: 1,
  },
  campo: {
    flex: 1,
    gap: 3,
  },
  campoLabel: {
    color: colors.gris,
    fontSize: 8,
    fontWeight: "700",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  input: {
    backgroundColor: colors.crema,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 9,
    paddingHorizontal: 8,
    paddingVertical: 7,
    color: colors.tinta,
    fontSize: 13,
    fontWeight: "800",
  },
  dos: {
    flexDirection: "row",
    gap: 8,
  },
  ayuda: {
    color: colors.gris,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 8,
  },
  error: {
    color: colors.rojo,
    fontSize: 10.5,
    fontWeight: "700",
    lineHeight: 15,
    marginTop: 10,
  },
  botones: {
    flexDirection: "row",
    gap: 8,
    marginTop: 16,
  },
  cancelar: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.linea,
    borderRadius: 999,
    paddingVertical: 13,
    alignItems: "center",
  },
  cancelarTexto: {
    color: colors.tinta,
    fontSize: 12.5,
    fontWeight: "700",
  },
  guardar: {
    flex: 1.25,
    backgroundColor: colors.ambar,
    borderRadius: 999,
    paddingVertical: 13,
    alignItems: "center",
  },
  guardarTexto: {
    color: colors.tinta,
    fontSize: 12.5,
    fontWeight: "800",
  },
  pulsado: {
    opacity: 0.82,
  },
});
