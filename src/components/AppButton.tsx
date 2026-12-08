import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, Text } from "react-native";
import { theme } from "../theme/theme";

type Variante = "primario" | "secundario" | "peligro";

interface Props {
  titulo: string;
  onPress: () => void;
  variante?: Variante;
  icono?: keyof typeof Ionicons.glyphMap;
  deshabilitado?: boolean;
  cargando?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
}

export function AppButton({
  titulo,
  onPress,
  variante = "primario",
  icono,
  deshabilitado = false,
  cargando = false,
  accessibilityLabel,
  accessibilityHint,
}: Props) {
  const inactivo = deshabilitado || cargando;
  const colorTexto =
    variante === "primario" ? "#FFFFFF" : variante === "peligro" ? theme.colors.danger : theme.colors.primaryDark;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactivo}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? titulo}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactivo, busy: cargando }}
      style={({ pressed }) => [
        styles.boton,
        styles[variante],
        pressed && styles.presionado,
        inactivo && styles.inactivo,
      ]}
    >
      {cargando ? (
        <ActivityIndicator color={colorTexto} />
      ) : (
        icono && <Ionicons name={icono} size={20} color={colorTexto} />
      )}
      <Text style={[styles.texto, { color: colorTexto }]}>{cargando ? "Procesando..." : titulo}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  boton: {
    minHeight: theme.touch,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.md,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.sm,
  },
  primario: { backgroundColor: theme.colors.primary },
  secundario: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
  },
  peligro: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1.5,
    borderColor: theme.colors.danger,
  },
  presionado: { opacity: 0.8, transform: [{ scale: 0.98 }] },
  inactivo: { opacity: 0.5 },
  texto: { fontSize: theme.font.md, fontWeight: "700" },
});
