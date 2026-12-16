// Bienvenida del adulto: continuar o empezar, datos opcionales, sonido, subtítulos, revisión y partidas guardadas.
import { el, mostrar, limpiar } from "./ui.js?v=95";
import { reproducirVoz } from "../motor/medios.js?v=95";
import * as A from "../datos/almacen.js";
import { mostrarInforme } from "./informe.js?v=95";
import { config } from "../../config.js?v=95";
import { textosRevision } from "../../contenido/textos_revision.js?v=95";

export const estadoTexto = (p, idioma = "es") => {
  const est = textosRevision(idioma).bienvenida.estados;
  const base = est[p.estado] || p.estado;
  return p.revision ? `${est.revision} · ${base}` : base;
};

export function mostrarBienvenida(app) {
  const c = limpiar("bienvenida");
  const idiomaId = app.idiomaActual ? app.idiomaActual() : (app.idioma || app.idiomaRevision || "es");
  const textos = textosRevision(idiomaId);
  const t = textos.bienvenida;
  const ultima = A.ultima();
  const puedeContinuar = ultima && ultima.estado === "en_pausa";
  const borrador = app.borradorBienvenida || {};

  const quien = el("input", { type: "text", id: "quien", placeholder: t.quienPlaceholder, autocomplete: "off", "aria-label": t.quienAria });
  quien.value = borrador.quien || "";
  const edad = el("select", { id: "edad", "aria-label": t.edadAria },
    el("option", { value: "" }, t.edadPlaceholder),
    ...[4, 5, 6, 7].map((e) => el("option", { value: String(e) }, `${e} ${t.anios}`)));
  edad.value = borrador.edad || "";
  const idioma = el("select", { id: "idioma", "aria-label": textos.ariaIdioma },
    el("option", { value: "" }, textos.idiomaEs),
    el("option", { value: "pt" }, textos.idiomaPt),
    el("option", { value: "en" }, textos.idiomaEn));
  idioma.value = idiomaId === "es" ? "" : idiomaId;
  idioma.addEventListener("change", async () => {
    app.borradorBienvenida = { quien: quien.value, edad: edad.value };
    await app.cambiarIdioma(idioma.value || null);
    mostrarBienvenida(app);
  });

  let selectorGenero = null;
  if (idiomaId !== "en") {
    const generoActual = app.generoNino === "f" ? "f" : "m";
    const opciones = [
      { valor: "m", texto: t.generoNino },
      { valor: "f", texto: t.generoNina },
    ];
    const btnsGenero = opciones.map((op) => el("button", {
      type: "button",
      class: "bv-genero-op" + (generoActual === op.valor ? " activo" : ""),
      "aria-pressed": String(generoActual === op.valor),
      onclick: () => {
        app.cambiarGenero?.(op.valor);
        btnsGenero.forEach((b, idx) => {
          const act = opciones[idx].valor === op.valor;
          b.classList.toggle("activo", act);
          b.setAttribute("aria-pressed", String(act));
        });
      },
    }, op.texto));
    selectorGenero = el("div", { class: "bv-genero", role: "group", "aria-label": t.generoAria }, ...btnsGenero);
  }

  const datos = () => ({
    quienPrueba: quien.value.trim(),
    edad: edad.value ? Number(edad.value) : null,
    genero: app.generoNino === "f" ? "f" : "m",
    idiomaSubtitulos: idioma.value || null,
  });

  const guardadas = el("button", { type: "button", class: "btn-oculto", onclick: () => mostrarGuardadas(app) }, t.partidasGuardadas);

  c.append(
    el("div", { class: "bv-izquierda" },
      el("img", { class: "bv-titulo", src: app.logoTitulo(), alt: textos.app.logoAlt }),
      el("img", { class: "bv-personajes", src: "media/bienvenida/puki-tuki.png", alt: "" })),
    el("div", { class: "bv-panel" },
      el("div", { class: "bv-asomados", "aria-hidden": "true" },
        el("img", { class: "bv-asomado puki", src: "media/pausa/puki.png", alt: "" }),
        el("img", { class: "bv-asomado tuki", src: "media/pausa/tuki.png", alt: "" })),
      el("p", { class: "bv-descripcion" }, t.descLinea1, el("br"), t.descLinea2),
      el("button", { class: "bv-boton verde", onclick: () => app.empezarNueva(datos()) }, el("span", {}, t.nuevaPartida)),
      el("button", { class: "bv-boton naranjo", disabled: !puedeContinuar, onclick: () => app.continuarUltima() },
        el("span", {}, t.continuarPartida)),
      el("hr"),
      el("div", { class: "bv-campo persona" }, quien),
      el("div", { class: "bv-campo calendario" }, edad),
      selectorGenero,
      el("div", { class: "bv-fila" },
        el("div", { class: "bv-campo idioma" }, idioma),
        el("button", { class: "bv-sonido",
          onclick: () => reproducirVoz({ clave: "I-01_1", audio: "media/audio/vo_I-01.mp3" }) },
          el("img", { src: "media/bienvenida/icono-sonido.png", alt: "" }), el("span", {}, t.probarSonido))),
      config.modoProfesional
        ? el("button", { class: "bv-profesional", onclick: () => app.entrarProfesional() }, t.revisionProfesionales)
        : null,
      el("div", { class: "bv-pie" },
        el("span"),
        guardadas)));
  mostrar("bienvenida");
}

export function mostrarGuardadas(app) {
  const c = limpiar("guardadas");
  const idiomaId = app.idiomaActual ? app.idiomaActual() : (app.idioma || app.idiomaRevision || "es");
  const textos = textosRevision(idiomaId);
  const t = textos.bienvenida;
  const lista = A.listar();
  const tarjeta = el("section", { class: "informe-caja" },
    el("div", { class: "informe-cabecera" },
      el("img", { class: "informe-logo", src: app.logoTitulo(), alt: textos.app.tituloPagina }),
      el("div", { class: "informe-titulo-wrap" },
        el("h2", { class: "informe-titulo" }, t.guardadasTitulo))),
    lista.length
      ? el("div", { class: "tabla-marco" },
          el("table", { class: "tabla" },
            el("tr", {}, el("th", {}, t.colCodigo), el("th", {}, t.colInicio), el("th", {}, t.colQuien), el("th", {}, t.colEstado), el("th", {}, "")),
            ...lista.map((p) => el("tr", {},
              el("td", {}, p.codigo), el("td", {}, p.inicio.slice(0, 16).replace("T", " ")), el("td", {}, p.quienPrueba || "—"),
              el("td", {}, estadoTexto(p, idiomaId)),
              el("td", {}, el("button", { class: "btn-informe morado chico", onclick: () => mostrarInforme(app, p, () => mostrarGuardadas(app), { idioma: idiomaId }) }, t.verInforme))))))
      : el("p", { class: "informe-vacio" }, t.sinPartidas),
    el("div", { class: "fila informe-acciones" },
      el("button", { class: "btn-informe crema", onclick: () => app.irBienvenida() },
        el("img", { class: "btn-informe-icono", src: "media/pausa/icono-casa.png", alt: "" }),
        t.volver)));
  c.append(tarjeta);
  mostrar("guardadas");
}
