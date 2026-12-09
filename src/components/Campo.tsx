import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";
import { theme } from "../theme/theme";

interface Props extends TextInputProps {
  etiqueta: string;
  error?: string;
}

export function Campo({ etiqueta, error, style, ...props }: Props) {
  return (
    <View style={styles.contenedor}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <TextInput
        accessibilityLabel={etiqueta}
        accessibilityHint={error}
        placeholderTextColor={theme.colors.muted}
        style={[styles.input, error ? styles.inputError : null, style]}
        {...props}
      />
      {error ? (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { gap: theme.spacing.xs },
  etiqueta: { fontSize: theme.font.sm, fontWeight: "600", color: theme.colors.text },
  input: {
    minHeight: theme.touch,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    fontSize: theme.font.md,
    color: theme.colors.text,
    backgroundColor: theme.colors.surface,
  },
  inputError: { borderColor: theme.colors.danger },
  error: { fontSize: theme.font.sm, color: theme.colors.danger },
});
