// Cuento: capas de video (o imagen/tarjeta provisional), voz en off, subtítulo arriba y controles.
import { el, aviso } from "./ui.js";
import { crearEspera } from "../motor/temporizador.js";
import { reproducirVoces, cargarVideo, cortarVoz, reproducirEfectoEscena, cortarEfectosEscena, liberarVideo } from "../motor/medios.js?v=132";
import { VIDEOS_LISTOS, VIDEOS_CON_SONIDO, VIDEOS_CONTINUOS, IMAGENES_LISTAS, COMPARACIONES_ESCENAS, SONIDOS_ESCENAS, RETRASO_VOCES } from "../../contenido/medios_listos.js?v=132";
import * as P from "../datos/partida.js?v=132";
import { config } from "../../config.js?v=132";
import { textosRevision } from "../../contenido/textos_revision.js?v=132";

export function tarjetaProvisional(titulo, descripcion, clase = "", etiqueta = "provisional") {
  return el("div", { class: "tarjeta-provisional " + clase },
    el("div", { class: "etiqueta-prov" }, etiqueta),
    el("div", { class: "tarjeta-titulo" }, titulo),
    el("div", { class: "tarjeta-desc" }, descripcion || ""),
    el("div", { class: "tarjeta-voz" }));
}

// Pone la escena nueva encima de la anterior y retira la anterior recién cuando la nueva ya se ve,
// para que entre una y otra no quede la pantalla vacía (se percibía como parpadeo).
// La nueva aparece con un fundido corto (config.fundidoEscenasMs) sobre la anterior, sin atrasar la voz.
async function mostrarEscena(lienzo, nuevo) {
  const anteriores = [...lienzo.children];
  const ms = config.fundidoEscenasMs || 0;
  if (ms && nuevo.animate) nuevo.style.opacity = "0";
  lienzo.append(nuevo);
  if (anteriores.length) {
    const medio = nuevo.matches("video, img") ? nuevo : nuevo.querySelector("video, img");
    await Promise.race([cuadroVisible(medio), new Promise((res) => setTimeout(res, 400))]);
  }
  const retirar = () => anteriores.forEach((n) => {
    if (n.tagName === "VIDEO") liberarVideo(n);
    else n.querySelectorAll?.("video").forEach(liberarVideo);
    n.remove();
  });
  if (!ms || !nuevo.animate) return retirar();
  nuevo.style.opacity = "";
  const fundido = nuevo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: "ease-in-out" });
  // con reloj propio: si la página está en segundo plano, la animación se detiene y las escenas se acumularían
  setTimeout(() => { fundido.cancel(); retirar(); }, ms + 20);
}

function cuadroVisible(medio) {
  if (!medio) return Promise.resolve();
  if (medio.tagName === "IMG") return medio.decode().catch(() => {});
  if (!medio.requestVideoFrameCallback) return new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res)));
  return new Promise((res) => medio.requestVideoFrameCallback(() => requestAnimationFrame(res)));
}

// Marco que recorta la escena para acercar la imagen a un personaje.
function marcoConZoom(medio) {
  medio.className = "medio-zoom";
  return el("div", { class: "video-escena marco-zoom" }, medio);
}
function acercar(medio, quien, foco) {
  medio.parentElement.classList.remove("foco-puki", "foco-tuki");
  medio.parentElement.classList.add(`foco-${quien}`);   // borde del color del personaje
  const mover = (c) => Math.min(0, Math.max(100 - 100 * foco.zoom, 50 - c * foco.zoom));
  medio.style.transform = `translate(${mover(foco.x)}%, ${mover(foco.y)}%) scale(${foco.zoom})`;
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
  const comp = COMPARACIONES_ESCENAS[paso.id];
  let medioZoom = null;

  if (reusaVideo) {
    video = previo;
    delete video.dataset.sigueEn;
  } else {
    if (tieneVideo) {
      video = await cargarVideo(paso.video, { conSonido });
      if (!video) {
        P.fallaTecnica(app.partida, null, paso.video);
        app.guardar();
        aviso(tApp.errorVideo.replace("{archivo}", paso.video), { cerrarLabel: tApp.cerrarAviso });
        tarjeta = tarjetaProvisional(`${paso.id} · ${paso.titulo}`, tApp.videoNoDisponible, "escena", tApp.provisional);
        await mostrarEscena(lienzo, tarjeta);
      } else {
        video.className = "video-escena";
        if (sigueEn) video.dataset.sigueEn = sigueEn;
        if (comp) medioZoom = video;
        await mostrarEscena(lienzo, comp ? marcoConZoom(video) : video);
      }
    } else if (imgSrc) {
      const img = el("img", { class: "video-escena", src: imgSrc, alt: paso.titulo });
      if (comp) medioZoom = img;
      await mostrarEscena(lienzo, comp ? marcoConZoom(img) : img);
    } else {
      tarjeta = tarjetaProvisional(`${paso.id} · ${paso.titulo}`, paso.descripcion, "escena", tApp.provisional);
      await mostrarEscena(lienzo, tarjeta);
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

  // Escenas de comparación (ej. C1-07, C2-17): la imagen se acerca a cada personaje cuando la voz lo nombra (propuesta).
  let esperaComp = null;
  if (comp && medioZoom) {
    const segundo = comp.primero === "puki" ? "tuki" : "puki";
    acercar(medioZoom, comp.primero, comp[comp.primero]);
    esperaComp = crearEspera(comp.corteMs ? Math.max(0, comp.corteMs - (medioZoom.currentTime || 0) * 1000) / app.velocidad : comp.cambioMs / (app.velocidad * (config.velocidadVoces || 1)), () => acercar(medioZoom, segundo, comp[segundo]));
    app.registrarEspera(esperaComp);
  }

  // Pausa breve antes de la voz, para que calce con el movimiento de la boca.
  if (RETRASO_VOCES[paso.id]) {
    await Promise.race([pausaFija(RETRASO_VOCES[paso.id]), app.sesion.promesaAborto]);
    if (app.sesion.abortada) { limpiarSfx(); return "abortada"; }
  }

  // Si el video trae su propio diálogo hablado (ej. C1-02), omitir las voces provisionales del navegador.
  const vocesAReproducir = video && conSonido ? paso.voces.filter((v) => !v.provisional) : paso.voces;
  const voces = await reproducirVoces(vocesAReproducir, app.textosEs);
  app.voz = null;
  if (esperaComp) esperaComp.cancelar();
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
