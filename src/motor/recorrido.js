// Recorre los pasos de historia.js con un solo funcionamiento para todos los capítulos.
import { reproducirEscena } from "../pantallas/escena.js?v=137";
import { presentarPregunta } from "../pantallas/pregunta.js?v=137";
import { abrirDescansoMitad } from "../pantallas/pausa.js?v=137";
import { precargarImagen, precargarAudio, precargarVideo } from "./medios.js?v=137";
import { VIDEOS_LISTOS, IMAGENES_LISTAS, BURBUJAS_CLIPS, SONIDOS_ESCENAS } from "../../contenido/medios_listos.js?v=137";
import * as P from "../datos/partida.js?v=137";
import { config } from "../../config.js?v=137";

function precargarPaso(paso) {
  if (!paso) return;
  if (paso.tipo === "escena") {
    if (config.escenasOmitidas?.includes(paso.id)) return;
    const tieneVideo = !paso.provisional || VIDEOS_LISTOS.has(paso.id);
    if (tieneVideo && paso.video) precargarVideo(paso.video);
    else if (IMAGENES_LISTAS[paso.id]) precargarImagen(IMAGENES_LISTAS[paso.id]);
    for (const v of paso.voces || []) if (v.audio) precargarAudio(v.audio);
    if (SONIDOS_ESCENAS[paso.id]?.audio) precargarAudio(SONIDOS_ESCENAS[paso.id].audio);
  } else {
    for (const ruta of [paso.clips?.puki, paso.clips?.tuki]) {
      if (!ruta) continue;
      const id = ruta.split("/").pop().replace(/\.mp4$/i, "");
      const tieneVideo = !paso.provisional || VIDEOS_LISTOS.has(id);
      if (tieneVideo) precargarVideo(ruta);
      else if (IMAGENES_LISTAS[id]) precargarImagen(IMAGENES_LISTAS[id]);
      const cfgB = BURBUJAS_CLIPS[id];
      const listaB = Array.isArray(cfgB) ? cfgB : cfgB?.lista;
      for (const b of listaB || []) precargarImagen(b);
    }
    for (const v of [...(paso.pregunta || []), ...(paso.repeticion || []), ...(paso.alTocar?.puki || []), ...(paso.alTocar?.tuki || [])]) {
      if (v.audio) precargarAudio(v.audio);
    }
  }
}

function precargarSiguientes(pasos, actual, hasta, cantidad = 3) {
  for (let j = actual + 1; j <= actual + cantidad && j < pasos.length && j < hasta; j++) {
    precargarPaso(pasos[j]);
  }
}

export function aplanar(historia) {
  const pasos = [];
  for (const c of historia.capitulos) for (const p of c.pasos) pasos.push({ ...p, capitulo: c.id });
  return pasos;
}

export function preguntasDe(historia) {
  return aplanar(historia).filter((p) => p.tipo === "pregunta");
}

// Índice desde donde continuar: el inicio de la última escena registrada.
export function indiceContinuar(pasos, partida) {
  if (!partida.ultimaEscena) return 0;
  const i = pasos.findIndex((p) => p.tipo === "escena" && p.id === partida.ultimaEscena);
  return i < 0 ? 0 : i;
}

export function indiceCapitulo(pasos, capitulo) {
  const i = pasos.findIndex((p) => p.capitulo === capitulo);
  return i < 0 ? 0 : i;
}

// Devuelve "terminada" o "abortada".
export async function correr(app, desde, hasta = Infinity) {
  const pasos = app.pasos;
  document.getElementById("escenario").replaceChildren();   // que no asome la última escena de un recorrido anterior
  for (let i = desde; i < pasos.length && i < hasta; i++) {
    if (app.sesion.abortada) return "abortada";
    const paso = pasos[i];
    if (paso.capitulo === "c4" && !app.profesional && app.partida?.dosPartes && !app.partida.descansoMostrado) {
      app.partida.ultimaEscena = paso.id;
      app.partida.descansoMostrado = true;
      P.pausar(app.partida, true);
      app.guardar();
      const accion = await abrirDescansoMitad(app);
      if (app.sesion.abortada) return "abortada";
      if (accion === "guardar") {
        app.salirAlInicio();
        return "abortada";
      }
      P.reanudarSinSalir(app.partida);
      app.guardar();
    }
    precargarSiguientes(pasos, i, hasta, 3);
    app.mostrarTituloCapitulo(paso.capitulo);
    if (paso.tipo === "escena") {
      if (config.escenasOmitidas?.includes(paso.id)) continue;
      P.escena(app.partida, paso.id);
      app.guardar();
      if ((await reproducirEscena(app, paso)) === "abortada") return "abortada";
    } else {
      const r = P.respuestaDe(app.partida, paso.numero);
      if (!r || r.estado !== "no_presentada") continue;   // las preguntas ya pasadas no se repiten
      if ((await presentarPregunta(app, paso)) === "abortada") return "abortada";
    }
  }
  return app.sesion.abortada ? "abortada" : "terminada";
}
