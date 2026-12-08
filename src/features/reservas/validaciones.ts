export interface FormularioReserva {
  fecha: string;
  hora: string;
  paciente: string;
  rut: string;
  motivo: string;
}

export type ErroresReserva = Partial<Record<keyof FormularioReserva, string>>;

function limpiarRut(rut: string) {
  return rut.replace(/[^0-9kK]/g, "").toUpperCase();
}

// Deja el RUT como 12.345.678-9
export function formatearRut(rut: string) {
  const limpio = limpiarRut(rut);
  if (limpio.length < 2) return limpio;
  const cuerpo = limpio.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${cuerpo}-${limpio.slice(-1)}`;
}

// Calcula el digito verificador con el modulo 11
export function rutValido(rut: string) {
  const limpio = limpiarRut(rut);
  if (!/^\d{7,8}[0-9K]$/.test(limpio)) return false;
  const cuerpo = limpio.slice(0, -1);
  let suma = 0;
  let multiplo = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) {
    suma += Number(cuerpo[i]) * multiplo;
    multiplo = multiplo === 7 ? 2 : multiplo + 1;
  }
  const resto = 11 - (suma % 11);
  const esperado = resto === 11 ? "0" : resto === 10 ? "K" : String(resto);
  return limpio.slice(-1) === esperado;
}

export function validarReserva(form: FormularioReserva) {
  const errores: ErroresReserva = {};
  if (!form.fecha) errores.fecha = "Selecciona una fecha de atención.";
  if (!form.hora) errores.hora = "Selecciona un horario disponible.";
  if (form.paciente.trim().split(/\s+/).length < 2) errores.paciente = "Ingresa nombre y apellido del paciente.";
  if (!form.rut.trim()) errores.rut = "Ingresa el RUT del paciente.";
  else if (!rutValido(form.rut)) errores.rut = "El RUT no es válido. Ejemplo: 12.345.678-5";
  if (form.motivo.trim().length < 5) errores.motivo = "Describe el motivo de consulta (mínimo 5 caracteres).";
  return errores;
}
