// Panel de pausa en HTML/CSS (traducible) sobre fondo real difuminado, con Puki y Tuki asomados.
import { el } from "./ui.js?v=137";
import { alternarSonido, sonidoSilenciado, reproducirEfectoEscena, cortarEfectosEscena } from "../motor/medios.js?v=137";
import { abrirCandado } from "./despedida.js?v=137";
import { textosRevision } from "../../contenido/textos_revision.js?v=137";

export function abrirPausa(app) {
  const capa = document.getElementById("pausa");
  capa.classList.remove("capa-candado");
  const idiomaId = app.idiomaActual ? app.idiomaActual() : (app.partida?.idiomaSubtitulos || app.idioma || "es");
  const textos = textosRevision(idiomaId);
  const t = textos.pausa;
  const tDespedida = textos.despedida;
  const tituloPausaSrc = idiomaId === "sv"
    ? "media/pausa/titulo-paus.png"
    : (idiomaId === "en" || idiomaId === "de" ? "media/pausa/titulo-pause.png" : "media/pausa/titulo-pausa.png");

  const continuar = el("button", {
    class: "pausa-btn pausa-btn-verde",
    "aria-label": t.continuar,
    onclick: () => app.reanudar(),
  },
    el("img", { class: "pausa-icono", src: "media/pausa/icono-play.png", alt: "" }),
    el("span", { class: "pausa-btn-texto" }, t.continuar));

  const sonido = el("button", { class: "pausa-btn pausa-btn-crema", role: "switch" });
  const pintarSonido = () => {
    const silencio = sonidoSilenciado();
    const txt = silencio ? t.sonidoApagado : t.sonidoActivado;
    sonido.setAttribute("aria-checked", String(!silencio));
    sonido.setAttribute("aria-label", txt);
    sonido.classList.toggle("apagado", silencio);
    sonido.replaceChildren(
      el("img", {
        class: "pausa-icono",
        src: silencio ? "media/pausa/icono-sonido-off.png" : "media/pausa/icono-sonido-on.png",
        alt: "",
      }),
      el("span", { class: "pausa-btn-texto" }, txt),
      el("span", { class: "pausa-interruptor", "aria-hidden": "true" }));
  };
  sonido.addEventListener("click", () => { alternarSonido(); pintarSonido(); });
  pintarSonido();

  const txtVolver = app.profesional ? t.volverMenuPreguntas : t.dejarEnPausa;
  const volverInicio = el("button", {
    class: "pausa-btn pausa-btn-amarillo",
    "aria-label": txtVolver,
    onclick: () => {
      if (app.profesional) return app.salirAlInicio();
      abrirCandado(capa, tDespedida, () => app.salirAlInicio(), {
        instruccion: tDespedida.instruccionCandadoInicio,
        textoConfirmar: t.dejarEnPausa,
        alCancelar: () => abrirPausa(app),
      });
    },
  },
    el("img", { class: "pausa-icono", src: "media/pausa/icono-casa.png", alt: "" }),
    el("span", { class: "pausa-btn-texto" }, txtVolver));

  const terminar = el("button", {
    class: "pausa-btn pausa-btn-rosa",
    "aria-label": t.terminarPartida,
  },
    el("img", { class: "pausa-icono", src: "media/pausa/icono-cerrar.png", alt: "" }),
    el("span", { class: "pausa-btn-texto" }, t.terminarPartida));

  terminar.addEventListener("click", () => {
    if (terminar.dataset.confirmar) return app.terminarPartida();
    terminar.dataset.confirmar = "1";
    terminar.classList.add("confirmar");
    terminar.setAttribute("aria-label", t.confirmarTerminar);
    terminar.querySelector(".pausa-btn-texto").textContent = t.confirmarTerminar;
  });

  const cabecera = el("div", { class: "pausa-cabecera", "aria-hidden": "true" },
    el("img", { class: "pausa-personaje puki", src: "media/pausa/puki.png", alt: "" }),
    el("img", {
      class: "pausa-titulo-img",
      src: tituloPausaSrc,
      alt: "",
    }),
    el("img", { class: "pausa-personaje tuki", src: "media/pausa/tuki.png", alt: "" }));

  const evaluarAhora = (app.profesional && app.preguntaRevision != null)
    ? el("button", {
        type: "button",
        class: "pausa-btn pausa-btn-morado",
        "aria-label": t.irDirectoEvaluar,
        onclick: () => app.saltarAFichaRevision?.(),
      },
        el("span", { class: "pausa-btn-texto" }, `${t.irDirectoEvaluar} →`))
    : null;

  const cuerpo = el("div", { class: "pausa-cuerpo" },
    continuar,
    evaluarAhora,
    sonido,
    volverInicio,
    app.profesional ? null : terminar);

  capa.replaceChildren(
    el("section", { class: "panel-pausa", role: "dialog", "aria-modal": "true", "aria-label": t.titulo },
      cabecera,
      cuerpo));
  capa.classList.add("visible");
  continuar.focus();
}

export function cerrarPausa() {
  document.getElementById("pausa").classList.remove("visible");
}

// Pantalla amable de descanso a mitad del cuento (tras terminar el Cap. 3, antes del recreo).
// Devuelve "guardar" (con candado adulto) o "seguir" (continúa directo al Cap. 4).
export function abrirDescansoMitad(app) {
  return new Promise((resolver) => {
    const capa = document.getElementById("pausa");
    const idiomaId = app.idiomaActual ? app.idiomaActual() : (app.partida?.idiomaSubtitulos || app.idioma || "es");
    const textos = textosRevision(idiomaId);
    const t = textos.pausa;
    const tDespedida = textos.despedida;
    const tituloPausaSrc = idiomaId === "sv"
      ? "media/pausa/titulo-paus.png"
      : (idiomaId === "en" || idiomaId === "de" ? "media/pausa/titulo-pause.png" : "media/pausa/titulo-pausa.png");

    reproducirEfectoEscena("media/audio/sfx/melodia_inicio.mp3", { volumen: 0.22 });

    const pintar = () => {
      capa.classList.remove("capa-candado");
      const guardar = el("button", {
        type: "button",
        class: "pausa-btn pausa-btn-morado",
        onclick: () => {
          cortarEfectosEscena();
          abrirCandado(capa, tDespedida, () => {
            cerrarPausa();
            resolver("guardar");
          }, {
            instruccion: tDespedida.instruccionCandadoInicio,
            textoConfirmar: t.descansoGuardar,
            alCancelar: pintar,
          });
        },
      },
        el("img", { class: "pausa-icono", src: "media/pausa/icono-casa.png", alt: "" }),
        el("span", { class: "pausa-btn-texto" }, t.descansoGuardar));

      const seguir = el("button", {
        type: "button",
        class: "pausa-btn pausa-btn-verde",
        onclick: () => {
          cortarEfectosEscena();
          cerrarPausa();
          resolver("seguir");
        },
      },
        el("img", { class: "pausa-icono", src: "media/pausa/icono-play.png", alt: "" }),
        el("span", { class: "pausa-btn-texto" }, t.descansoSeguir));

      const cabecera = el("div", { class: "pausa-cabecera", "aria-hidden": "true" },
        el("img", { class: "pausa-personaje puki", src: "media/pausa/puki.png", alt: "" }),
        el("img", { class: "pausa-titulo-img", src: tituloPausaSrc, alt: "" }),
        el("img", { class: "pausa-personaje tuki", src: "media/pausa/tuki.png", alt: "" }));

      const cuerpo = el("div", { class: "pausa-cuerpo pausa-descanso" },
        el("h2", { class: "descanso-titulo" }, t.descansoTitulo),
        el("p", { class: "descanso-texto" }, t.descansoTexto),
        guardar,
        seguir);

      capa.replaceChildren(
        el("section", { class: "panel-pausa", role: "dialog", "aria-modal": "true", "aria-label": t.descansoTitulo },
          cabecera,
          cuerpo));
      capa.classList.add("visible");
      guardar.focus();
    };

    pintar();
  });
}
