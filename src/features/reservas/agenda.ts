import { aTextoFecha } from "../../lib/format";
import { Profesional, Reserva } from "../../types";

function ahoraTexto() {
  const ahora = new Date();
  const hora = `${String(ahora.getHours()).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")}`;
  return { fecha: aTextoFecha(ahora), hora };
}

// Dias en que atiende el profesional dentro de las proximas dos semanas
export function proximasFechas(profesional: Profesional, dias = 14) {
  const fechas: Date[] = [];
  const hoy = new Date();
  for (let i = 0; i < dias; i++) {
    const fecha = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + i);
    if (profesional.dias.includes(fecha.getDay())) fechas.push(fecha);
  }
  return fechas;
}

// Un horario no esta disponible si ya tiene reserva o si ya paso
export function horariosDelDia(profesional: Profesional, fecha: string, reservas: Reserva[]) {
  const ahora = ahoraTexto();
  return profesional.horarios.map((hora) => ({
    hora,
    disponible:
      !reservas.some((r) => r.fecha === fecha && r.hora === hora) && !(fecha === ahora.fecha && hora <= ahora.hora),
  }));
}

export function esFutura(reserva: Reserva) {
  const ahora = ahoraTexto();
  return reserva.fecha > ahora.fecha || (reserva.fecha === ahora.fecha && reserva.hora > ahora.hora);
}
