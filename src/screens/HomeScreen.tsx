import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { AppButton } from "../components/AppButton";
import { EstadoVista } from "../components/EstadoVista";
import { Tarjeta } from "../components/Tarjeta";
import { obtenerEspecialidades } from "../features/especialidades/services";
import { esFutura } from "../features/reservas/agenda";
import { obtenerReservasDetalle, ReservaDetalle } from "../features/reservas/services";
import { formatearFecha } from "../lib/format";
import { TabProps } from "../navigation/types";
import { theme } from "../theme/theme";
import { Especialidad } from "../types";

export function HomeScreen({ navigation }: TabProps<"Inicio">) {
  const [especialidades, setEspecialidades] = useState<Especialidad[]>([]);
  const [proxima, setProxima] = useState<ReservaDetalle | undefined>();
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const { width } = useWindowDimensions();
  const columnas = width >= 600 ? 3 : 2;

  const cargar = useCallback(async () => {
    setError("");
    try {
      const [listaEspecialidades, reservas] = await Promise.all([obtenerEspecialidades(), obtenerReservasDetalle()]);
      setEspecialidades(listaEspecialidades);
      setProxima(reservas.find(esFutura));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }, []);

  // Al volver al inicio se actualiza la proxima hora
  useFocusEffect(
    useCallback(() => {
      cargar();
    }, [cargar]),
  );

  if (cargando) return <EstadoVista tipo="cargando" mensaje="Cargando..." />;
  if (error) return <EstadoVista tipo="error" mensaje={error} accion={{ titulo: "Reintentar", onPress: cargar }} />;

  return (
    <ScrollView contentContainerStyle={styles.contenido}>
      <View style={styles.marca}>
        <View style={styles.logo}>
          <Ionicons name="medical" size={32} color="#FFFFFF" />
        </View>
        <View style={styles.flex}>
          <Text style={styles.nombreCentro} accessibilityRole="header">
            Centro Médico Costa Norte
          </Text>
          <Text style={styles.lema}>Tu salud, a un toque de distancia</Text>
        </View>
      </View>

      <Text style={styles.bienvenida}>
        ¡Bienvenido! Reserva tu hora médica sin llamar ni hacer filas: elige una especialidad, un profesional y el
        horario que más te acomode.
      </Text>

      <View style={styles.seccion}>
        <Text style={styles.titulo} accessibilityRole="header">
          Tu próxima hora
        </Text>
        {proxima ? (
          <Tarjeta style={styles.proxima}>
            <View style={styles.filaFecha}>
              <Ionicons name="time-outline" size={20} color={theme.colors.primaryDark} />
              <Text style={styles.fecha}>
                {formatearFecha(proxima.fecha)} · {proxima.hora}
              </Text>
            </View>
            <Text style={styles.profesional}>{proxima.profesional}</Text>
            <Text style={styles.especialidad}>{proxima.especialidad}</Text>
            <AppButton
              titulo="Ver mis horas"
              variante="secundario"
              onPress={() => navigation.navigate("MisHoras")}
            />
          </Tarjeta>
        ) : (
          <Tarjeta>
            <Text style={styles.sinHora}>No tienes horas agendadas por ahora.</Text>
            <AppButton titulo="Reservar una hora" icono="add-circle-outline" onPress={() => navigation.navigate("Especialidades")} />
          </Tarjeta>
        )}
      </View>

      <View style={styles.accesos}>
        <Acceso
          icono="people-outline"
          titulo="Especialidades"
          detalle="Busca profesionales"
          onPress={() => navigation.navigate("Especialidades")}
        />
        <Acceso
          icono="calendar-outline"
          titulo="Mis horas"
          detalle="Revisa o cancela"
          onPress={() => navigation.navigate("MisHoras")}
        />
      </View>

      <View style={styles.seccion}>
        <Text style={styles.titulo} accessibilityRole="header">
          Especialidades médicas
        </Text>
        <View style={styles.grilla}>
          {especialidades.map((e) => (
            <Pressable
              key={e.id}
              onPress={() => navigation.navigate("Especialidades", { especialidadId: e.id })}
              accessibilityRole="button"
              accessibilityLabel={`Ver profesionales de ${e.nombre}`}
              style={({ pressed }) => [
                styles.especialidadItem,
                { width: `${100 / columnas - 3}%` },
                pressed && styles.presionado,
              ]}
            >
              <Ionicons name={e.icono as keyof typeof Ionicons.glyphMap} size={28} color={theme.colors.primary} />
              <Text style={styles.especialidadNombre}>{e.nombre}</Text>
            </Pressable>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

interface AccesoProps {
  icono: keyof typeof Ionicons.glyphMap;
  titulo: string;
  detalle: string;
  onPress: () => void;
}

function Acceso({ icono, titulo, detalle, onPress }: AccesoProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${titulo}: ${detalle}`}
      style={({ pressed }) => [styles.acceso, pressed && styles.presionado]}
    >
      <Ionicons name={icono} size={28} color="#FFFFFF" />
      <Text style={styles.accesoTitulo}>{titulo}</Text>
      <Text style={styles.accesoDetalle}>{detalle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  contenido: {
    padding: theme.spacing.md,
    gap: theme.spacing.lg,
    width: "100%",
    maxWidth: theme.maxWidth,
    alignSelf: "center",
  },
  marca: { flexDirection: "row", alignItems: "center", gap: theme.spacing.md },
  logo: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  nombreCentro: { fontSize: theme.font.xl, fontWeight: "800", color: theme.colors.text },
  lema: { fontSize: theme.font.sm, color: theme.colors.muted },
  bienvenida: { fontSize: theme.font.md, color: theme.colors.text, lineHeight: 24 },
  seccion: { gap: theme.spacing.sm },
  titulo: { fontSize: theme.font.lg, fontWeight: "700", color: theme.colors.text },
  proxima: { borderLeftWidth: 6, borderLeftColor: theme.colors.primary },
  filaFecha: { flexDirection: "row", alignItems: "center", gap: theme.spacing.xs },
  fecha: { fontSize: theme.font.md, fontWeight: "700", color: theme.colors.primaryDark },
  profesional: { fontSize: theme.font.lg, fontWeight: "700", color: theme.colors.text },
  especialidad: { fontSize: theme.font.sm, fontWeight: "600", color: theme.colors.primary },
  sinHora: { fontSize: theme.font.md, color: theme.colors.muted },
  accesos: { flexDirection: "row", gap: theme.spacing.md },
  acceso: {
    flex: 1,
    minHeight: 112,
    padding: theme.spacing.md,
    borderRadius: theme.radius.lg,
    backgroundColor: theme.colors.primary,
    gap: theme.spacing.xs,
    justifyContent: "flex-end",
  },
  accesoTitulo: { fontSize: theme.font.md, fontWeight: "700", color: "#FFFFFF" },
  accesoDetalle: { fontSize: theme.font.sm, color: theme.colors.primarySoft },
  grilla: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm, justifyContent: "space-between" },
  especialidadItem: {
    minHeight: 96,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.disabled,
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.sm,
  },
  especialidadNombre: { fontSize: theme.font.sm, fontWeight: "600", color: theme.colors.text, textAlign: "center" },
  presionado: { opacity: 0.8 },
});
