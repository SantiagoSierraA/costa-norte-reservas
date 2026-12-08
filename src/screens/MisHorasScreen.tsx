import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { SectionList, StyleSheet, Text, View } from "react-native";
import { EstadoVista } from "../components/EstadoVista";
import { esFutura } from "../features/reservas/agenda";
import { ReservaCard } from "../features/reservas/components/ReservaCard";
import { cancelarReserva, obtenerReservasDetalle, ReservaDetalle } from "../features/reservas/services";
import { confirmar } from "../lib/confirmar";
import { formatearFecha } from "../lib/format";
import { TabProps } from "../navigation/types";
import { theme } from "../theme/theme";

export function MisHorasScreen({ navigation }: TabProps<"MisHoras">) {
  const [reservas, setReservas] = useState<ReservaDetalle[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [aviso, setAviso] = useState<{ tipo: "exito" | "error"; texto: string } | null>(null);
  const [cancelandoId, setCancelandoId] = useState<number | null>(null);

  const cargar = useCallback(async () => {
    setError("");
    try {
      setReservas(await obtenerReservasDetalle());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }, []);

  // Se recarga cada vez que se entra a la pantalla para ver las reservas nuevas
  useFocusEffect(
    useCallback(() => {
      cargar();
      return () => setAviso(null);
    }, [cargar]),
  );

  async function cancelar(reserva: ReservaDetalle) {
    const acepta = await confirmar(
      "¿Cancelar esta hora?",
      `${reserva.profesional}, ${formatearFecha(reserva.fecha)} a las ${reserva.hora}. Esta acción no se puede deshacer.`,
      "Sí, cancelar",
    );
    if (!acepta) return;
    setCancelandoId(reserva.id);
    try {
      await cancelarReserva(reserva.id);
      setReservas((actuales) => actuales.filter((r) => r.id !== reserva.id));
      setAviso({ tipo: "exito", texto: "La hora fue cancelada y el horario quedó disponible." });
    } catch (e) {
      setAviso({ tipo: "error", texto: (e as Error).message });
    } finally {
      setCancelandoId(null);
    }
  }

  if (cargando) return <EstadoVista tipo="cargando" mensaje="Cargando tus horas..." />;
  if (error) return <EstadoVista tipo="error" mensaje={error} accion={{ titulo: "Reintentar", onPress: cargar }} />;

  const proximas = reservas.filter(esFutura);
  const anteriores = reservas.filter((r) => !esFutura(r)).reverse();
  const secciones = [
    { titulo: "Próximas horas", data: proximas },
    { titulo: "Horas anteriores", data: anteriores },
  ].filter((s) => s.data.length > 0);

  return (
    <SectionList
      sections={secciones}
      keyExtractor={(r) => String(r.id)}
      contentContainerStyle={styles.lista}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        aviso ? (
          <View
            style={[styles.aviso, aviso.tipo === "exito" ? styles.avisoExito : styles.avisoError]}
            accessibilityRole="alert"
          >
            <Text style={aviso.tipo === "exito" ? styles.textoExito : styles.textoError}>{aviso.texto}</Text>
          </View>
        ) : undefined
      }
      renderSectionHeader={({ section }) => (
        <Text style={styles.seccion} accessibilityRole="header">
          {section.titulo} ({section.data.length})
        </Text>
      )}
      renderItem={({ item, section }) => (
        <ReservaCard
          reserva={item}
          onCancelar={section.data === proximas ? () => cancelar(item) : undefined}
          cancelando={cancelandoId === item.id}
        />
      )}
      ListEmptyComponent={
        <EstadoVista
          tipo="vacio"
          mensaje="No tienes horas agendadas."
          accion={{ titulo: "Reservar una hora", onPress: () => navigation.navigate("Especialidades") }}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  lista: {
    padding: theme.spacing.md,
    gap: theme.spacing.md,
    width: "100%",
    maxWidth: theme.maxWidth,
    alignSelf: "center",
  },
  seccion: { fontSize: theme.font.lg, fontWeight: "700", color: theme.colors.text, marginTop: theme.spacing.sm },
  aviso: { borderRadius: theme.radius.md, padding: theme.spacing.md },
  avisoExito: { backgroundColor: theme.colors.successSoft },
  avisoError: { backgroundColor: theme.colors.dangerSoft },
  textoExito: { color: theme.colors.success, fontWeight: "600" },
  textoError: { color: theme.colors.danger, fontWeight: "600" },
});
