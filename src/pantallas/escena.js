// Cuento: capas de video (o imagen/tarjeta provisional), voz en off, subtítulo arriba y controles.
import { el, aviso } from "./ui.js";
import { crearEspera } from "../motor/temporizador.js";
import { reproducirVoces, cargarVideo, cortarVoz, reproducirEfectoEscena, cortarEfectosEscena } from "../motor/medios.js?v=91";
import { VIDEOS_LISTOS, VIDEOS_CON_SONIDO, VIDEOS_CONTINUOS, IMAGENES_LISTAS, COMPARACIONES_ESCENAS, SONIDOS_ESCENAS } from "../../contenido/medios_listos.js?v=91";
import * as P from "../datos/partida.js?v=91";
import { config } from "../../config.js?v=91";
import { textosRevision } from "../../contenido/textos_revision.js?v=91";

export function tarjetaProvisional(titulo, descripcion, clase = "", etiqueta = "provisional") {
  return el("div", { class: "tarjeta-provisional " + clase },
    el("div", { class: "etiqueta-prov" }, etiqueta),
    el("div", { class: "tarjeta-titulo" }, titulo),
    el("div", { class: "tarjeta-desc" }, descripcion || ""),
    el("div", { class: "tarjeta-voz" }));
}

// Devuelve "ok" o "abortada".
export async function reproducirEscena(app, paso) {
  const tApp = textosRevision(app.idiomaActual ? app.idiomaActual() : "es").app;
  const lienzo = document.getElementById("escenario");
  const previo = lienzo.querySelector("video[data-sigue-en]");
  const reusaVideo = previo && previo.dataset.sigueEn === paso.id;

  let video = null;
  let tarjeta = null;
  const tieneVideo = !paso.provisional || VIDEOS_LISTOS.has(paso.id);
  const conSonido = VIDEOS_CON_SONIDO.has(paso.id);
  const imgSrc = IMAGENES_LISTAS[paso.id];
  const sigueEn = VIDEOS_CONTINUOS[paso.id] || null;

  if (reusaVideo) {
    video = previo;
    delete video.dataset.sigueEn;
  } else {
    lienzo.replaceChildren();
    if (tieneVideo) {
      video = await cargarVideo(paso.video, { conSonido });
      if (!video) {
        P.fallaTecnica(app.partida, null, paso.video);
        app.guardar();
        aviso(tApp.errorVideo.replace("{archivo}", paso.video), { cerrarLabel: tApp.cerrarAviso });
        tarjeta = tarjetaProvisional(`${paso.id} · ${paso.titulo}`, tApp.videoNoDisponible, "escena", tApp.provisional);
        lienzo.append(tarjeta);
      } else {
        video.className = "video-escena";
        if (sigueEn) video.dataset.sigueEn = sigueEn;
        lienzo.append(video);
      }
    } else if (imgSrc) {
      lienzo.append(el("img", { class: "video-escena", src: imgSrc, alt: paso.titulo }));
    } else {
      tarjeta = tarjetaProvisional(`${paso.id} · ${paso.titulo}`, paso.descripcion, "escena", tApp.provisional);
      lienzo.append(tarjeta);
    }
  }
  if (app.sesion.abortada) return "abortada";

  // Un video espera a terminar, salvo que continúe en la escena siguiente (ej. I-02 -> I-03):
  // entonces se pasa apenas termina la voz. Una imagen o tarjeta pasa poco después de su voz
  // (config.msTrasVoz) o, si no tiene voz, después de config.msEscenaSinVoz.
  const finVideo = video && !sigueEn
    ? new Promise((res) => { if (video.ended) res(); else video.onended = res; })
    : null;
  const pausaFija = (ms) => new Promise((res) => app.registrarEspera(crearEspera(ms / app.velocidad, res)));
  const muestraVoz = (clave) => { if (tarjeta) tarjeta.querySelector(".tarjeta-voz").textContent = clave ? `"${app.textosEs[clave] ?? ""}"` : ""; };
  app.voz = muestraVoz;

  // Efectos de sonido puntuales de la escena (propuesta, ElevenLabs / audio original de Flow).
  const sfx = SONIDOS_ESCENAS[paso.id] || null;
  let esperaSfx = null;
  const limpiarSfx = () => {
    if (esperaSfx) { esperaSfx.cancelar(); esperaSfx = null; }
    cortarEfectosEscena();
  };
  if (sfx && sfx.momento === "antes") {
    await Promise.race([
      reproducirEfectoEscena(sfx.audio, { volumen: sfx.volumen, esperar: true }),
      app.sesion.promesaAborto,
    ]);
    if (app.sesion.abortada) { limpiarSfx(); return "abortada"; }
  } else if (sfx && sfx.momento === "inicio") {
    if (sfx.demoraMs) {
      esperaSfx = crearEspera(sfx.demoraMs / app.velocidad, () => {
        if (!app.sesion.abortada) reproducirEfectoEscena(sfx.audio, { volumen: sfx.volumen });
      });
      app.registrarEspera(esperaSfx);
    } else {
      reproducirEfectoEscena(sfx.audio, { volumen: sfx.volumen });
    }
  }

  // Si es una escena de comparación (ej. C1-07, C2-14, C2-17), enfocar suavemente a cada personaje cuando la voz lo nombra.
  const comp = COMPARACIONES_ESCENAS[paso.id];
  const elemVisual = lienzo.querySelector(".video-escena");
  const esperasComp = [];
  if (comp && elemVisual) {
    const segundo = comp.primero === "puki" ? "tuki" : "puki";
    elemVisual.classList.add("escena-comparacion", `foco-${comp.primero}`);
    const e1 = crearEspera(comp.cambioMs / (app.velocidad * (config.velocidadVoces || 1)), () => {
      elemVisual.classList.remove(`foco-${comp.primero}`);
      elemVisual.classList.add(`foco-${segundo}`);
    });
    const e2 = crearEspera(comp.finMs / (app.velocidad * (config.velocidadVoces || 1)), () => {
      elemVisual.classList.remove(`foco-${comp.primero}`, `foco-${segundo}`);
    });
    app.registrarEspera(e1);
    app.registrarEspera(e2);
    esperasComp.push(e1, e2);
  }

  // Si el video trae su propio diálogo hablado (ej. C1-02), omitir las voces provisionales del navegador.
  const vocesAReproducir = video && conSonido ? paso.voces.filter((v) => !v.provisional) : paso.voces;
  const voces = await reproducirVoces(vocesAReproducir, app.textosEs);
  app.voz = null;
  esperasComp.forEach((e) => e.cancelar());
  if (elemVisual) elemVisual.classList.remove("foco-puki", "foco-tuki");
  if (voces && voces.falla) {
    P.fallaTecnica(app.partida, null, voces.falla);
    app.guardar();
    aviso(tApp.errorAudio.replace("{archivo}", voces.falla), { cerrarLabel: tApp.cerrarAviso });
  }
  if (app.sesion.abortada) { cortarVoz(); limpiarSfx(); return "abortada"; }
  const sfxDespues = sfx && sfx.momento === "despues"
    ? reproducirEfectoEscena(sfx.audio, { volumen: sfx.volumen, esperar: true })
    : null;
  const resto = finVideo || (video ? null : pausaFija(vocesAReproducir.length ? config.msTrasVoz : config.msEscenaSinVoz));
  const esperaFinal = sfxDespues && resto
    ? Promise.all([resto, sfxDespues])
    : (sfxDespues || resto);
  if (esperaFinal) await Promise.race([esperaFinal, app.sesion.promesaAborto]);
  limpiarSfx();
  return app.sesion.abortada ? "abortada" : "ok";
}
