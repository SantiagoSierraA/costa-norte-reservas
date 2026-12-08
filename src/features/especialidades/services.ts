import { api } from "../../lib/api";
import { Especialidad } from "../../types";

export function obtenerEspecialidades() {
  return api<Especialidad[]>("/especialidades");
}
