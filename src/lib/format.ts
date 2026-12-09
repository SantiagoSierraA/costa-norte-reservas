const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function formatearPrecio(valor: number) {
  return "$" + valor.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

// Las fechas se guardan como "AAAA-MM-DD" para comparar y ordenar como texto
export function aTextoFecha(fecha: Date) {
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

export function aFecha(texto: string) {
  const [anio, mes, dia] = texto.split("-").map(Number);
  return new Date(anio, mes - 1, dia);
}

export function formatearFecha(texto: string) {
  const fecha = aFecha(texto);
  return `${DIAS[fecha.getDay()]} ${fecha.getDate()} de ${MESES[fecha.getMonth()]} ${fecha.getFullYear()}`;
}

export function nombreDiaCorto(fecha: Date) {
  return DIAS[fecha.getDay()].slice(0, 3);
}

export function nombreMesCorto(fecha: Date) {
  return MESES[fecha.getMonth()];
}
