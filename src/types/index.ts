export interface Especialidad {
  id: number;
  nombre: string;
  descripcion: string;
  icono: string;
}

export interface Profesional {
  id: number;
  nombre: string;
  especialidadId: number;
  descripcion: string;
  valorConsulta: number;
  imagen: string;
  dias: number[];
  horarios: string[];
}

export interface Reserva {
  id: number;
  profesionalId: number;
  fecha: string;
  hora: string;
  paciente: string;
  rut: string;
  motivo: string;
}

export type NuevaReserva = Omit<Reserva, "id">;
