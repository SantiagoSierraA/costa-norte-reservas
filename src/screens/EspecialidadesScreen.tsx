import { Ionicons } from "@expo/vector-icons";
import { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { Chip } from "../components/Chip";
import { EstadoVista } from "../components/EstadoVista";
import { obtenerEspecialidades } from "../features/especialidades/services";
import { ProfesionalCard } from "../features/profesionales/components/ProfesionalCard";
import { normalizar, obtenerProfesionales } from "../features/profesionales/services";
import { TabProps } from "../navigation/types";
import { theme } from "../theme/theme";
import { Especialidad, Profesional } from "../types";

export function EspecialidadesScreen({ route, navigation }: TabProps<"Especialidades">) {
  const [especialidades, setEspecialidades] = useState<Especialidad[]>([]);
  const [profesionales, setProfesionales] = useState<Profesional[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [especialidadId, setEspecialidadId] = useState<number | null>(null);
  const { width } = useWindowDimensions();
  const columnas = width >= 760 ? 2 : 1;

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      const [listaEspecialidades, listaProfesionales] = await Promise.all([
        obtenerEspecialidades(),
        obtenerProfesionales(),
      ]);
      setEspecialidades(listaEspecialidades);
      setProfesionales(listaProfesionales);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Desde el inicio se puede llegar con una especialidad ya elegida
  useEffect(() => {
    if (route.params?.especialidadId) setEspecialidadId(route.params.especialidadId);
  }, [route.params]);

  const nombreEspecialidad = (id: number) => especialidades.find((e) => e.id === id)?.nombre ?? "";

  const resultados = useMemo(() => {
    const texto = normalizar(busqueda);
    return profesionales.filter(
      (p) =>
        (especialidadId === null || p.especialidadId === especialidadId) &&
        normalizar(p.nombre).includes(texto),
    );
  }, [profesionales, busqueda, especialidadId]);

  function limpiarFiltros() {
    setBusqueda("");
    setEspecialidadId(null);
  }

  if (cargando) return <EstadoVista tipo="cargando" mensaje="Cargando profesionales..." />;
  if (error) return <EstadoVista tipo="error" mensaje={error} accion={{ titulo: "Reintentar", onPress: cargar }} />;

  return (
    <FlatList
      key={columnas}
      data={resultados}
      numColumns={columnas}
      keyExtractor={(p) => String(p.id)}
      columnWrapperStyle={columnas > 1 ? styles.fila : undefined}
      contentContainerStyle={styles.lista}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <View style={styles.filtros}>
          <View style={styles.buscador}>
            <Ionicons name="search" size={20} color={theme.colors.muted} />
            <TextInput
              value={busqueda}
              onChangeText={setBusqueda}
              placeholder="Buscar profesional por nombre"
              placeholderTextColor={theme.colors.muted}
              accessibilityLabel="Buscar profesional por nombre"
              style={styles.inputBusqueda}
              returnKeyType="search"
            />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chips}
            accessibilityLabel="Filtrar por especialidad"
          >
            <Chip etiqueta="Todas" seleccionado={especialidadId === null} onPress={() => setEspecialidadId(null)} />
            {especialidades.map((e) => (
              <Chip
                key={e.id}
                etiqueta={e.nombre}
                seleccionado={especialidadId === e.id}
                onPress={() => setEspecialidadId(e.id)}
                accessibilityLabel={`Filtrar por ${e.nombre}`}
              />
            ))}
          </ScrollView>
          <Text style={styles.contador} accessibilityLiveRegion="polite">
            {resultados.length} {resultados.length === 1 ? "profesional encontrado" : "profesionales encontrados"}
            {especialidadId !== null && ` en ${nombreEspecialidad(especialidadId)}`}
          </Text>
        </View>
      }
      renderItem={({ item }) => (
        <View style={styles.celda}>
          <ProfesionalCard
            profesional={item}
            especialidad={nombreEspecialidad(item.especialidadId)}
            onReservar={() => navigation.navigate("Reserva", { profesionalId: item.id })}
          />
        </View>
      )}
      ListEmptyComponent={
        <EstadoVista
          tipo="vacio"
          mensaje="No encontramos profesionales con esos filtros."
          accion={{ titulo: "Limpiar filtros", onPress: limpiarFiltros }}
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
    maxWidth: theme.maxWidth * 1.5,
    alignSelf: "center",
  },
  fila: { gap: theme.spacing.md },
  celda: { flex: 1 },
  filtros: { gap: theme.spacing.md },
  buscador: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    minHeight: theme.touch,
    paddingHorizontal: theme.spacing.md,
    borderWidth: 1.5,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
  },
  inputBusqueda: { flex: 1, fontSize: theme.font.md, color: theme.colors.text, minHeight: theme.touch },
  chips: { gap: theme.spacing.sm },
  contador: { fontSize: theme.font.sm, color: theme.colors.muted },
});
