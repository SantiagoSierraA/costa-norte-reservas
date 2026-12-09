import { api } from "../../lib/api";
import { Especialidad } from "../../types";

export function obtenerEspecialidades() {
  return api<Especialidad[]>("/especialidades");
}

export function obtenerEspecialidad(id: number) {
  return api<Especialidad>(`/especialidades/${id}`);
}
