// Pregunta: dos clips en bucle (Puki izquierda, Tuki derecha), barra libre y flecha.
// Espera de 40 s después de cada presentación; una repetición; luego "sin respuesta".
import { config } from "../../config.js?v=135";
import { el, esperar, aviso } from "./ui.js";
import { crearEspera } from "../motor/temporizador.js";
import { reproducirVoces, cortarVoz, cargarVideo, reproducirEfecto, liberarVideo } from "../motor/medios.js?v=135";
import { tarjetaProvisional } from "./escena.js?v=135";
import { VIDEOS_LISTOS, IMAGENES_LISTAS, BURBUJAS_CLIPS, TIMING_PREGUNTAS } from "../../contenido/medios_listos.js?v=135";
import { textosRevision } from "../../contenido/textos_revision.js?v=135";
import * as P from "../datos/partida.js?v=135";

function idDeClip(ruta) {
  return ruta.split("/").pop().replace(/\.mp4$/i, "");
}

async function armarClip(app, clip, quien, tApp) {
  const nombre = quien === "puki" ? "Puki" : "Tuki";
  const caja = el("button", { class: `clip clip-${quien}`, "aria-label": `${tApp.clipDe} ${nombre}` });
  const id = idDeClip(clip.video);
  const tieneVideo = !clip.provisional || VIDEOS_LISTOS.has(id);
  const imgSrc = IMAGENES_LISTAS[id];

  if (tieneVideo) {
    const v = await cargarVideo(clip.video, { bucle: true });
    if (!v) return { caja, falla: clip.video };
    v.className = "video-clip";
    caja.append(v);
  } else if (imgSrc) {
    caja.append(el("img", { class: "video-clip", src: imgSrc, alt: nombre }));
  } else {
    caja.append(tarjetaProvisional(nombre, clip.descripcion, quien, tApp.provisional));
  }

  const cfgBurbuja = BURBUJAS_CLIPS[id];
  const burbujas = Array.isArray(cfgBurbuja) ? cfgBurbuja : cfgBurbuja?.lista;
  const ladoBurbuja = !Array.isArray(cfgBurbuja) && cfgBurbuja?.lado === "derecha" ? " lado-derecha" : "";
  let intervaloBurbuja = null;
  if (burbujas && burbujas.length) {
    const imgB = el("img", { class: "burbuja-img", src: burbujas[0], alt: "" });
    const wrapB = el("div", { class: `burbuja-clip burbuja-${quien}${ladoBurbuja}`, "aria-hidden": "true" }, imgB);
    if (cfgBurbuja && !Array.isArray(cfgBurbuja)) {
      if (cfgBurbuja.top) wrapB.style.top = cfgBurbuja.top;
      if (cfgBurbuja.left) wrapB.style.left = cfgBurbuja.left;
      if (cfgBurbuja.right) { wrapB.style.right = cfgBurbuja.right; wrapB.style.left = "auto"; }
      if (cfgBurbuja.width) wrapB.style.width = cfgBurbuja.width;
      if (cfgBurbuja.maxWidth) wrapB.style.maxWidth = cfgBurbuja.maxWidth;
    }
    caja.append(wrapB);
    if (burbujas.length > 1) {
      let idx = 0;
      intervaloBurbuja = setInterval(() => {
        if (!imgB.isConnected) { clearInterval(intervaloBurbuja); return; }
        idx = (idx + 1) % burbujas.length;
        imgB.src = burbujas[idx];
      }, 2200);
    }
  }
  return { caja, falla: null, limpiar: () => intervaloBurbuja && clearInterval(intervaloBurbuja) };
}

function crearBarra(alMover, esPractica = false, { alEmpezarArrastre, alSoltarArrastre } = {}) {
  const barra = el("div", { class: "barra", role: "slider", "aria-valuemin": "-100", "aria-valuemax": "100", "aria-valuenow": "0" });
  const pista = el("div", { class: "pista" }, el("div", { class: "marca-centro" }));
  const pieza = el("div", { class: "pieza", "aria-hidden": "true" });
  const mano = esPractica
    ? el("img", { class: "mano-practica", src: "media/decision/mano.png", alt: "", "aria-hidden": "true" })
    : null;
  barra.append(el("div", { class: "extremo extremo-puki" }), pista, el("div", { class: "extremo extremo-tuki" }));
  pista.append(pieza);
  if (mano) pista.append(mano);
  let pos = 0;
  const pintar = () => {
    pieza.style.left = `${(pos + 100) / 2}%`;
    barra.setAttribute("aria-valuenow", String(Math.round(pos)));
  };
  const desdeEvento = (e) => {
    if (mano && mano.isConnected) mano.remove();
    const r = pista.getBoundingClientRect();
    const x = Math.min(Math.max(e.clientX - r.left, 0), r.width);
    pos = (x / r.width) * 200 - 100;
    pintar();
    alMover(pos);
  };
  let arrastrando = false;
  barra.addEventListener("pointerdown", (e) => {
    arrastrando = true;
    barra.setPointerCapture(e.pointerId);
    alEmpezarArrastre?.();
    desdeEvento(e);
  });
  barra.addEventListener("pointermove", (e) => { if (arrastrando) desdeEvento(e); });
  const soltar = () => {
    if (!arrastrando) return;
    arrastrando = false;
    alSoltarArrastre?.();
  };
  barra.addEventListener("pointerup", soltar);
  barra.addEventListener("pointercancel", soltar);
  pintar();
  return { barra, posicion: () => pos };
}

// Devuelve "ok" (respondida, centro, sin respuesta o falla técnica) o "abortada".
export async function presentarPregunta(app, paso) {
  const partida = app.partida;
  const n = paso.numero;
  const esPractica = n === 0;
  const escenario = document.getElementById("escenario");
  const zona = document.getElementById("zona-pregunta");

  // Transición: la última imagen de la escena se queda quieta y se funde con los clips.
  escenario.classList.add("desvanecer");
  await esperar(config.transicionMs);

  const tApp = textosRevision(app.idiomaActual ? app.idiomaActual() : "es").app;
  const [cp, ct] = await Promise.all([armarClip(app, paso.clipPuki, "puki", tApp), armarClip(app, paso.clipTuki, "tuki", tApp)]);
  const manoFlecha = el("img", { class: "mano-flecha", src: "media/decision/mano.png", alt: "", "aria-hidden": "true", hidden: true });
  const flecha = el("button", { class: "flecha", "aria-label": tApp.continuar, disabled: true }, manoFlecha);
  let tocado = false;
  let resuelto = false;
  let espera = null;
  let timerManoFlecha = null;
  let tiempoActivo = 0;      // ms desde que terminó la primera voz, sin contar pausas
  let marca = null;

  const limpiarTimerManoFlecha = () => {
    if (timerManoFlecha) {
      clearTimeout(timerManoFlecha);
      timerManoFlecha = null;
    }
  };
  const programarManoFlecha = (demoraMs) => {
    limpiarTimerManoFlecha();
    if (!tocado || resuelto) return;
    if (demoraMs <= 0) {
      manoFlecha.hidden = false;
      return;
    }
    timerManoFlecha = setTimeout(() => {
      timerManoFlecha = null;
      if (tocado && !resuelto) manoFlecha.hidden = false;
    }, demoraMs);
  };

  const resaltar = (pos) => {
    cp.caja.style.setProperty("--brillo", String(Math.max(0, -pos) / 100));
    ct.caja.style.setProperty("--brillo", String(Math.max(0, pos) / 100));
  };
  const { barra, posicion } = crearBarra((pos) => {
    if (resuelto) return;
    tocado = true;
    flecha.disabled = false;
    flecha.classList.add("lista");
    P.usoBarra(partida, n, pos);
    resaltar(pos);
    if (espera) espera.reiniciar();
    // Respaldo si mantiene presionado sin soltar
    programarManoFlecha(esPractica ? 450 : 1400);
  }, esPractica, {
    alEmpezarArrastre: () => {
      limpiarTimerManoFlecha();
      manoFlecha.hidden = true;
    },
    alSoltarArrastre: () => {
      programarManoFlecha(esPractica ? 0 : 650);
    },
  });

  zona.replaceChildren(el("div", { class: "clips" }, cp.caja, ct.caja), el("div", { class: "fila-barra" }, barra, flecha));
  document.body.classList.add("en-pregunta");
  escenario.replaceChildren();
  escenario.classList.remove("desvanecer");

  return new Promise((resolver) => {
    const esperasDestacado = [];
    const limpiarDestacado = () => {
      esperasDestacado.forEach((e) => e.cancelar());
      esperasDestacado.length = 0;
      cp.caja.classList.remove("hablando-personaje");
      ct.caja.classList.remove("hablando-personaje");
      if (!tocado) resaltar(0);
    };

    const programarDestacadoVoz = () => {
      limpiarDestacado();
      const tramos = TIMING_PREGUNTAS[n];
      if (!tramos || tocado) return;
      for (const t of tramos) {
        const cajaTarget = t.quien === "puki" ? cp.caja : ct.caja;
        const posSimulada = t.quien === "puki" ? -90 : 90;
        const eIni = crearEspera(t.desdeMs / (app.velocidad * (config.velocidadVoces || 1)), () => {
          if (tocado || resuelto) return;
          cp.caja.classList.remove("hablando-personaje");
          ct.caja.classList.remove("hablando-personaje");
          cajaTarget.classList.add("hablando-personaje");
          resaltar(posSimulada);
        });
        const eFin = crearEspera(t.hastaMs / (app.velocidad * (config.velocidadVoces || 1)), () => {
          if (tocado || resuelto) return;
          cajaTarget.classList.remove("hablando-personaje");
          resaltar(0);
        });
        app.registrarEspera(eIni);
        app.registrarEspera(eFin);
        esperasDestacado.push(eIni, eFin);
      }
    };

    const cerrar = (r) => {
      if (resuelto) return;
      resuelto = true;
      limpiarTimerManoFlecha();
      zona.classList.remove("narrando-pregunta");
      limpiarDestacado();
      cp.limpiar?.();
      ct.limpiar?.();
      if (espera) espera.cancelar();
      app.quitarReloj(reloj);
      cortarVoz();
      document.body.classList.remove("en-pregunta");
      zona.querySelectorAll?.("video").forEach(liberarVideo);
      zona.replaceChildren();
      app.guardar();
      resolver(r);
    };
    app.sesion.promesaAborto.then(() => cerrar("abortada"));

    const reloj = {
      pausar() { if (marca != null) { tiempoActivo += performance.now() - marca; marca = null; } espera?.pausar(); },
      reanudar() { if (primeraVozTermino && marca === null && !resuelto) marca = performance.now(); espera?.reanudar(); },
    };
    let primeraVozTermino = false;
    let leyendoPregunta = false;
    app.agregarReloj(reloj);

    if (cp.falla || ct.falla) {
      P.presentar(partida, n);
      P.fallaTecnica(partida, n, cp.falla || ct.falla);
      aviso(tApp.errorClip.replace("{archivo}", cp.falla || ct.falla).replace("{n}", String(n)), { cerrarLabel: tApp.cerrarAviso });
      return cerrar("ok");
    }

    async function presentarUnaVez() {
      if (resuelto) return;
      P.presentar(partida, n);
      app.guardar();
      programarDestacadoVoz();
      leyendoPregunta = true;
      zona.classList.add("narrando-pregunta");
      const r = await reproducirVoces(paso.pregunta, app.textosEs);
      leyendoPregunta = false;
      zona.classList.remove("narrando-pregunta");
      limpiarDestacado();
      if (resuelto) return;
      if (r && r.falla) {
        P.fallaTecnica(partida, n, r.falla);
        aviso(tApp.errorAudioPregunta.replace("{archivo}", r.falla).replace("{n}", String(n)), { cerrarLabel: tApp.cerrarAviso });
        return cerrar("ok");
      }
      if (!primeraVozTermino) { primeraVozTermino = true; marca = app.enPausa ? null : performance.now(); }
      // si la cortó un clip, la espera parte igual (y el toque la reinicia)
      if (r === "cortada" && espera) return;
      iniciarEspera();
    }

    function iniciarEspera() {
      if (resuelto) return;
      if (espera) espera.cancelar();
      espera = crearEspera(config.esperaSegundos * 1000, alTerminarEspera);
      if (app.enPausa) espera.pausar();
    }

    function alTerminarEspera() {
      if (resuelto) return;
      const r = P.respuestaDe(partida, n);
      if (esPractica || r.presentaciones <= config.repeticiones) {
        espera = null;
        presentarUnaVez();
      } else {
        P.sinRespuesta(partida, n);
        cerrar("ok");
      }
    }

    const tocarClip = async (quien, dialogo) => {
      if (resuelto || leyendoPregunta || !primeraVozTermino) return;
      P.toqueClip(partida, n, quien);
      if (espera) espera.reiniciar();
      if (dialogo.length) await reproducirVoces(dialogo, app.textosEs);
    };
    cp.caja.addEventListener("click", () => tocarClip("puki", paso.dialogoPuki));
    ct.caja.addEventListener("click", () => tocarClip("tuki", paso.dialogoTuki));

    flecha.addEventListener("click", () => {
      if (!tocado || resuelto) return;
      if (marca != null) { tiempoActivo += performance.now() - marca; marca = null; }
      reproducirEfecto(config.sonidoConfirmar);
      P.confirmar(partida, n, posicion(), tiempoActivo);
      cerrar("ok");
    });

    presentarUnaVez();
  });
}
