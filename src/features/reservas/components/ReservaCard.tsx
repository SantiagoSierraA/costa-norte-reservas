import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { AppButton } from "../../../components/AppButton";
import { Tarjeta } from "../../../components/Tarjeta";
import { formatearFecha } from "../../../lib/format";
import { theme } from "../../../theme/theme";
import { ReservaDetalle } from "../services";

interface Props {
  reserva: ReservaDetalle;
  onCancelar?: () => void;
  cancelando?: boolean;
}

export function ReservaCard({ reserva, onCancelar, cancelando }: Props) {
  return (
    <Tarjeta style={!onCancelar && styles.pasada}>
      <View style={styles.cabecera}>
        <View style={styles.fecha}>
          <Ionicons name="calendar" size={18} color={theme.colors.primaryDark} />
          <Text style={styles.fechaTexto}>
            {formatearFecha(reserva.fecha)} · {reserva.hora}
          </Text>
        </View>
        {!onCancelar && <Text style={styles.etiqueta}>Atendida</Text>}
      </View>
      <Text style={styles.profesional}>{reserva.profesional}</Text>
      <Text style={styles.especialidad}>{reserva.especialidad}</Text>
      <Text style={styles.detalle}>
        Paciente: {reserva.paciente} · {reserva.rut}
      </Text>
      <Text style={styles.detalle}>Motivo: {reserva.motivo}</Text>
      {onCancelar && (
        <AppButton
          titulo="Cancelar hora"
          icono="close-circle-outline"
          variante="peligro"
          onPress={onCancelar}
          cargando={cancelando}
          accessibilityLabel={`Cancelar hora del ${formatearFecha(reserva.fecha)} a las ${reserva.hora} con ${reserva.profesional}`}
        />
      )}
    </Tarjeta>
  );
}

const styles = StyleSheet.create({
  pasada: { opacity: 0.75 },
  cabecera: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: theme.spacing.sm },
  fecha: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs,
    flexShrink: 1,
  },
  fechaTexto: { fontSize: theme.font.sm, fontWeight: "700", color: theme.colors.primaryDark },
  etiqueta: {
    fontSize: 12,
    fontWeight: "700",
    color: theme.colors.muted,
    backgroundColor: theme.colors.disabled,
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: 2,
    borderRadius: theme.radius.full,
  },
  profesional: { fontSize: theme.font.lg, fontWeight: "700", color: theme.colors.text },
  especialidad: { fontSize: theme.font.sm, fontWeight: "600", color: theme.colors.primary },
  detalle: { fontSize: theme.font.sm, color: theme.colors.muted },
});
