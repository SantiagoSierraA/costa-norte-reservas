import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { theme } from "../theme/theme";
import { AppButton } from "./AppButton";

interface Props {
  tipo: "cargando" | "error" | "vacio";
  mensaje: string;
  accion?: { titulo: string; onPress: () => void };
}

// Estados de carga, error y vacio con el mismo formato en todas las pantallas
export function EstadoVista({ tipo, mensaje, accion }: Props) {
  return (
    <View style={styles.contenedor} accessibilityLiveRegion="polite">
      {tipo === "cargando" ? (
        <ActivityIndicator size="large" color={theme.colors.primary} />
      ) : (
        <Ionicons
          name={tipo === "error" ? "alert-circle-outline" : "file-tray-outline"}
          size={48}
          color={tipo === "error" ? theme.colors.danger : theme.colors.muted}
        />
      )}
      <Text style={styles.mensaje} accessibilityRole={tipo === "error" ? "alert" : "text"}>
        {mensaje}
      </Text>
      {accion && <AppButton titulo={accion.titulo} onPress={accion.onPress} variante="secundario" />}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.md,
    padding: theme.spacing.xl,
  },
  mensaje: { fontSize: theme.font.md, color: theme.colors.muted, textAlign: "center" },
});
