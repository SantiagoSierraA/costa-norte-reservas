import { api } from "../../lib/api";
import { NuevaReserva, Reserva } from "../../types";

export function obtenerReservas() {
  return api<Reserva[]>("/reservas?_sort=fecha,hora&_order=asc,asc");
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
