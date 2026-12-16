// Pantalla de revisión (propuesta): ver una pregunta, un capítulo completo o el informe de resultados.
// Se abre con el botón de la bienvenida o con ?modo=profesional. Después de ver cada pregunta (o al pie
// de "Resultados"), el profesional responde una ficha de evaluación. "Mis respuestas" las muestra juntas
// para pasarlas al Forms o enviarlas por correo (mailto: si config.correoRevision tiene dirección).
// Las respuestas quedan en el navegador (localStorage). Se apaga con config.modoProfesional = false.
import { el, mostrar, limpiar } from "./ui.js?v=95";
import { mostrarInforme } from "./informe.js?v=95";
import { mostrarReferenciaItems } from "./referencia_items.js?v=95";
import { config } from "../../config.js?v=95";
import { TEXTOS_REVISION, textosRevision } from "../../contenido/textos_revision.js?v=95";
import { preguntasDe } from "../motor/recorrido.js?v=95";
import * as P from "../datos/partida.js?v=95";

const CLAVE = "puki-tuki-revision-respuestas";
const CLAVE_ENVIO = "puki-tuki-revision-envio";
const CLAVE_CODIGO = "puki-tuki-revision-codigo";
const ALFABETO_CODIGO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const FRASES = TEXTOS_REVISION.es.frases;
export const FRASES_DASHBOARD = TEXTOS_REVISION.es.frasesDashboard;
export const ESCALA = TEXTOS_REVISION.es.escala;

// Código anónimo corto (ej. PT-4K7M) para unir las respuestas de la app con el Microsoft Forms sin identificar al participante.
export function generarCodigoRevision(azar = Math.random) {
  let chars = "";
  for (let i = 0; i < 4; i++) {
    const idx = Math.floor(azar() * ALFABETO_CODIGO.length) % ALFABETO_CODIGO.length;
    chars += ALFABETO_CODIGO[idx];
  }
  return `PT-${chars}`;
}

export function obtenerCodigoRevision() {
  try {
    const guardado = (localStorage.getItem(CLAVE_CODIGO) || "").trim();
    if (guardado) return guardado;
    const nuevo = generarCodigoRevision();
    localStorage.setItem(CLAVE_CODIGO, nuevo);
    return nuevo;
  } catch (e) {
    return generarCodigoRevision();
  }
}

export function leerRespuestas() {
  try { return JSON.parse(localStorage.getItem(CLAVE) || "{}"); } catch (e) { return {}; }
}
function guardarRespuesta(n, r) {
  const todas = leerRespuestas(); todas[n] = r;
  try { localStorage.setItem(CLAVE, JSON.stringify(todas)); } catch (e) {}
}
function leerUltimoEnvio() {
  try { return JSON.parse(localStorage.getItem(CLAVE_ENVIO) || "null"); } catch (e) { return null; }
}
function guardarUltimoEnvio(codigo = "", ahora = new Date()) {
  const dato = { fechaISO: ahora.toISOString(), codigo };
  try { localStorage.setItem(CLAVE_ENVIO, JSON.stringify(dato)); } catch (e) {}
  return dato;
}
function formatearFechaEnvio(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const dos = (n) => String(n).padStart(2, "0");
  return `${dos(d.getDate())}-${dos(d.getMonth() + 1)} ${dos(d.getHours())}:${dos(d.getMinutes())}`;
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
export function armarTextoCorreo(partesLista, resp, idioma = "es", codigo = "") {
  const t = textosRevision(idioma);
  const bloques = [];
  if (codigo) bloques.push(`${t.codigoPrefijo} ${codigo}`);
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

// Fila ordenada y encabezados para guardar en Google Sheets (una fila por especialista).
export function armarFilaPlanilla(partesLista, resp, idioma = "es", codigo = "") {
  const respondidas = partesLista.filter((n) => completa(resp[n], n)).length;
  const encabezados = ["Fecha", "Codigo", "Idioma", "Respondidas"];
  const fila = [codigo, idioma, `${respondidas}/${partesLista.length}`];
  for (const n of partesLista) {
    const prefijo = n === "intro" ? "Intro" : n === "dashboard" ? "Resultados" : `P${n}`;
    const totalFrases = n === "dashboard" ? 2 : 4;
    const r = resp[n];
    const lista = completa(r, n);
    for (let i = 0; i < totalFrases; i++) {
      encabezados.push(`${prefijo}_F${i + 1}`);
      fila.push(lista ? r.frases[i] : "");
    }
    encabezados.push(`${prefijo}_Comentario`);
    fila.push(r && r.comentario ? r.comentario : "");
  }
  encabezados.push("Texto_Completo");
  fila.push(armarTextoCorreo(partesLista, resp, idioma, codigo));
  return { encabezados, fila };
}

// Enlace mailto: con asunto y cuerpo. Si el correo está vacío, devuelve null.
export function enlaceCorreo(correo, asunto, cuerpo) {
  const destino = (correo || "").trim();
  if (!destino) return null;
  return `mailto:${destino}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
}

const partesPreguntas = (app) => ["intro", ...app.pasos.filter((p) => p.tipo === "pregunta" && p.numero > 0).map((p) => p.numero)];
const todasLasPartes = (app) => [...partesPreguntas(app), "dashboard"];
const siguienteParte = (app, actual) => {
  const todas = todasLasPartes(app);
  const idx = todas.indexOf(actual);
  return idx >= 0 && idx + 1 < todas.length ? todas[idx + 1] : "resumen";
};
const irAParte = (app, parte) => {
  if (parte === "resumen") return mostrarResumen(app);
  if (parte === "dashboard") return mostrarDashboardEjemplo(app);
  try { new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=").play().catch(() => {}); } catch (e) {}
  return app.verPregunta(parte, app.velocidadRevision || 1);
};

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

  let selectorGenero = null;
  if (idioma !== "en") {
    const generoActual = app.generoNino === "f" ? "f" : "m";
    const opcionesGenero = [
      { valor: "m", texto: t.bienvenida.generoNino },
      { valor: "f", texto: t.bienvenida.generoNina },
    ];
    const btnsGenero = opcionesGenero.map((op) => el("button", {
      type: "button",
      class: "prof-genero-op" + (generoActual === op.valor ? " activo" : ""),
      "aria-pressed": String(generoActual === op.valor),
      onclick: () => {
        app.cambiarGenero?.(op.valor);
        btnsGenero.forEach((b, idx) => {
          const act = opcionesGenero[idx].valor === op.valor;
          b.classList.toggle("activo", act);
          b.setAttribute("aria-pressed", String(act));
        });
      },
    }, op.texto));
    selectorGenero = el("div", { class: "prof-genero", role: "group", "aria-label": t.bienvenida.generoAria }, ...btnsGenero);
  }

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
      el("div", { class: "bv-asomados", "aria-hidden": "true" },
        el("img", { class: "bv-asomado puki", src: "media/pausa/puki.png", alt: "" }),
        el("img", { class: "bv-asomado tuki", src: "media/pausa/tuki.png", alt: "" })),
      el("h2", { class: "prof-titulo" }, t.titulo),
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
      el("hr", { class: "prof-divisor" }),
      el("div", { class: "prof-ajustes" }, velSel, idiomaSel, selectorGenero),
      el("div", { class: "prof-pie-acciones" },
        el("button", { type: "button", class: "prof-link-ref", onclick: () => mostrarReferenciaItems(app, () => mostrarMenuProfesional(app, true), { idioma }) }, t.informe.btnReferenciaItems),
        el("button", { type: "button", class: "prof-volver", onclick: () => app.salirProfesional() },
          el("img", { class: "prof-volver-icono", src: "media/pausa/icono-casa.png", alt: "" }),
          t.volverBienvenida))));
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

// Metadatos de la pregunta (contenido, ítem SDQ/PSC-17 y grupo) para mostrar en la ficha.
function metaPregunta(app, n, t) {
  const num = n === "intro" ? 0 : n;
  const paso = app.pasos.find((p) => p.tipo === "pregunta" && p.numero === num);
  if (!paso) return null;
  if (num === 0) return el("div", { class: "meta-fila" }, el("span", { class: "meta-pill suave" }, t.practicaSinPuntaje));
  const tInf = t.informe;
  const contenido = tInf.contenidos[paso.contenido] || paso.contenido;
  const items = (paso.items || []).map((i) => `${i.instrumento} ${i.item}`).join(" / ");
  const grupo = paso.grupo ? (tInf.grupos[paso.grupo] || paso.grupo) : "";
  return el("div", { class: "meta-fila" },
    contenido ? el("span", { class: "meta-pill" }, contenido) : null,
    items ? el("span", { class: "meta-pill acento" }, items) : null,
    grupo ? el("span", { class: "meta-pill suave" }, grupo) : null);
}

// Ficha que aparece al terminar una pregunta: ítem de referencia, transcripción desplegable, 4 frases y comentario.
export function mostrarFicha(app, n, { volverAResumen = false } = {}) {
  const c = limpiar("guardadas");
  const idioma = idiomaActual(app);
  const t = textosRevision(idioma);
  const { escalaCabecera, filas, comentario, aviso, guardar } = crearBloqueEvaluacion(n, t.frases, t.comentarioPlaceholder, t);
  const alVolver = volverAResumen ? () => mostrarResumen(app) : () => app.irBienvenida();
  const sig = siguienteParte(app, n);
  const acciones = volverAResumen
    ? [
        el("button", { type: "button", class: "btn-informe verde", onclick: () => guardar(alVolver) }, t.guardarSolo),
        el("button", { type: "button", class: "btn-informe crema", onclick: () => app.verPregunta(n, app.velocidadRevision || 1) }, t.verDeNuevo),
        el("button", { type: "button", class: "btn-informe crema", onclick: alVolver }, t.volverSinGuardar),
      ]
    : [
        el("button", { type: "button", class: "btn-informe verde", onclick: () => guardar(() => irAParte(app, sig)) }, t.guardarSiguiente),
        el("button", { type: "button", class: "btn-informe crema", onclick: () => guardar(alVolver) }, t.guardarVolver),
        el("button", { type: "button", class: "btn-informe crema", onclick: () => app.verPregunta(n, app.velocidadRevision || 1) }, t.verDeNuevo),
        el("button", { type: "button", class: "btn-informe crema", onclick: alVolver }, t.volverSinGuardar),
      ];

  c.append(el("section", { class: "informe-caja ficha" },
    el("div", { class: "informe-cabecera" },
      el("div", { class: "informe-titulo-wrap" },
        el("div", { class: "ficha-cabecera-bloque" },
          el("span", { class: "ficha-etiqueta-parte" }, nombreParte(n, t)),
          el("h2", { class: "ficha-cita-pregunta" }, `"${textoPregunta(app, n)}"`)),
        metaPregunta(app, n, t))),
    crearDesplegableTranscripcion(app, n),
    escalaCabecera,
    ...filas,
    comentario,
    aviso,
    el("div", { class: "fila informe-acciones" }, ...acciones)));
  mostrar("guardadas");
}

// Muestra el informe de resultados con datos de ejemplo y al final la ficha corta de evaluación.
export function mostrarDashboardEjemplo(app, { volverAResumen = false } = {}) {
  const idioma = idiomaActual(app);
  const t = textosRevision(idioma);
  const tInf = t.informe;
  const { escalaCabecera, filas, comentario, aviso, guardar } = crearBloqueEvaluacion(
    "dashboard", t.frasesDashboard, t.comentarioDashboardPlaceholder, t);
  const alVolver = volverAResumen ? () => mostrarResumen(app) : () => app.irBienvenida();
  const accionesDash = volverAResumen
    ? [
        el("button", { type: "button", class: "btn-informe verde", onclick: () => guardar(alVolver) }, t.guardarSolo),
        el("button", { type: "button", class: "btn-informe crema", onclick: alVolver }, t.volverSinGuardar),
      ]
    : [
        el("button", { type: "button", class: "btn-informe verde", onclick: () => guardar(() => mostrarResumen(app)) }, t.guardarIrResumen),
        el("button", { type: "button", class: "btn-informe crema", onclick: () => guardar(alVolver) }, t.guardarVolver),
        el("button", { type: "button", class: "btn-informe crema", onclick: alVolver }, t.volverSinGuardar),
      ];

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
    el("div", { class: "fila informe-acciones" }, ...accionesDash));

  mostrarInforme(app, partidaEjemplo(app.historia), alVolver, {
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
    const abrirEdicion = () => (n === "dashboard"
      ? mostrarDashboardEjemplo(app, { volverAResumen: true })
      : mostrarFicha(app, n, { volverAResumen: true }));
    return el("div", { class: "resumen-bloque" + (lista ? "" : " pendiente") },
      el("h3", {}, nombreParte(n, t), lista ? "" : ` ${t.sinResponder}`,
        el("button", { type: "button", class: "btn-informe crema chico", onclick: abrirEdicion }, lista ? t.editar : t.responder)),
      lista
        ? el("ol", {}, ...frases.map((f, i) => el("li", {}, f, " ", el("b", {}, `${r.frases[i]} · ${t.escala[r.frases[i] - 1]}`))))
        : null,
      r && r.comentario ? el("p", { class: "resumen-comentario" }, t.comentarioPrefijo, r.comentario) : null);
  });

  const copiarAlPortapapeles = async (texto) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(texto);
        return true;
      }
    } catch (err) {}
    try {
      const tmp = el("textarea", { style: "position:fixed;opacity:0;" });
      tmp.value = texto;
      document.body.append(tmp);
      tmp.select();
      const ok = document.execCommand("copy");
      tmp.remove();
      return ok;
    } catch (err) {
      return false;
    }
  };

  const codigo = obtenerCodigoRevision();
  const asuntoConCodigo = `${t.asuntoCorreo} · ${codigo}`;
  const textoRespuestas = armarTextoCorreo(todas, resp, idioma, codigo);
  const urlSheets = (config.urlGoogleSheets || "").trim();
  const claveWeb3 = (config.claveWeb3Forms || "").trim();
  const envioDirecto = Boolean(urlSheets || claveWeb3);
  const ultimoEnvio = leerUltimoEnvio();
  const avisoEnvio = el("p", { class: "ficha-aviso", "aria-live": "polite" });
  const valorCodigo = el("span", { class: "resumen-codigo-valor" }, ultimoEnvio?.codigo || codigo);
  const btnCopiarCodigo = el("button", { type: "button", class: "btn-informe morado chico", onclick: async (e) => {
    const b = e.currentTarget;
    const ok = await copiarAlPortapapeles(valorCodigo.textContent || codigo);
    b.textContent = ok ? t.codigoCopiado : t.noSePudoCopiar;
    setTimeout(() => { if (b.isConnected) b.textContent = t.copiarCodigo; }, 2500);
  } }, t.copiarCodigo);
  const cajaCodigo = el("div", { class: "resumen-codigo", hidden: !ultimoEnvio },
    el("p", { class: "resumen-codigo-ayuda" }, t.codigoAyuda),
    el("div", { class: "resumen-codigo-fila" }, valorCodigo, btnCopiarCodigo));

  const mostrarEstadoEnviado = (envio) => {
    if (!envio || !envio.fechaISO) return;
    avisoEnvio.classList.add("enviado");
    avisoEnvio.textContent = t.estadoEnviado.replace("{fecha}", formatearFechaEnvio(envio.fechaISO));
    valorCodigo.textContent = envio.codigo || codigo;
    cajaCodigo.hidden = false;
  };
  if (ultimoEnvio) mostrarEstadoEnviado(ultimoEnvio);

  const respondidas = todas.filter((n) => completa(resp[n], n)).length;
  const pendientes = todas.length - respondidas;
  const hrefCorreo = envioDirecto ? null : enlaceCorreo(config.correoRevision, asuntoConCodigo, textoRespuestas);
  const etiquetaEnviar = ultimoEnvio ? t.enviarOtraRespuesta : t.enviarCorreo;
  const enviar = envioDirecto
    ? el("button", { type: "button", class: "btn-informe verde", onclick: async (e) => {
        const b = e.currentTarget;
        if (b.disabled) return;
        if (pendientes > 0 && !b.dataset.confirmadoIncompleto) {
          b.dataset.confirmadoIncompleto = "1";
          avisoEnvio.classList.remove("enviado");
          avisoEnvio.textContent = t.avisoIncompleto
            .replace("{respondidas}", String(respondidas))
            .replace("{total}", String(todas.length));
          b.textContent = t.enviarIgual;
          return;
        }
        delete b.dataset.confirmadoIncompleto;
        b.disabled = true;
        b.textContent = t.enviandoCorreo;
        avisoEnvio.classList.remove("enviado");
        avisoEnvio.textContent = "";
        try {
          if (urlSheets) {
            const { encabezados, fila } = armarFilaPlanilla(todas, resp, idioma, codigo);
            const r = await fetch(urlSheets, {
              method: "POST",
              redirect: "follow",
              headers: { "Content-Type": "text/plain;charset=utf-8" },
              body: JSON.stringify({
                encabezados,
                fila,
                correo: (config.correoRevision || "").trim(),
                asunto: asuntoConCodigo,
                texto: textoRespuestas,
              }),
            });
            const data = await r.json().catch(() => ({}));
            if (!r.ok || !data.ok) throw new Error("error");
          } else {
            const r = await fetch("https://api.web3forms.com/submit", {
              method: "POST",
              headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({
                access_key: claveWeb3,
                subject: asuntoConCodigo,
                from_name: "Puki y Tuki",
                message: textoRespuestas,
              }),
            });
            const data = await r.json().catch(() => ({}));
            if (!r.ok || !data.success) throw new Error("error");
          }
          const nuevoEnvio = guardarUltimoEnvio(codigo);
          mostrarEstadoEnviado(nuevoEnvio);
          cajaCodigo.scrollIntoView?.({ block: "nearest" });
          b.textContent = t.enviadoCorreo;
          setTimeout(() => { if (b.isConnected) { b.textContent = t.enviarOtraRespuesta; b.disabled = false; } }, 2500);
        } catch (err) {
          avisoEnvio.classList.remove("enviado");
          avisoEnvio.textContent = t.errorEnvioCorreo;
          b.textContent = leerUltimoEnvio() ? t.enviarOtraRespuesta : t.enviarCorreo;
          b.disabled = false;
        }
      } }, etiquetaEnviar)
    : (hrefCorreo ? el("a", { class: "btn-informe verde btn-enlace", href: hrefCorreo }, t.enviarCorreo) : null);

  const copiar = el("button", { type: "button", class: "btn-informe morado", onclick: async (e) => {
    const b = e.currentTarget;
    const ok = await copiarAlPortapapeles(textoRespuestas);
    b.textContent = ok ? t.respuestasCopiadas : t.noSePudoCopiar;
    setTimeout(() => { if (b.isConnected) b.textContent = t.copiarRespuestas; }, 2500);
  } }, t.copiarRespuestas);

  const borrar = el("button", { type: "button", class: "btn-informe amarillo", onclick: (e) => {
    const b = e.currentTarget;
    if (!b.dataset.ok) { b.dataset.ok = "1"; b.textContent = t.confirmarBorrar; return; }
    try { localStorage.removeItem(CLAVE); localStorage.removeItem(CLAVE_ENVIO); localStorage.removeItem(CLAVE_CODIGO); } catch (err) {}
    mostrarResumen(app);
  } }, t.borrarTodo);

  c.append(el("section", { class: "informe-caja resumen" },
    el("div", { class: "informe-cabecera" },
      el("div", { class: "informe-titulo-wrap" },
        el("h2", { class: "informe-titulo" }, t.misRespuestas),
        el("p", { class: "ficha-pregunta" }, t.resumenAyuda))),
    el("div", { class: "resumen-lista" }, ...bloques),
    avisoEnvio,
    cajaCodigo,
    el("div", { class: "fila informe-acciones" },
      el("button", { type: "button", class: "btn-informe crema", onclick: () => app.irBienvenida() }, t.volverMenu),
      copiar,
      enviar,
      borrar)));
  mostrar("guardadas");
}
