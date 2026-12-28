// Candado para ver resultados: una multiplicación o división que el adulto resuelve de cabeza.
import { config } from "../../config.js?v=132";

// "12 × 10" → { texto: "12 × 10", resultado: 120 }. Acepta × o x, ÷ o /.
export function leerOperacion(texto) {
  const m = String(texto).match(/^\s*(\d+)\s*([×x*÷/])\s*(\d+)\s*$/);
  if (!m) throw new Error(`Operación no válida: ${texto}`);
  const a = Number(m[1]);
  const b = Number(m[3]);
  const dividir = m[2] === "÷" || m[2] === "/";
  const resultado = dividir ? a / b : a * b;
  if (!Number.isInteger(resultado)) throw new Error(`La división no da entero: ${texto}`);
  return { texto: `${a} ${dividir ? "÷" : "×"} ${b}`, resultado };
}

// Elige una operación al azar, distinta de la anterior si la lista tiene más de una.
export function elegirOperacion(lista = config.operacionesCandado, anterior = null, azar = Math.random) {
  const ops = lista.map(leerOperacion);
  const opciones = ops.length > 1 && anterior ? ops.filter((o) => o.texto !== anterior.texto) : ops;
  return opciones[Math.floor(azar() * opciones.length) % opciones.length];
}

// La respuesta se escribe con dígitos; se ignoran espacios y puntos de miles.
export function esCorrecta(operacion, respuesta) {
  const limpio = String(respuesta ?? "").replace(/[\s.]/g, "");
  return /^\d+$/.test(limpio) && Number(limpio) === operacion.resultado;
}
