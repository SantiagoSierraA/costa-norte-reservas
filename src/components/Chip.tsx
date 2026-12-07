import { Pressable, StyleSheet, Text } from "react-native";
import { theme } from "../theme/theme";

interface Props {
  etiqueta: string;
  seleccionado: boolean;
  onPress: () => void;
  deshabilitado?: boolean;
  accessibilityLabel?: string;
}

export function Chip({ etiqueta, seleccionado, onPress, deshabilitado = false, accessibilityLabel }: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={deshabilitado}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? etiqueta}
      accessibilityState={{ selected: seleccionado, disabled: deshabilitado }}
      hitSlop={4}
      style={({ pressed }) => [
        styles.chip,
        seleccionado && styles.seleccionado,
        deshabilitado && styles.deshabilitado,
        pressed && styles.presionado,
      ]}
    >
      <Text
        style={[
          styles.texto,
          seleccionado && styles.textoSeleccionado,
          deshabilitado && styles.textoDeshabilitado,
        ]}
      >
        {etiqueta}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.radius.full,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  seleccionado: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  deshabilitado: { backgroundColor: theme.colors.disabled, borderColor: theme.colors.disabled },
  presionado: { opacity: 0.8 },
  texto: { fontSize: theme.font.sm, fontWeight: "600", color: theme.colors.text },
  textoSeleccionado: { color: "#FFFFFF" },
  textoDeshabilitado: { color: theme.colors.muted, textDecorationLine: "line-through" },
});
