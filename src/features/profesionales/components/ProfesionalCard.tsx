import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../../components/AppButton";
import { Avatar } from "../../../components/Avatar";
import { Tarjeta } from "../../../components/Tarjeta";
import { formatearPrecio } from "../../../lib/format";
import { theme } from "../../../theme/theme";
import { Profesional } from "../../../types";

interface Props {
  profesional: Profesional;
  especialidad: string;
  onReservar?: () => void;
}

export function ProfesionalCard({ profesional, especialidad, onReservar }: Props) {
  return (
    <Tarjeta>
      <View style={styles.cabecera}>
        <Avatar uri={profesional.imagen} nombre={profesional.nombre} />
        <View style={styles.datos}>
          <Text style={styles.nombre} accessibilityRole="header">
            {profesional.nombre}
          </Text>
          <Text style={styles.especialidad}>{especialidad}</Text>
        </View>
      </View>
      <Text style={styles.descripcion}>{profesional.descripcion}</Text>
      <View style={styles.pie}>
        <View>
          <Text style={styles.etiqueta}>Valor consulta</Text>
          <Text style={styles.precio}>{formatearPrecio(profesional.valorConsulta)}</Text>
        </View>
        {onReservar && (
          <AppButton
            titulo="Reservar hora"
            icono="calendar-outline"
            onPress={onReservar}
            accessibilityLabel={`Reservar hora con ${profesional.nombre}`}
          />
        )}
      </View>
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  cabecera: { flexDirection: "row", alignItems: "center", gap: theme.spacing.md },
  datos: { flex: 1, gap: 2 },
  nombre: { fontSize: theme.font.lg, fontWeight: "700", color: theme.colors.text },
  especialidad: { fontSize: theme.font.sm, fontWeight: "600", color: theme.colors.primary },
  descripcion: { fontSize: theme.font.sm, color: theme.colors.muted, lineHeight: 20 },
  pie: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  etiqueta: { fontSize: 12, color: theme.colors.muted },
  precio: { fontSize: theme.font.lg, fontWeight: "700", color: theme.colors.text },
});
