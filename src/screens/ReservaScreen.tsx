import { useCallback, useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { AppButton } from "../components/AppButton";
import { Avatar } from "../components/Avatar";
import { Campo } from "../components/Campo";
import { Chip } from "../components/Chip";
import { EstadoVista } from "../components/EstadoVista";
import { Tarjeta } from "../components/Tarjeta";
import { obtenerEspecialidad } from "../features/especialidades/services";
import { obtenerProfesional } from "../features/profesionales/services";
import { horariosDelDia, proximasFechas } from "../features/reservas/agenda";
import { crearReserva, obtenerReservasDeProfesional } from "../features/reservas/services";
import { ErroresReserva, formatearRut, validarReserva } from "../features/reservas/validaciones";
import { aTextoFecha, formatearPrecio, nombreDiaCorto, nombreMesCorto } from "../lib/format";
import { StackProps } from "../navigation/types";
import { theme } from "../theme/theme";
import { Profesional, Reserva } from "../types";

export function ReservaScreen({ route, navigation }: StackProps<"Reserva">) {
  const { profesionalId } = route.params;
  const [profesional, setProfesional] = useState<Profesional | null>(null);
  const [especialidad, setEspecialidad] = useState("");
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [form, setForm] = useState({ fecha: "", hora: "", paciente: "", rut: "", motivo: "" });
  const [errores, setErrores] = useState<ErroresReserva>({});
  const [errorEnvio, setErrorEnvio] = useState("");
  const [enviando, setEnviando] = useState(false);

  const cargar = useCallback(async () => {
    setCargando(true);
    setErrorCarga("");
    try {
      const datos = await obtenerProfesional(profesionalId);
      const [esp, ocupadas] = await Promise.all([
        obtenerEspecialidad(datos.especialidadId),
        obtenerReservasDeProfesional(profesionalId),
      ]);
      setProfesional(datos);
      setEspecialidad(esp.nombre);
      setReservas(ocupadas);
    } catch (e) {
      setErrorCarga((e as Error).message);
    } finally {
      setCargando(false);
    }
  }, [profesionalId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const fechas = useMemo(() => (profesional ? proximasFechas(profesional) : []), [profesional]);
  const horarios = useMemo(
    () => (profesional && form.fecha ? horariosDelDia(profesional, form.fecha, reservas) : []),
    [profesional, form.fecha, reservas],
  );

  function cambiar(campo: keyof typeof form, valor: string) {
    setForm((actual) => ({ ...actual, [campo]: valor }));
    setErrores((actual) => ({ ...actual, [campo]: undefined }));
  }

  function elegirFecha(fecha: string) {
    setForm((actual) => ({ ...actual, fecha, hora: "" }));
    setErrores((actual) => ({ ...actual, fecha: undefined }));
  }

  async function confirmar() {
    setErrorEnvio("");
    const encontrados = validarReserva(form);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0 || !profesional) {
      setErrorEnvio("Revisa los campos marcados antes de confirmar.");
      return;
    }
    setEnviando(true);
    try {
      await crearReserva({
        profesionalId,
        fecha: form.fecha,
        hora: form.hora,
        paciente: form.paciente.trim(),
        rut: formatearRut(form.rut),
        motivo: form.motivo.trim(),
      });
      navigation.replace("ReservaConfirmada", {
        profesional: profesional.nombre,
        fecha: form.fecha,
        hora: form.hora,
        paciente: form.paciente.trim(),
      });
    } catch (e) {
      setErrorEnvio((e as Error).message);
      setForm((actual) => ({ ...actual, hora: "" }));
      setReservas(await obtenerReservasDeProfesional(profesionalId).catch(() => reservas));
    } finally {
      setEnviando(false);
    }
  }

  if (cargando) return <EstadoVista tipo="cargando" mensaje="Cargando agenda..." />;
  if (errorCarga || !profesional)
    return <EstadoVista tipo="error" mensaje={errorCarga} accion={{ titulo: "Reintentar", onPress: cargar }} />;

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.contenido} keyboardShouldPersistTaps="handled">
        <Tarjeta style={styles.resumen}>
          <Avatar uri={profesional.imagen} nombre={profesional.nombre} tamano={56} />
          <View style={styles.flex}>
            <Text style={styles.nombre}>{profesional.nombre}</Text>
            <Text style={styles.especialidad}>{especialidad}</Text>
            <Text style={styles.precio}>Consulta: {formatearPrecio(profesional.valorConsulta)}</Text>
          </View>
        </Tarjeta>

        <View style={styles.seccion}>
          <Text style={styles.titulo} accessibilityRole="header">
            1. Fecha de atención
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.fila}>
            {fechas.map((fecha) => {
              const texto = aTextoFecha(fecha);
              const seleccionada = form.fecha === texto;
              return (
                <Chip
                  key={texto}
                  etiqueta={`${nombreDiaCorto(fecha)} ${fecha.getDate()} ${nombreMesCorto(fecha)}`}
                  seleccionado={seleccionada}
                  onPress={() => elegirFecha(texto)}
                />
              );
            })}
          </ScrollView>
          {errores.fecha && <Text style={styles.error}>{errores.fecha}</Text>}
        </View>

        <View style={styles.seccion}>
          <Text style={styles.titulo} accessibilityRole="header">
            2. Horario disponible
          </Text>
          {!form.fecha ? (
            <Text style={styles.ayuda}>Primero elige una fecha para ver los horarios.</Text>
          ) : horarios.every((h) => !h.disponible) ? (
            <Text style={styles.ayuda}>No quedan horarios disponibles este día. Prueba con otra fecha.</Text>
          ) : (
            <View style={styles.grilla}>
              {horarios.map(({ hora, disponible }) => (
                <Chip
                  key={hora}
                  etiqueta={hora}
                  seleccionado={form.hora === hora}
                  deshabilitado={!disponible}
                  onPress={() => cambiar("hora", hora)}
                  accessibilityLabel={disponible ? `Horario ${hora}` : `Horario ${hora}, no disponible`}
                />
              ))}
            </View>
          )}
          {errores.hora && <Text style={styles.error}>{errores.hora}</Text>}
        </View>

        <View style={styles.seccion}>
          <Text style={styles.titulo} accessibilityRole="header">
            3. Datos del paciente
          </Text>
          <Campo
            etiqueta="Nombre completo"
            value={form.paciente}
            onChangeText={(v) => cambiar("paciente", v)}
            placeholder="Ej: Ana María Pérez Soto"
            autoCapitalize="words"
            autoComplete="name"
            error={errores.paciente}
          />
          <Campo
            etiqueta="RUT"
            value={form.rut}
            onChangeText={(v) => cambiar("rut", v)}
            onBlur={() => setForm((actual) => ({ ...actual, rut: formatearRut(actual.rut) }))}
            placeholder="Ej: 12.345.678-5"
            autoCapitalize="characters"
            maxLength={12}
            error={errores.rut}
          />
          <Campo
            etiqueta="Motivo de consulta"
            value={form.motivo}
            onChangeText={(v) => cambiar("motivo", v)}
            placeholder="Cuéntanos brevemente por qué consultas"
            multiline
            maxLength={200}
            style={styles.motivo}
            error={errores.motivo}
          />
        </View>

        {errorEnvio ? (
          <View style={styles.alerta} accessibilityRole="alert">
            <Text style={styles.alertaTexto}>{errorEnvio}</Text>
          </View>
        ) : null}

        <AppButton titulo="Confirmar reserva" icono="checkmark-circle-outline" onPress={confirmar} cargando={enviando} />
      </ScrollView>
    </KeyboardAvoidingView>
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
  resumen: { flexDirection: "row", alignItems: "center", gap: theme.spacing.md },
  nombre: { fontSize: theme.font.md, fontWeight: "700", color: theme.colors.text },
  especialidad: { fontSize: theme.font.sm, fontWeight: "600", color: theme.colors.primary },
  precio: { fontSize: theme.font.sm, color: theme.colors.muted },
  seccion: { gap: theme.spacing.sm },
  titulo: { fontSize: theme.font.lg, fontWeight: "700", color: theme.colors.text },
  fila: { gap: theme.spacing.sm },
  grilla: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm },
  ayuda: { fontSize: theme.font.sm, color: theme.colors.muted },
  error: { fontSize: theme.font.sm, color: theme.colors.danger },
  motivo: { minHeight: 96, textAlignVertical: "top" },
  alerta: {
    backgroundColor: theme.colors.dangerSoft,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
  },
  alertaTexto: { color: theme.colors.danger, fontWeight: "600" },
});
