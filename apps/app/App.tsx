import { SafeAreaProvider } from "react-native-safe-area-context";
import { BarraApp } from "./src/barra/BarraApp";

export default function App() {
  return (
    <SafeAreaProvider>
      <BarraApp />
    </SafeAreaProvider>
  );
}
