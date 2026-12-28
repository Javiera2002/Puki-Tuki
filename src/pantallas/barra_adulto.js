// Marco compartido del panel adulto: barra superior con 3 pestañas, íconos duotono, modales y utilidades de niños.
import { el } from "./ui.js?v=132";
import { reproducirVoz } from "../motor/medios.js?v=132";
import * as A from "../datos/almacen.js?v=132";
import { config } from "../../config.js?v=132";
import { textosRevision } from "../../contenido/textos_revision.js?v=132";

// Crea un elemento SVG duotono con ancho y alto explícitos para centrado óptico exacto.
export function iconoSvg(contenidoHtml, tam = "md", extraClass = "") {
  const px = tam === "sm" ? 17 : tam === "lg" ? 22 : 20;
  const cls = ["ad-ic", tam === "sm" ? "ad-ic-sm" : tam === "lg" ? "ad-ic-lg" : "", extraClass].filter(Boolean).join(" ");
  const wrap = document.createElement("span");
  wrap.innerHTML = `<svg class="${cls}" width="${px}" height="${px}" viewBox="0 0 24 24" aria-hidden="true">${contenidoHtml}</svg>`;
  return wrap.firstElementChild;
}

export const ICONOS = {
  casa: () => iconoSvg('<path class="fill-soft" d="M5 10.5L12 4.5l7 6V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M3.5 11L12 4l8.5 7M6 9.5V20a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9.5M10 21v-6h4v6"/>', "sm"),
  ninos: () => iconoSvg('<circle class="fill-soft" cx="9" cy="8" r="3.5"/><path class="fill-soft" d="M3 19.5c0-3.2 2.7-5 6-5s6 1.8 6 5z"/><circle cx="9" cy="8" r="3.5"/><path d="M3 19.5c0-3.2 2.7-5 6-5s6 1.8 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.8c2.4.4 4.5 1.8 4.5 4.7"/>', "sm"),
  especialistas: () => iconoSvg('<rect class="fill-soft" x="5" y="5" width="14" height="16" rx="3"/><rect x="5" y="5" width="14" height="16" rx="3"/><path d="M9 5.5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1.5M9 13l2 2 4-4"/>', "sm"),
  globo: () => iconoSvg('<circle class="fill-soft" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3.5 9h17M3.5 15h17"/>', "md"),
  sonido: () => iconoSvg('<path class="fill-menta" d="M4 9.5h3.5L13 5v14l-5.5-4.5H4z"/><path d="M4 9.5h3.5L13 5v14l-5.5-4.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z"/><path d="M16.5 8.8a4.5 4.5 0 0 1 0 6.4M19 6.5a8 8 0 0 1 0 11"/>', "md"),
  chevron: (cls = "") => iconoSvg('<path d="M6 9l6 6 6-6"/>', "sm", cls),
  volver: () => iconoSvg('<path d="M15 18l-6-6 6-6"/>', "sm"),
  reanudar: () => iconoSvg('<circle class="fill-ambar" cx="12" cy="12" r="8"/><path d="M20 12a8 8 0 1 1-2.6-5.9L20 8.5M20 3.5v5h-5"/>', "lg"),
  persona: () => iconoSvg('<circle class="fill-soft" cx="12" cy="8" r="4"/><path class="fill-soft" d="M4.5 20c0-4.2 3.4-6.5 7.5-6.5s7.5 2.3 7.5 6.5z"/><circle cx="12" cy="8" r="4"/><path d="M4.5 20c0-4.2 3.4-6.5 7.5-6.5s7.5 2.3 7.5 6.5"/>', "lg"),
  personaSm: () => iconoSvg('<circle cx="12" cy="8" r="3.5"/><path d="M5 19.5c0-3.5 3-5.5 7-5.5s7 2 7 5.5"/>', "sm"),
  calendario: () => iconoSvg('<rect class="fill-soft" x="3.5" y="5.5" width="17" height="15" rx="3"/><rect x="3.5" y="5.5" width="17" height="15" rx="3"/><path d="M3.5 10.5h17M8 3v4M16 3v4M8 15h3M14 15h2"/>', "lg"),
  curso: () => iconoSvg('<path class="fill-soft" d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.8v5.2c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5v-5.2M20 10.5v5.5"/>', "lg"),
  cursoSm: () => iconoSvg('<path class="fill-soft" d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M2.5 9.5L12 5l9.5 4.5L12 14zM6.5 12v4.8c0 1.3 2.5 2.3 5.5 2.3s5.5-1 5.5-2.3V12"/>', "sm"),
  playLg: () => iconoSvg('<path d="M7.5 5.2v13.6c0 .8.9 1.3 1.6.9l10.4-6.8a1 1 0 0 0 0-1.8L9.1 4.3a1 1 0 0 0-1.6.9z" style="fill:currentColor;stroke:none"/>', "lg"),
  playSm: () => iconoSvg('<path d="M8 5.5v13l10-6.5z" style="fill:currentColor;stroke:none"/>', "sm"),
  mas: () => iconoSvg('<path d="M12 5v14M5 12h14"/>', "sm"),
  lupa: () => iconoSvg('<circle class="fill-soft" cx="11" cy="11" r="6.5"/><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>', "sm"),
  subir: () => iconoSvg('<path d="M12 15V4m0 0L8 8m4-4l4 4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>', "sm"),
  bajar: () => iconoSvg('<path d="M12 4v11m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>', "sm"),
  documento: () => iconoSvg('<rect class="fill-soft" x="5" y="3.5" width="14" height="17" rx="2.5"/><rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 9h6M9 13h6M9 17h4"/>', "sm"),
  papelera: () => iconoSvg('<path d="M3.5 6.5h17M8.5 6.5V4.5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v2M18.5 6.5l-1 13a1.5 1.5 0 0 1-1.5 1.5H8a1.5 1.5 0 0 1-1.5-1.5l-1-13M10 11v6M14 11v6"/>', "sm"),
  impresora: () => iconoSvg('<rect class="fill-soft" x="6" y="14" width="12" height="7" rx="1.5"/><path d="M6 9V4h12v5M6 17H4.5A1.5 1.5 0 0 1 3 15.5v-5A1.5 1.5 0 0 1 4.5 9h15A1.5 1.5 0 0 1 21 10.5v5a1.5 1.5 0 0 1-1.5 1.5H18"/><rect x="6" y="14" width="12" height="7" rx="1.5"/>', "sm"),
  codigo: () => iconoSvg('<path d="M8.5 8L4.5 12l4 4M15.5 8l4 4-4 4M13.5 6l-3 12"/>', "sm"),
  clip: () => iconoSvg('<path d="M21 11.5l-8.8 8.8a5.5 5.5 0 0 1-7.8-7.8l9.2-9.2a3.7 3.7 0 0 1 5.2 5.2l-9.2 9.2a1.8 1.8 0 0 1-2.6-2.6l8.5-8.5"/>', "sm"),
  enviar: () => iconoSvg('<path class="fill-menta" d="M3.5 11.2L20.5 4l-7.2 17-2.6-6.7z"/><path d="M20.5 4L3.5 11.2l7.2 3.1L20.5 4zM10.7 14.3l2.6 6.7L20.5 4"/>', "sm"),
  check: () => iconoSvg('<circle class="fill-soft" cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="9"/><path d="M8.2 12.4l2.5 2.5 5.3-5.4"/>', "sm"),
  siguiente: () => iconoSvg('<path d="M5 12h14M13 6l6 6-6 6"/>', "sm"),
  repetir: () => iconoSvg('<path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.5M4 4v4.5h4.5"/>', "sm"),
  copiar: () => iconoSvg('<rect class="fill-soft" x="9" y="9" width="11" height="11" rx="2.2"/><rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M5 15H4.2A1.7 1.7 0 0 1 2.5 13.3V4.2A1.7 1.7 0 0 1 4.2 2.5h9.1A1.7 1.7 0 0 1 15 4.2V5"/>', "sm"),
  editar: () => iconoSvg('<path class="fill-soft" d="M16.2 3.8a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/><path d="M16.2 3.8a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4L16.2 3.8z"/>', "sm"),
  velocidad: () => iconoSvg('<path class="fill-soft" d="M4.2 17.5a8.5 8.5 0 1 1 15.6 0z"/><path d="M4.2 17.5a8.5 8.5 0 1 1 15.6 0H4.2zM12 14l3.4-4.2"/><circle cx="12" cy="14" r="1.2"/>', "sm"),
  capitulo: () => iconoSvg('<path class="fill-soft" d="M3 6.5c2.5-1.1 6-1.1 9 .6 3-1.7 6.5-1.7 9-.6v11.8c-2.5-1.1-6-1.1-9 .6-3-1.7-6.5-1.7-9-.6z"/><path d="M12 7.1v11.8M3 6.5c2.5-1.1 6-1.1 9 .6 3-1.7 6.5-1.7 9-.6v11.8c-2.5-1.1-6-1.1-9 .6-3-1.7-6.5-1.7-9-.6z"/>', "sm"),
};

const MESES_ES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"];
const MESES_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MESES_PT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const MESES_DE = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."];
const MESES_SV = ["jan.", "feb.", "mars", "apr.", "maj", "juni", "juli", "aug.", "sep.", "okt.", "nov.", "dec."];
const MESES = { es: MESES_ES, en: MESES_EN, pt: MESES_PT, de: MESES_DE, sv: MESES_SV };

export function formatearFechaCorta(iso, idioma = "es") {
  const f = String(iso || "").slice(0, 10);
  const [a, m, d] = f.split("-");
  if (!m || !d) return f || "—";
  const tabla = MESES[idioma] || MESES_EN;
  const mes = tabla[Number(m) - 1] || m;
  const anioActual = String(new Date().getFullYear());
  return `${Number(d)}${idioma === "de" ? "." : ""} ${mes}` + (a === anioActual ? "" : ` ${a}`);
}

export function formatearEdad(partida, textos) {
  if (!partida?.edad) return "";
  const t = textos.bienvenida;
  const base = `${partida.edad} ${t.anios}`;
  return partida.edadMeses != null ? `${base} ${partida.edadMeses} ${t.mesesCorto}` : base;
}

export function claveNino(partida) {
  if (!partida) return "";
  if (A.esPartidaPrueba(partida)) return `prueba:${partida.codigo}`;
  const nom = (partida.quienPrueba || "").trim().toLowerCase();
  return nom ? `nino:${nom}` : `codigo:${partida.codigo}`;
}

export function nombreVisiblePartida(partida, textos) {
  const nom = (partida?.quienPrueba || "").trim();
  if (nom) return nom;
  if (A.esPartidaPrueba(partida)) return textos.bienvenida.pruebaRapidaNombre;
  return partida?.codigo || "—";
}

// Agrupa las partidas del navegador por niño (conservando la más reciente primero en cada grupo).
export function agruparPartidas(lista = A.listar()) {
  const mapa = new Map();
  for (const p of lista) {
    const k = claveNino(p);
    if (!mapa.has(k)) mapa.set(k, []);
    mapa.get(k).push(p);
  }
  for (const arr of mapa.values()) {
    arr.sort((a, b) => (a.inicio < b.inicio ? 1 : -1));
  }
  return [...mapa.values()].sort((a, b) => (a[0].inicio < b[0].inicio ? 1 : -1));
}

// Calcula cuántos capítulos (0..5) lleva completados una partida y en cuál va.
const CORTES_CAP = [2, 5, 7, 12, 13];
export function avanceCapitulos(partida) {
  if (!partida) return { completados: 0, actual: 1 };
  if (partida.estado === "terminada") return { completados: 5, actual: null };
  const m = String(partida.ultimaEscena || "").match(/^C([1-5])-/);
  if (m) {
    const cap = Number(m[1]);
    return { completados: cap - 1, actual: partida.estado === "en_pausa" || partida.estado === "en_curso" ? cap : null };
  }
  const resp = partida.respuestas || [];
  let comp = 0;
  while (comp < 5) {
    const desde = comp === 0 ? 0 : CORTES_CAP[comp - 1];
    const hasta = CORTES_CAP[comp];
    const tramo = resp.slice(desde, hasta);
    if (tramo.length && tramo.every((r) => r.estado && r.estado !== "no_presentada" && r.estado !== "presentada")) {
      comp++;
    } else {
      break;
    }
  }
  return {
    completados: comp,
    actual: comp < 5 && (partida.estado === "en_pausa" || partida.estado === "en_curso") ? comp + 1 : null,
  };
}

export function crearBolitasCapitulos(partida) {
  const { completados, actual } = avanceCapitulos(partida);
  const nodos = [];
  for (let k = 1; k <= 5; k++) {
    if (k > 1) nodos.push(el("span", { class: "ad-cap-line" }));
    const estado = k <= completados ? " done" : (k === actual ? " curr" : "");
    nodos.push(el("span", { class: "ad-cap-dot" + estado }, String(k)));
  }
  return el("div", { class: "ad-caps-dots", role: "img", "aria-label": `${completados} / 5` }, ...nodos);
}

// Barra superior compartida entre Inicio, Niños y resultados, Informe y Evaluación especialistas.
export function crearBarraSuperior(app, { tabActiva = "inicio", alCambiarIdioma, irInicio, irNinos, irEspecialistas } = {}) {
  const idiomaId = app.idiomaActual ? app.idiomaActual() : (app.idioma || app.idiomaRevision || "es");
  const textos = textosRevision(idiomaId);
  const t = textos.bienvenida;
  const logoSrc = app.logoTitulo ? app.logoTitulo() : (config.logoTituloPorIdioma?.[idiomaId] || "media/bienvenida/titulo.png");

  const gruposReales = agruparPartidas(A.listar()).filter((g) => !A.esPartidaPrueba(g[0]));

  const goInicio = irInicio || (() => { app.profesional = false; app.irBienvenida(); });
  const goNinos = irNinos || (() => { app.profesional = false; app.irGuardadas?.(); });
  const goEsp = irEspecialistas || (() => app.entrarProfesional());

  const idiomaSel = el("select", { "aria-label": textos.ariaIdioma },
    el("option", { value: "" }, textos.idiomaEs),
    el("option", { value: "en" }, textos.idiomaEn),
    el("option", { value: "pt" }, textos.idiomaPt),
    el("option", { value: "de" }, textos.idiomaDe || "Deutsch"),
    el("option", { value: "sv" }, textos.idiomaSv || "Svenska"));
  idiomaSel.value = idiomaId === "es" ? "" : idiomaId;
  idiomaSel.addEventListener("change", async () => {
    await app.cambiarIdioma(idiomaSel.value || null);
    if (alCambiarIdioma) alCambiarIdioma();
    else app.irBienvenida();
  });

  const btnSonido = el("button", {
    type: "button",
    class: "ad-pill-sonido",
    onclick: () => reproducirVoz({ clave: "I-01_1", audio: "media/audio/vo_I-01.mp3" }),
  }, ICONOS.sonido(), el("span", {}, t.probarSonido));

  return el("header", { class: "ad-topbar no-imprimir" },
    el("button", { type: "button", class: "ad-brand-btn", title: t.tabInicio, onclick: goInicio },
      el("img", { src: logoSrc, alt: textos.app.logoAlt })),
    el("nav", { class: "ad-nav-pills", "aria-label": "Navegación" },
      el("button", {
        type: "button",
        class: "ad-nav-pill" + (tabActiva === "inicio" ? " activo" : ""),
        onclick: goInicio,
      }, ICONOS.casa(), el("span", {}, t.tabInicio)),
      el("button", {
        type: "button",
        class: "ad-nav-pill" + (tabActiva === "ninos" ? " activo" : ""),
        onclick: goNinos,
      }, ICONOS.ninos(), el("span", {}, t.tabNinos), el("span", { class: "ad-pill-num" }, String(gruposReales.length))),
      config.modoProfesional
        ? el("button", {
            type: "button",
            class: "ad-nav-pill" + (tabActiva === "especialistas" ? " activo" : ""),
            onclick: goEsp,
          }, ICONOS.especialistas(), el("span", {}, t.tabEspecialistas))
        : null),
    el("div", { class: "ad-tools" },
      el("label", { class: "ad-select-pill" },
        ICONOS.globo(),
        idiomaSel,
        ICONOS.chevron("ad-select-chev")),
      btnSonido));
}

// Pie con el correo de ayuda. No incluye el código anónimo, para no unir un correo con las respuestas.
export function crearPieAyuda(app) {
  const correo = (config.correoRevision || "").trim();
  if (!correo) return "";
  const t = textosRevision(app?.idiomaActual ? app.idiomaActual() : "es").bienvenida;
  const href = `mailto:${correo}?subject=${encodeURIComponent(t.ayudaAsunto)}&body=${encodeURIComponent(t.ayudaCuerpo + "\n\n")}`;
  return el("footer", { class: "ad-pie-ayuda no-imprimir" },
    el("span", {}, t.ayudaPie),
    el("a", { href }, correo));
}

// Modal ligero de confirmación para eliminar partidas sin borrar por accidente.
export function abrirModalConfirmacion({ titulo, descripcion, textoCancelar, textoConfirmar, alConfirmar }) {
  const fondo = el("div", { class: "ad-modal-bg abierto" });
  const cerrar = () => fondo.remove();
  const caja = el("div", { class: "ad-modal-sm", role: "dialog", "aria-modal": "true" },
    el("h3", { class: "ad-modal-titulo" }, titulo),
    el("p", { class: "ad-modal-desc" }, descripcion),
    el("div", { class: "ad-modal-acciones" },
      el("button", { type: "button", class: "ad-btn-row-inf", onclick: cerrar }, textoCancelar),
      el("button", { type: "button", class: "ad-btn-danger", onclick: () => { cerrar(); alConfirmar?.(); } },
        ICONOS.papelera(), el("span", {}, textoConfirmar))));
  fondo.addEventListener("click", (e) => { if (e.target === fondo) cerrar(); });
  fondo.append(caja);
  document.body.append(fondo);
}
