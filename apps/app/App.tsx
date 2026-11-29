import { useEffect, useState } from "react";
import { StatusBar } from "expo-status-bar";
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { Session } from "@supabase/supabase-js";
import { APP_NAME } from "@cervia/core";
import { colors, radius, space } from "@cervia/ui";
import { isSupabaseConfigured, supabase } from "./src/lib/supabase";

export default function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;

    let activo = true;
    supabase.auth.getSession().then(({ data }) => {
      if (activo) setSession(data.session);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, next) => {
      if (activo) setSession(next);
    });

    return () => {
      activo = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function entrar() {
    setError(null);
    if (!supabase) {
      setError("Supabase no está configurado. Rellena EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY.");
      return;
    }

    setBusy(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) setError(authError.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setBusy(false);
    }
  }

  async function salir() {
    await supabase?.auth.signOut();
  }

  return (
    <SafeAreaView style={styles.pantalla}>
      <StatusBar style="light" />

      <View style={styles.cab}>
        <Text style={styles.marca}>{APP_NAME}</Text>
        <Text style={styles.sub}>Área de socios · esqueleto</Text>
      </View>

      <Text style={styles.titulo}>{session ? "Sesión iniciada" : "Entra en CERVIA"}</Text>
      <Text style={styles.texto}>
        {session
          ? "La autenticación ya usa Supabase. Aquí irán catas, turnos, votaciones, barra y stock."
          : "Acceso solo para socios. La app usará la misma API y RLS que la web."}
      </Text>

      {!isSupabaseConfigured && (
        <View style={styles.aviso}>
          <Text style={styles.avisoTexto}>
            Faltan EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY. Copia .env.example a .env.
          </Text>
        </View>
      )}

      {session ? (
        <>
          <Text style={styles.sesion}>{session.user.email}</Text>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [styles.secundario, pressed && styles.pulsado]}
            onPress={salir}
          >
            <Text style={styles.secundarioTexto}>Cerrar sesión</Text>
          </Pressable>
        </>
      ) : (
        <>
          <View style={styles.campo}>
            <Text style={styles.label}>Correo</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              placeholder="tu@correo.gal"
              placeholderTextColor="rgba(255,253,248,0.3)"
              style={styles.input}
              editable={!busy}
            />
          </View>
          <View style={styles.campo}>
            <Text style={styles.label}>Contraseña</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              placeholder="••••••••"
              placeholderTextColor="rgba(255,253,248,0.3)"
              style={styles.input}
              editable={!busy}
            />
          </View>

          {error && <Text style={styles.error}>{error}</Text>}

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: busy || !isSupabaseConfigured, busy }}
            disabled={busy || !isSupabaseConfigured}
            style={({ pressed }) => [
              styles.boton,
              (busy || !isSupabaseConfigured) && styles.desactivado,
              pressed && styles.pulsado,
            ]}
            onPress={entrar}
          >
            <Text style={styles.botonTexto}>{busy ? "Entrando…" : "Entrar"}</Text>
          </Pressable>
        </>
      )}

      <Text style={styles.nota}>
        Esqueleto Expo + Supabase + SecureStore. Las pantallas reales se portan desde el prototipo.
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.tinta,
    padding: space.lg,
  },
  cab: {
    marginTop: space.xl,
    gap: 2,
  },
  marca: {
    color: colors.ambar,
    fontSize: 26,
    fontWeight: "700",
    letterSpacing: 5,
  },
  sub: {
    color: "rgba(255,253,248,0.5)",
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: "uppercase",
  },
  titulo: {
    color: colors.crema,
    fontSize: 30,
    fontWeight: "600",
    marginTop: space.xl,
    marginBottom: space.sm,
  },
  texto: {
    color: "rgba(255,253,248,0.62)",
    fontSize: 13,
    lineHeight: 20,
    marginBottom: space.lg,
  },
  aviso: {
    backgroundColor: "rgba(227,161,40,0.12)",
    borderColor: "rgba(227,161,40,0.3)",
    borderWidth: 1,
    padding: 12,
    borderRadius: radius.sm,
    marginBottom: space.md,
  },
  avisoTexto: {
    color: colors.ambar2,
    fontSize: 11,
    lineHeight: 16,
  },
  campo: {
    gap: 4,
    marginBottom: space.md,
  },
  label: {
    color: "rgba(255,253,248,0.5)",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  input: {
    backgroundColor: colors.tinta2,
    borderColor: "rgba(255,253,248,0.12)",
    borderWidth: 1,
    borderRadius: radius.sm,
    color: colors.crema,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
  },
  boton: {
    backgroundColor: colors.ambar,
    paddingVertical: 14,
    borderRadius: radius.full,
    alignItems: "center",
    marginTop: space.sm,
  },
  botonTexto: {
    color: colors.tinta,
    fontWeight: "700",
    fontSize: 14,
  },
  desactivado: {
    opacity: 0.5,
  },
  pulsado: {
    opacity: 0.8,
  },
  secundario: {
    borderColor: "rgba(255,253,248,0.2)",
    borderWidth: 1,
    paddingVertical: 13,
    borderRadius: radius.full,
    alignItems: "center",
  },
  secundarioTexto: {
    color: colors.crema,
    fontWeight: "600",
    fontSize: 13,
  },
  error: {
    color: "#ffb4a4",
    fontSize: 12,
    marginBottom: space.md,
  },
  sesion: {
    color: colors.crema,
    fontSize: 15,
    marginBottom: space.md,
  },
  nota: {
    marginTop: "auto",
    paddingTop: space.lg,
    color: "rgba(255,253,248,0.3)",
    fontSize: 9,
    lineHeight: 14,
  },
});
