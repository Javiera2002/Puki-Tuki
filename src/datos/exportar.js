// Arma y descarga el JSON de una partida (contracts/exportacion-json.md).
import { sumaPorGrupo } from "./puntaje.js";

const NOTA = "Hipótesis de diseño; no comparable con los puntos de corte del SDQ.";

export function armarJSON(partida) {
  // FR-019: nombre del niño, curso, observaciones y respaldo de adultos quedan fuera del JSON exportado.
  const { practica, respuestas, eventos, formato, quienPrueba, curso, observaciones, adultos, esPrueba, descansoMostrado, ...datos } = partida;
  const sumas = sumaPorGrupo(respuestas);
  const pr = practica
    ? { estado: practica.estado, posicion: practica.posicion, presentaciones: practica.presentaciones,
        tiempoHastaConfirmarMs: practica.tiempoHastaConfirmarMs, movimientosBarra: practica.movimientosBarra }
    : null;
  return {
    formato: formato || "pukituki.partida.v1",
    partida: datos,
    practica: pr,
    respuestas: respuestas.map((r) => ({ ...r })),
    puntajes: { nota: NOTA, ...sumas },
    eventos: (eventos || []).map((e) => ({ ...e })),
  };
}

// Valida y reconstruye una partida desde un archivo JSON exportado por la app.
export function parsearJSONImportado(texto, preguntasBase = []) {
  let j;
  try {
    j = JSON.parse(texto);
  } catch (e) {
    return { error: "invalido" };
  }
  if (!j || j.formato !== "pukituki.partida.v1" || !j.partida?.codigo || !Array.isArray(j.respuestas)) {
    return { error: "formato" };
  }
  const baseMap = new Map(preguntasBase.filter((q) => q.numero > 0).map((q) => [q.numero, q]));
  const respuestas = j.respuestas.map((r) => {
    const meta = baseMap.get(r.numero) || {};
    return {
      numero: r.numero,
      contenido: r.contenido || meta.contenido || "",
      items: Array.isArray(r.items) && r.items.length ? r.items : (meta.items || []),
      grupo: r.grupo || meta.grupo || "sdq_emocional",
      dificultad: r.dificultad || meta.dificultad || "puki",
      estado: r.estado || "no_presentada",
      posicion: r.posicion ?? null,
      posicionOrientada: r.posicionOrientada ?? null,
      puntaje: r.puntaje ?? null,
      tiempoHastaConfirmarMs: r.tiempoHastaConfirmarMs ?? null,
      presentaciones: r.presentaciones ?? 0,
      toquesClip: r.toquesClip || { puki: 0, tuki: 0 },
      movimientosBarra: r.movimientosBarra ?? 0,
      ultimaPosicionSinConfirmar: r.ultimaPosicionSinConfirmar ?? null,
    };
  });
  return {
    partida: {
      formato: "pukituki.partida.v1",
      ...j.partida,
      quienPrueba: "",
      curso: "",
      esPrueba: false,
      observaciones: "",
      adultos: {},
      practica: j.practica || null,
      respuestas,
      eventos: Array.isArray(j.eventos) ? j.eventos : [],
    },
  };
}

export function nombreArchivo(partida) {
  const f = (partida.inicio || "").slice(0, 16).replace(/[-:]/g, "").replace("T", "-");
  return `puki-tuki_${partida.codigo}_${f}.json`;
}

export function textoJSON(partida) {
  return JSON.stringify(armarJSON(partida), null, 2);
}

// Vía principal: descarga con enlace.
export function descargar(partida) {
  const blob = new Blob([textoJSON(partida)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreArchivo(partida);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function puedeCompartir(partida) {
  try {
    if (typeof navigator === "undefined") return false;
    const ua = navigator.userAgent || "";
    const esMovilOTablet = /Android|iPhone|iPad|iPod|Mobile/i.test(ua)
      || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
      || Boolean(typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)")?.matches);
    if (!esMovilOTablet) return false;
    const f = new File([textoJSON(partida)], nombreArchivo(partida), { type: "application/json" });
    return !!(navigator.canShare && navigator.canShare({ files: [f] }));
  } catch (e) {
    return false;
  }
}

export async function compartir(partida) {
  const f = new File([textoJSON(partida)], nombreArchivo(partida), { type: "application/json" });
  await navigator.share({ files: [f], title: nombreArchivo(partida) });
}
