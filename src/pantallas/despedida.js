// Pantalla de cierre: imagen de despedida, sin texto, y la voz en off que pide pasar la tablet al adulto.
// "Ver resultados" abre el informe solo si el adulto resuelve la operación del candado.
import { el, mostrar, limpiar } from "./ui.js";
import { mostrarInforme } from "./informe.js?v=135";
import { elegirOperacion, esCorrecta } from "../motor/candado.js";
import { reproducirVoz, cortarVoz } from "../motor/medios.js?v=135";
import { config } from "../../config.js?v=135";
import { textosRevision } from "../../contenido/textos_revision.js?v=135";

export function mostrarDespedida(app) {
  const c = limpiar("despedida");
  const idiomaId = app.idiomaActual ? app.idiomaActual() : (app.idioma || "es");
  const t = textosRevision(idiomaId).despedida;
  const partida = app.partida;
  const candado = el("div", { class: "capa-pausa capa-candado" });
  const imagen = (clase) => {
    const img = el("img", { class: clase, src: config.imagenCierre, alt: "" });
    img.addEventListener("error", () => { if (!img.src.endsWith(config.imagenCierreProvisional)) img.src = config.imagenCierreProvisional; });
    return img;
  };
  const verResultados = el("button", {
    class: "btn cierre-adulto",
    onclick: () => {
      cortarVoz();
      abrirCandado(candado, t, () => mostrarInforme(app, partida, () => (app.irGuardadas ? app.irGuardadas() : app.irBienvenida()), { idioma: idiomaId }));
    },
  }, t.verResultados);
  const marco = el("div", { class: "escena-marco-full" }, imagen("fondo-inicio"));
  c.append(imagen("fondo-difuso"), marco, verResultados, candado);
  mostrar("despedida");
  reproducirVoz(config.vozCierre, app.textosEs[config.vozCierre.clave]);
}

export function abrirCandado(capa, t, alAcertar, { instruccion, textoConfirmar, alCancelar } = {}) {
  let op = elegirOperacion();
  const pregunta = el("p", { class: "candado-operacion" });
  const campo = el("input", { type: "text", inputmode: "numeric", autocomplete: "off", "aria-label": t.resultadoAria });
  const mensaje = el("p", { class: "candado-mensaje", "aria-live": "polite" });
  const pintar = () => { pregunta.textContent = `${op.texto} =`; campo.value = ""; campo.focus(); };
  const cerrar = () => { capa.classList.remove("visible", "capa-candado"); capa.replaceChildren(); };
  const cancelar = () => {
    if (alCancelar) { capa.classList.remove("capa-candado"); alCancelar(); return; }
    cerrar();
  };
  const boton = (clase, icono, texto, props = {}) => el("button", { class: `pausa-btn ${clase}`, ...props },
    el("img", { class: "pausa-icono", src: `media/pausa/${icono}`, alt: "" }),
    el("span", { class: "pausa-btn-texto" }, texto));

  const formulario = el("form", { class: "panel-pausa", role: "dialog", "aria-modal": "true", "aria-label": t.soloAdultos },
    el("div", { class: "pausa-cabecera", "aria-hidden": "true" },
      el("img", { class: "pausa-personaje puki", src: "media/pausa/puki.png", alt: "" }),
      el("img", { class: "pausa-personaje tuki", src: "media/pausa/tuki.png", alt: "" })),
    el("div", { class: "pausa-cuerpo" },
      el("h2", { class: "candado-titulo" }, t.soloAdultos),
      el("p", { class: "pausa-nota" }, instruccion || t.instruccionCandado),
      el("div", { class: "candado-fila" }, pregunta, campo),
      mensaje,
      boton("pausa-btn-verde", "icono-flecha.png", textoConfirmar || t.verResultados, { type: "submit" }),
      boton("pausa-btn-amarillo", "icono-cerrar.png", t.cancelar, { type: "button", onclick: cancelar })));
  formulario.addEventListener("submit", (e) => {
    e.preventDefault();
    if (esCorrecta(op, campo.value)) { cerrar(); alAcertar(); return; }
    op = elegirOperacion(undefined, op);
    mensaje.textContent = t.incorrecto;
    pintar();
  });
  capa.classList.add("capa-candado");
  capa.replaceChildren(formulario);
  capa.classList.add("visible");
  pintar();
}
