import { api } from "../../lib/api";
import { NuevaReserva, Reserva } from "../../types";
import { obtenerEspecialidades } from "../especialidades/services";
import { obtenerProfesionales } from "../profesionales/services";

export interface ReservaDetalle extends Reserva {
  profesional: string;
  especialidad: string;
}

export function obtenerReservas() {
  return api<Reserva[]>("/reservas?_sort=fecha,hora&_order=asc,asc");
}

// Junta cada reserva con el nombre del profesional y su especialidad
export async function obtenerReservasDetalle(): Promise<ReservaDetalle[]> {
  const [reservas, profesionales, especialidades] = await Promise.all([
    obtenerReservas(),
    obtenerProfesionales(),
    obtenerEspecialidades(),
  ]);
  return reservas.map((r) => {
    const profesional = profesionales.find((p) => p.id === r.profesionalId);
    const especialidad = especialidades.find((e) => e.id === profesional?.especialidadId);
    return { ...r, profesional: profesional?.nombre ?? "Profesional", especialidad: especialidad?.nombre ?? "" };
  });
}

export function obtenerReservasDeProfesional(profesionalId: number) {
  return api<Reserva[]>(`/reservas?profesionalId=${profesionalId}`);
}

// Se vuelve a consultar el horario justo antes de guardar para no reservarlo dos veces
export async function crearReserva(reserva: NuevaReserva) {
  const ocupadas = await api<Reserva[]>(
    `/reservas?profesionalId=${reserva.profesionalId}&fecha=${reserva.fecha}&hora=${reserva.hora}`,
  );
  if (ocupadas.length > 0) throw new Error("Ese horario acaba de ser reservado. Elige otro.");
  return api<Reserva>("/reservas", { method: "POST", body: JSON.stringify(reserva) });
}

// Al eliminar la reserva el horario vuelve a quedar disponible
export function cancelarReserva(id: number) {
  return api<object>(`/reservas/${id}`, { method: "DELETE" });
}
