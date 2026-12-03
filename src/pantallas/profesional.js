// Pantalla de revisión (propuesta): ver una pregunta, un capítulo completo o el informe de resultados.
// Se abre con el botón de la bienvenida o con ?modo=profesional. Después de ver cada pregunta (o al pie
// de "Resultados"), el profesional responde una ficha de evaluación. "Mis respuestas" las muestra juntas
// para pasarlas al Forms o enviarlas por correo (mailto: si config.correoRevision tiene dirección).
// Las respuestas quedan en el navegador (localStorage). Se apaga con config.modoProfesional = false.
import { el, mostrar, limpiar } from "./ui.js";
import { mostrarInforme } from "./informe.js?v=44";
import { config } from "../../config.js?v=44";
import { TEXTOS_REVISION, textosRevision } from "../../contenido/textos_revision.js?v=44";
import { preguntasDe } from "../motor/recorrido.js?v=44";
import * as P from "../datos/partida.js";

const CLAVE = "puki-tuki-revision-respuestas";
export const FRASES = TEXTOS_REVISION.es.frases;
export const FRASES_DASHBOARD = TEXTOS_REVISION.es.frasesDashboard;
export const ESCALA = TEXTOS_REVISION.es.escala;

export function leerRespuestas() {
  try { return JSON.parse(localStorage.getItem(CLAVE) || "{}"); } catch (e) { return {}; }
}
function guardarRespuesta(n, r) {
  const todas = leerRespuestas(); todas[n] = r;
  try { localStorage.setItem(CLAVE, JSON.stringify(todas)); } catch (e) {}
}

const idiomaActual = (app) => (app?.idiomaActual ? app.idiomaActual() : (app?.idioma || app?.idiomaRevision || "es"));
const textosHistoria = (app) => {
  const idioma = idiomaActual(app);
  return idioma !== "es" && app.textosIdioma ? { ...app.textosEs, ...app.textosIdioma } : app.textosEs;
};
const frasesDe = (n, t) => (n === "dashboard" ? t.frasesDashboard : t.frases);
const nombreParte = (n, t) => (n === "intro" ? t.intro : n === "dashboard" ? t.dashboard : `${t.preguntaPrefijo} ${n}`);
const completa = (r, n) => {
  const esperadas = n === "dashboard" ? 2 : 4;
  return Boolean(r && Array.isArray(r.frases) && r.frases.length === esperadas && r.frases.every((x) => x));
};

// Pregunta que escucha el niño (para la ficha y el resumen).
function textoPregunta(app, n) {
  const clave = n === "intro" ? "I-03_1" : `R${String(n).padStart(2, "0")}_pregunta`;
  return textosHistoria(app)[clave] || "";
}

// Pasos que se muestran para la pregunta n: desde después de la pregunta anterior
// (sin pasar a otro capítulo) hasta la pregunta incluida.
export function tramoDePregunta(pasos, n) {
  if (n === "intro") {   // la introducción completa, con la práctica de la manzana y el plátano
    const desde = pasos.findIndex((p) => p.capitulo === "intro");
    if (desde < 0) return null;
    const sig = pasos.findIndex((p, i) => i > desde && p.capitulo !== "intro");
    return { desde, hasta: sig < 0 ? pasos.length : sig };
  }
  const iP = pasos.findIndex((p) => p.tipo === "pregunta" && p.numero === n);
  if (iP < 0) return null;
  let desde = iP;
  while (desde > 0 && pasos[desde - 1].tipo !== "pregunta" && pasos[desde - 1].capitulo === pasos[iP].capitulo) desde--;
  return { desde, hasta: iP + 1 };
}

// Transcripción ordenada de las escenas que llevan a la pregunta n y la pregunta final.
export function transcripcionDePregunta(pasos, n, textos, idioma = "es", omitidas = config.escenasOmitidas || []) {
  const tramo = tramoDePregunta(pasos, n);
  if (!tramo) return [];
  const t = textosRevision(idioma);
  const lineas = [];
  const nombreQuien = (v) => {
    if (v.quien === "companeros" && v.nombre && t.quienes[v.nombre]) return t.quienes[v.nombre];
    return t.quienes[v.quien] || v.nombre || t.quienes.narradora;
  };
  for (let i = tramo.desde; i < tramo.hasta; i++) {
    const paso = pasos[i];
    if (paso.tipo === "escena") {
      if (omitidas.includes(paso.id)) continue;
      for (const v of paso.voces || []) {
        const txt = textos[v.clave];
        if (txt) lineas.push({ quien: v.quien || "narradora", nombre: nombreQuien(v), texto: txt, esPregunta: false });
      }
    } else if (paso.tipo === "pregunta") {
      for (const v of paso.pregunta || []) {
        const txt = textos[v.clave];
        if (txt) lineas.push({ quien: v.quien || "narradora", nombre: nombreQuien(v), texto: txt, esPregunta: true });
      }
    }
  }
  return lineas;
}

// Partida con datos de ejemplo para mostrar cómo vería el informe un clínico (propuesta).
export function partidaEjemplo(historia) {
  const partida = P.crearPartida({
    preguntas: preguntasDe(historia),
    quienPrueba: "Ejemplo",
    edad: 6,
    versiones: { app: config.versionApp, guion: historia.version },
    medios: "provisional",
    ahora: new Date(2026, 10, 15, 10, 30),
    azar: () => 0.1,
  });
  const respuestasEjemplo = [
    { numero: 1, posicion: 68, ms: 6200 },
    { numero: 2, posicion: -35, ms: 5400 },
    { numero: 3, posicion: -78, ms: 7100 },
    { numero: 4, posicion: -40, ms: 4800 },
    { numero: 5, posicion: 32, ms: 6500 },
    { numero: 6, posicion: 0, ms: 5900 },
    { numero: 7, posicion: 60, ms: 4700 },
    { numero: 8, posicion: -45, ms: 6100 },
    { numero: 9, posicion: 70, ms: 5300 },
    { numero: 10, posicion: 64, ms: 7200 },
    { numero: 11, posicion: -62, ms: 6900 },
    { numero: 12, sinRespuesta: true },
    { numero: 13, posicion: 28, ms: 5800 },
  ];
  for (const r of respuestasEjemplo) {
    P.presentar(partida, r.numero);
    if (r.sinRespuesta) {
      P.presentar(partida, r.numero);
      P.sinRespuesta(partida, r.numero);
    } else {
      P.confirmar(partida, r.numero, r.posicion, r.ms);
    }
  }
  P.terminar(partida, new Date(2026, 10, 15, 10, 44));
  return partida;
}

// Texto ordenado con todas las respuestas para el cuerpo del correo (sin servidor).
export function armarTextoCorreo(partesLista, resp, idioma = "es") {
  const t = textosRevision(idioma);
  const bloques = [];
  for (const n of partesLista) {
    const titulo = nombreParte(n, t);
    const r = resp[n];
    const frases = frasesDe(n, t);
    if (completa(r, n)) {
      const lineas = [titulo];
      frases.forEach((f, i) => {
        const valor = r.frases[i];
        lineas.push(`${i + 1}. ${f}: ${valor} (${t.escala[valor - 1]})`);
      });
      if (r.comentario) lineas.push(`${t.comentarioPrefijo}${r.comentario}`);
      bloques.push(lineas.join("\n"));
    } else {
      bloques.push(`${titulo} ${t.sinResponder}`);
    }
  }
  return bloques.join("\n\n");
}

// Enlace mailto: con asunto y cuerpo. Si el correo está vacío, devuelve null.
export function enlaceCorreo(correo, asunto, cuerpo) {
  const destino = (correo || "").trim();
  if (!destino) return null;
  return `mailto:${destino}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
}

const partesPreguntas = (app) => ["intro", ...app.pasos.filter((p) => p.tipo === "pregunta" && p.numero > 0).map((p) => p.numero)];
const todasLasPartes = (app) => [...partesPreguntas(app), "dashboard"];

export function mostrarMenuProfesional(app, yaCargoIdioma = false) {
  const idioma = idiomaActual(app);
  if (idioma !== "es" && !app.textosIdioma && !yaCargoIdioma) {
    app.cargarIdioma(idioma).then(() => mostrarMenuProfesional(app, true));
    return;
  }
  const c = limpiar("bienvenida");
  const t = textosRevision(idioma);
  const textos = textosHistoria(app);

  const velSel = el("select", { "aria-label": t.ariaVelocidad },
    el("option", { value: "1" }, t.velNormal), el("option", { value: "1.5" }, t.velRapida));
  velSel.value = String(app.velocidadRevision || 1);
  velSel.addEventListener("change", () => { app.velocidadRevision = Number(velSel.value); });

  const idiomaSel = el("select", { "aria-label": t.ariaIdioma },
    el("option", { value: "" }, t.idiomaEs),
    el("option", { value: "pt" }, t.idiomaPt),
    el("option", { value: "en" }, t.idiomaEn));
  idiomaSel.value = idioma === "es" ? "" : idioma;
  idiomaSel.addEventListener("change", async () => {
    await app.cambiarIdioma(idiomaSel.value || null);
    mostrarMenuProfesional(app, true);
  });

  const capitulos = app.historia.capitulos.filter((x) => x.id !== "intro");
  const capSel = el("select", { "aria-label": t.ariaCapitulo },
    ...capitulos.map((x) => el("option", { value: x.id }, textos[x.titulo] || app.textosEs[x.titulo])));
  const resp = leerRespuestas();
  const preguntas = partesPreguntas(app);
  const todas = todasLasPartes(app);

  const botones = preguntas.map((n) => el("button", {
    class: "prof-boton" + (completa(resp[n], n) ? " vista" : ""),
    onclick: () => {
      // un audio vacío dentro del toque desbloquea el sonido en Safari
      try { new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=").play().catch(() => {}); } catch (e) {}
      app.verPregunta(n, Number(velSel.value));
    },
  }, completa(resp[n], n) ? "✓ " : "", nombreParte(n, t)));
  const dashCompleta = completa(resp.dashboard, "dashboard");
  const botonResultados = el("button", {
    class: "prof-boton prof-boton-resultados" + (dashCompleta ? " vista" : ""),
    onclick: () => mostrarDashboardEjemplo(app),
  }, dashCompleta ? "✓ " : "", t.dashboard);
  const nResp = todas.filter((n) => completa(resp[n], n)).length;
  const logoSrc = app.logoTitulo ? app.logoTitulo() : "media/bienvenida/titulo.png";

  c.append(
    el("div", { class: "bv-izquierda" },
      el("img", { class: "bv-titulo", src: logoSrc, alt: t.app.logoAlt }),
      el("img", { class: "bv-personajes", src: "media/bienvenida/puki-tuki.png", alt: "" })),
    el("div", { class: "bv-panel prof-panel" },
      el("p", { class: "bv-descripcion" }, t.titulo),
      el("section", { class: "prof-bloque" },
        el("h3", {}, t.bloquePregunta),
        el("p", { class: "prof-ayuda" }, t.ayuda),
        el("div", { class: "prof-grilla" }, ...botones, botonResultados),
        el("button", { class: "prof-ver prof-resumen", onclick: () => mostrarResumen(app) },
          `${t.misRespuestas} (${nResp} ${t.de} ${todas.length})`)),
      el("section", { class: "prof-bloque" },
        el("h3", {}, t.bloqueCapitulo),
        el("div", { class: "prof-fila" }, capSel,
          el("button", { class: "prof-ver", onclick: () => app.verCapitulo(capSel.value, Number(velSel.value)) }, t.verCapitulo))),
      el("div", { class: "prof-pie" }, velSel, idiomaSel,
        el("button", { class: "prof-volver", onclick: () => app.salirProfesional() }, t.volverBienvenida))));
  mostrar("bienvenida");
}

// Bloque desplegable con la transcripción completa de la parte n (sin tapar las preguntas).
function crearDesplegableTranscripcion(app, n) {
  const idioma = idiomaActual(app);
  const t = textosRevision(idioma);
  const lineas = transcripcionDePregunta(app.pasos, n, textosHistoria(app), idioma);

  const contenido = lineas.length
    ? el("div", { class: "ficha-transcripcion-lista" }, ...lineas.map((l) =>
        el("p", { class: "ficha-transcripcion-linea" + (l.esPregunta ? " es-pregunta" : ""), "data-quien": l.quien },
          el("span", { class: "ficha-transcripcion-nombre" }, `${l.nombre}: `),
          l.texto)))
    : el("p", { class: "ficha-transcripcion-vacio" }, t.sinDialogo);

  return el("details", { class: "ficha-transcripcion" },
    el("summary", { class: "ficha-transcripcion-resumen" }, t.btnTranscripcion),
    contenido);
}

// Construye encabezado de extremos (1 y 5), filas de frases (1 a 5), comentario y lógica de guardado.
function crearBloqueEvaluacion(clave, frases, placeholder, t) {
  const previa = leerRespuestas()[clave] || { frases: frases.map(() => null), comentario: "" };
  const elegidas = frases.map((_, i) => previa.frases?.[i] ?? null);
  const aviso = el("p", { class: "ficha-aviso", "aria-live": "polite" });
  const escalaCabecera = el("div", { class: "ficha-escala-cabecera", "aria-hidden": "true" },
    el("span", { class: "ficha-frase" }),
    el("div", { class: "ficha-escala-extremos" },
      el("span", { class: "ficha-extremo izq" }, `1 · ${t.escala[0]}`),
      el("span", { class: "ficha-extremo der" }, `5 · ${t.escala[4]}`)));
  const filas = frases.map((f, i) => {
    const btns = t.escala.map((txt, k) => el("button", {
      type: "button",
      class: "ficha-opcion" + (elegidas[i] === k + 1 ? " elegida" : ""),
      title: txt,
      "aria-label": `${k + 1}: ${txt}`,
      onclick: (e) => {
        elegidas[i] = k + 1;
        aviso.textContent = "";
        e.currentTarget.parentElement.querySelectorAll(".ficha-opcion").forEach((b, j) => b.classList.toggle("elegida", j === k));
      },
    }, String(k + 1)));
    return el("div", { class: "ficha-fila" }, el("span", { class: "ficha-frase" }, `${i + 1}. ${f}`), el("div", { class: "ficha-opciones" }, ...btns));
  });
  const comentario = el("textarea", { class: "ficha-comentario", rows: "3", placeholder });
  comentario.value = previa.comentario || "";
  const guardar = (despues) => {
    if (!elegidas.every((x) => x)) {
      aviso.textContent = t.faltaMarcar;
      aviso.scrollIntoView?.({ block: "nearest" });
      return;
    }
    guardarRespuesta(clave, { frases: elegidas, comentario: comentario.value.trim() });
    despues();
  };
  return { escalaCabecera, filas, comentario, aviso, guardar };
}

// Ficha que aparece al terminar una pregunta: transcripción desplegable, 4 frases de 1 a 5 y comentario.
export function mostrarFicha(app, n) {
  const c = limpiar("guardadas");
  const idioma = idiomaActual(app);
  const t = textosRevision(idioma);
  const { escalaCabecera, filas, comentario, aviso, guardar } = crearBloqueEvaluacion(n, t.frases, t.comentarioPlaceholder, t);

  c.append(el("section", { class: "informe-caja ficha" },
    el("div", { class: "informe-cabecera" },
      el("div", { class: "informe-titulo-wrap" },
        el("h2", { class: "informe-titulo ficha-titulo-pregunta" },
          `${nombreParte(n, t)}: `,
          el("span", { class: "ficha-texto-pregunta" }, `"${textoPregunta(app, n)}"`)))),
    crearDesplegableTranscripcion(app, n),
    escalaCabecera,
    ...filas,
    comentario,
    aviso,
    el("div", { class: "fila informe-acciones" },
      el("button", { type: "button", class: "btn-informe verde", onclick: () => guardar(() => app.irBienvenida()) }, t.guardarVolver),
      el("button", { type: "button", class: "btn-informe crema", onclick: () => app.verPregunta(n, app.velocidadRevision || 1) }, t.verDeNuevo),
      el("button", { type: "button", class: "btn-informe crema", onclick: () => app.irBienvenida() }, t.volverSinGuardar))));
  mostrar("guardadas");
}

// Muestra el informe de resultados con datos de ejemplo y al final la ficha corta de evaluación.
export function mostrarDashboardEjemplo(app) {
  const idioma = idiomaActual(app);
  const t = textosRevision(idioma);
  const tInf = t.informe;
  const { escalaCabecera, filas, comentario, aviso, guardar } = crearBloqueEvaluacion(
    "dashboard", t.frasesDashboard, t.comentarioDashboardPlaceholder, t);

  const tarjetaLeyenda = el("div", { class: "leyenda-escala" },
    el("p", { class: "leyenda-titulo" }, tInf.leyendaTitulo),
    el("p", { class: "leyenda-intro" }, tInf.leyendaIntro),
    el("div", { class: "leyenda-items" },
      el("div", { class: "leyenda-item" }, el("span", { class: "leyenda-num n0" }, "0"), el("span", {}, tInf.leyenda0)),
      el("div", { class: "leyenda-item" }, el("span", { class: "leyenda-num n1" }, "1"), el("span", {}, tInf.leyenda1)),
      el("div", { class: "leyenda-item" }, el("span", { class: "leyenda-num n2" }, "2"), el("span", {}, tInf.leyenda2))));

  const fichaDashboard = el("section", { class: "informe-caja ficha ficha-dashboard" },
    el("div", { class: "informe-cabecera" },
      el("div", { class: "informe-titulo-wrap" },
        el("h2", { class: "informe-titulo" }, t.dashboardTituloFicha))),
    tarjetaLeyenda,
    escalaCabecera,
    ...filas,
    comentario,
    aviso,
    el("div", { class: "fila informe-acciones" },
      el("button", { type: "button", class: "btn-informe verde", onclick: () => guardar(() => app.irBienvenida()) }, t.guardarVolver),
      el("button", { type: "button", class: "btn-informe crema", onclick: () => app.irBienvenida() }, t.volverSinGuardar)));

  mostrarInforme(app, partidaEjemplo(app.historia), () => app.irBienvenida(), {
    idioma,
    ejemplo: true,
    pieExtra: fichaDashboard,
  });
}

// Todas las respuestas juntas, en el orden del formulario, para pasarlas al Forms o enviarlas por correo.
export function mostrarResumen(app) {
  const c = limpiar("guardadas");
  const idioma = idiomaActual(app);
  const t = textosRevision(idioma);
  const resp = leerRespuestas();
  const todas = todasLasPartes(app);

  const bloques = todas.map((n) => {
    const r = resp[n];
    const frases = frasesDe(n, t);
    const lista = completa(r, n);
    const abrirEdicion = () => (n === "dashboard" ? mostrarDashboardEjemplo(app) : mostrarFicha(app, n));
    return el("div", { class: "resumen-bloque" + (lista ? "" : " pendiente") },
      el("h3", {}, nombreParte(n, t), lista ? "" : ` ${t.sinResponder}`,
        el("button", { type: "button", class: "btn-informe crema chico", onclick: abrirEdicion }, lista ? t.editar : t.responder)),
      lista
        ? el("ol", {}, ...frases.map((f, i) => el("li", {}, f, " ", el("b", {}, `${r.frases[i]} · ${t.escala[r.frases[i] - 1]}`))))
        : null,
      r && r.comentario ? el("p", { class: "resumen-comentario" }, t.comentarioPrefijo, r.comentario) : null);
  });

  const hrefCorreo = enlaceCorreo(config.correoRevision, t.asuntoCorreo, armarTextoCorreo(todas, resp, idioma));
  const enviar = hrefCorreo
    ? el("a", { class: "btn-informe verde btn-enlace", href: hrefCorreo }, t.enviarCorreo)
    : null;

  const borrar = el("button", { type: "button", class: "btn-informe amarillo", onclick: (e) => {
    const b = e.currentTarget;
    if (!b.dataset.ok) { b.dataset.ok = "1"; b.textContent = t.confirmarBorrar; return; }
    try { localStorage.removeItem(CLAVE); } catch (err) {}
    mostrarResumen(app);
  } }, t.borrarTodo);

  c.append(el("section", { class: "informe-caja resumen" },
    el("div", { class: "informe-cabecera" },
      el("div", { class: "informe-titulo-wrap" },
        el("h2", { class: "informe-titulo" }, t.misRespuestas),
        el("p", { class: "ficha-pregunta" }, t.resumenAyuda))),
    el("div", { class: "resumen-lista" }, ...bloques),
    el("div", { class: "fila informe-acciones" },
      el("button", { type: "button", class: "btn-informe crema", onclick: () => app.irBienvenida() }, t.volverMenu),
      enviar,
      borrar)));
  mostrar("guardadas");
}
