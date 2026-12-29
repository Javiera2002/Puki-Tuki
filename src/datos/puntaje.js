// Puntaje (Decisión A de la spec). Hipótesis de diseño: no comparable con los puntos de corte del SDQ.
import { config } from "../../config.js?v=135";

// posicion: -100 (Puki) a +100 (Tuki). Devuelve +100 = personaje con la dificultad.
export function orientar(posicion, dificultad) {
  if (posicion == null || !dificultad) return null;
  return dificultad === "tuki" ? posicion : -posicion;
}

export function esCentro(posicion, margen = config.margenCentro) {
  return posicion != null && Math.abs(posicion) <= margen;
}

export function puntaje(orientada, margen = config.margenCentro, limite = config.limitePuntaje1) {
  if (orientada == null) return null;
  if (orientada <= margen) return 0;
  if (orientada <= limite) return 1;
  return 2;
}

export const GRUPOS = {
  sdq_emocional: { nombre: "SDQ · Síntomas emocionales", maximo: 10, preguntas: 5 },
  sdq_pares: { nombre: "SDQ · Problemas con compañeros", maximo: 10, preguntas: 5 },
  psc_extra: { nombre: "Contenido PSC-17", maximo: 6, preguntas: 3 },
};

// respuestas: lista con {grupo, estado, puntaje}
export function sumaPorGrupo(respuestas) {
  const out = {};
  for (const [g, info] of Object.entries(GRUPOS)) {
    const del = respuestas.filter((r) => r.grupo === g);
    const validas = del.filter((r) => r.estado === "respondida" || r.estado === "centro");
    out[g] = {
      suma: validas.reduce((a, r) => a + (r.puntaje ?? 0), 0),
      respondidas: validas.length,
      faltan: info.preguntas - validas.length,
    };
  }
  return out;
}

// Resumen global de puntajes: total exploratorio (13 ítems, máx. 26), recuento con dificultad y SDQ internalizante (10 ítems, máx. 20).
export function resumenPuntaje(respuestas) {
  const porGrupo = sumaPorGrupo(respuestas);
  const validas = respuestas.filter((r) => r.estado === "respondida" || r.estado === "centro");
  const preguntas = Object.values(GRUPOS).reduce((a, info) => a + info.preguntas, 0);
  const maximo = Object.values(GRUPOS).reduce((a, info) => a + info.maximo, 0);
  const suma = validas.reduce((a, r) => a + (r.puntaje ?? 0), 0);
  const conDificultad = validas.filter((r) => (r.puntaje ?? 0) > 0).length;
  const sdqInternalizante = {
    suma: (porGrupo.sdq_emocional?.suma ?? 0) + (porGrupo.sdq_pares?.suma ?? 0),
    maximo: GRUPOS.sdq_emocional.maximo + GRUPOS.sdq_pares.maximo,
    respondidas: (porGrupo.sdq_emocional?.respondidas ?? 0) + (porGrupo.sdq_pares?.respondidas ?? 0),
    preguntas: GRUPOS.sdq_emocional.preguntas + GRUPOS.sdq_pares.preguntas,
  };
  return {
    suma,
    maximo,
    respondidas: validas.length,
    preguntas,
    faltan: preguntas - validas.length,
    conDificultad,
    sdqInternalizante,
    porGrupo,
  };
}
