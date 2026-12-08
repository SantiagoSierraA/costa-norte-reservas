import { api } from "../../lib/api";
import { Profesional } from "../../types";

export function obtenerProfesionales() {
  return api<Profesional[]>("/profesionales");
}

export function obtenerProfesional(id: number) {
  return api<Profesional>(`/profesionales/${id}`);
}

// Busqueda sin distinguir tildes ni mayusculas
export function normalizar(texto: string) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}
