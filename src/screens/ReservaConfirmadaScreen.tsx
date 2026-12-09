import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../components/AppButton";
import { Tarjeta } from "../components/Tarjeta";
import { formatearFecha } from "../lib/format";
import { StackProps } from "../navigation/types";
import { theme } from "../theme/theme";

export function ReservaConfirmadaScreen({ route, navigation }: StackProps<"ReservaConfirmada">) {
  const { profesional, fecha, hora, paciente } = route.params;

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <View style={styles.icono}>
        <Ionicons name="checkmark-circle" size={80} color={theme.colors.success} />
      </View>
      <Text style={styles.titulo} accessibilityRole="header">
        ¡Reserva confirmada!
      </Text>
      <Text style={styles.texto} accessibilityLiveRegion="polite">
        Tu hora quedó agendada. Te recomendamos llegar 15 minutos antes.
      </Text>
      <Tarjeta>
        <Dato etiqueta="Paciente" valor={paciente} />
        <Dato etiqueta="Profesional" valor={profesional} />
        <Dato etiqueta="Fecha" valor={formatearFecha(fecha)} />
        <Dato etiqueta="Hora" valor={hora} />
      </Tarjeta>
      <AppButton
        titulo="Ver mis horas"
        icono="calendar-outline"
        onPress={() => navigation.navigate("Tabs", { screen: "MisHoras" })}
      />
      <AppButton
        titulo="Volver al inicio"
        variante="secundario"
        onPress={() => navigation.navigate("Tabs", { screen: "Inicio" })}
      />
    </ScrollView>
  );
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <View style={styles.dato}>
      <Text style={styles.etiqueta}>{etiqueta}</Text>
      <Text style={styles.valor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  contenido: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    width: "100%",
    maxWidth: theme.maxWidth,
    alignSelf: "center",
  },
  icono: { alignItems: "center" },
  titulo: { fontSize: theme.font.xxl, fontWeight: "700", color: theme.colors.text, textAlign: "center" },
  texto: { fontSize: theme.font.md, color: theme.colors.muted, textAlign: "center" },
  dato: { flexDirection: "row", justifyContent: "space-between", gap: theme.spacing.md },
  etiqueta: { fontSize: theme.font.sm, color: theme.colors.muted },
  valor: { flex: 1, fontSize: theme.font.sm, fontWeight: "700", color: theme.colors.text, textAlign: "right" },
});
