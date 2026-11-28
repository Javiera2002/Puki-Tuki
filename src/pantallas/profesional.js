// Pantalla de revisión (propuesta): ver una pregunta o un capítulo completo. Se abre con el botón de la
// bienvenida o con ?modo=profesional. Después de ver cada pregunta, el profesional responde una ficha
// (las 4 frases y el comentario de la sección 5 del cuestionario). «Mis respuestas» las muestra juntas
// para pasarlas al Forms. Las respuestas quedan en el navegador (localStorage). Se apaga con
// config.modoProfesional = false.
import { el, mostrar, limpiar } from "./ui.js";

const CLAVE = "puki-tuki-revision-respuestas";
export const FRASES = [
  "La situación es comprensible para un niño de 4 a 7 años.",
  "La situación representa bien lo que se le pregunta al niño.",
  "Las preguntas son comprensibles para un niño de esa edad.",
  "La situación es apropiada para niños de esa edad.",
];
export const ESCALA = ["Totalmente en desacuerdo", "En desacuerdo", "Ni de acuerdo ni en desacuerdo", "De acuerdo", "Totalmente de acuerdo"];

export function leerRespuestas() {
  try { return JSON.parse(localStorage.getItem(CLAVE) || "{}"); } catch (e) { return {}; }
}
function guardarRespuesta(n, r) {
  const todas = leerRespuestas(); todas[n] = r;
  try { localStorage.setItem(CLAVE, JSON.stringify(todas)); } catch (e) {}
}
const nombre = (n) => (n === "intro" ? "Introducción" : `Pregunta ${n}`);
const completa = (r) => r && r.frases && r.frases.every((x) => x);

// Pregunta que escucha el niño (para la ficha y el resumen).
function textoPregunta(app, n) {
  const clave = n === "intro" ? "I-03_1" : `R${String(n).padStart(2, "0")}_pregunta`;
  return app.textosEs[clave] || "";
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

const partes = (app) => ["intro", ...app.pasos.filter((p) => p.tipo === "pregunta" && p.numero > 0).map((p) => p.numero)];

export function mostrarMenuProfesional(app) {
  const c = limpiar("bienvenida");
  const velSel = el("select", { "aria-label": "Velocidad" },
    el("option", { value: "1" }, "Velocidad normal"), el("option", { value: "1.5" }, "Velocidad ×1.5"));
  velSel.value = String(app.velocidadRevision || 1);
  velSel.addEventListener("change", () => { app.velocidadRevision = Number(velSel.value); });

  const idiomaSel = el("select", { "aria-label": "Subtítulos" },
    el("option", { value: "" }, "Sin subtítulos"), el("option", { value: "pt" }, "Subtítulos en portugués"), el("option", { value: "en" }, "Subtítulos en inglés"));
  idiomaSel.value = app.idiomaRevision || "";
  idiomaSel.addEventListener("change", () => { app.idiomaRevision = idiomaSel.value || null; });
  const capitulos = app.historia.capitulos.filter((x) => x.id !== "intro");
  const capSel = el("select", { "aria-label": "Capítulo" }, ...capitulos.map((x) => el("option", { value: x.id }, app.textosEs[x.titulo])));
  const resp = leerRespuestas();
  const botones = partes(app).map((n) => el("button", {
    class: "prof-boton" + (completa(resp[n]) ? " vista" : ""),
    onclick: () => {
      // un audio vacío dentro del toque desbloquea el sonido en Safari
      try { new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=").play().catch(() => {}); } catch (e) {}
      app.verPregunta(n, Number(velSel.value));
    },
  }, completa(resp[n]) ? "✓ " : "", nombre(n)));
  const nResp = partes(app).filter((n) => completa(resp[n])).length;

  c.append(
    el("div", { class: "bv-izquierda" },
      el("img", { class: "bv-titulo", src: "media/bienvenida/titulo.png", alt: "Puki y Tuki: un día en el colegio" }),
      el("img", { class: "bv-personajes", src: "media/bienvenida/puki-tuki.png", alt: "" })),
    el("div", { class: "bv-panel prof-panel" },
      el("p", { class: "bv-descripcion" }, "Revisión (profesionales)"),
      el("section", { class: "prof-bloque" },
        el("h3", {}, "Ver y evaluar una pregunta"),
        el("p", { class: "prof-ayuda" },
          "Se muestran las escenas que llevan a la pregunta y la pregunta; después puede evaluarla. ",
          "Las respondidas quedan con ✓. En «Mis respuestas» las ve todas juntas para pasarlas al formulario."),
        el("div", { class: "prof-grilla" }, ...botones),
        el("button", { class: "prof-ver prof-resumen", onclick: () => mostrarResumen(app) }, `Mis respuestas (${nResp} de ${partes(app).length})`)),
      el("section", { class: "prof-bloque" },
        el("h3", {}, "Ver un capítulo completo"),
        el("div", { class: "prof-fila" }, capSel,
          el("button", { class: "prof-ver", onclick: () => app.verCapitulo(capSel.value, Number(velSel.value)) }, "Ver capítulo"))),
      el("div", { class: "prof-pie" }, velSel, idiomaSel,
        el("button", { class: "prof-volver", onclick: () => app.salirProfesional() }, "Volver a la bienvenida"))));
  mostrar("bienvenida");
}

// Ficha que aparece al terminar una pregunta: las 4 frases de 1 a 5 y un comentario.
export function mostrarFicha(app, n) {
  const c = limpiar("guardadas");
  const previa = leerRespuestas()[n] || { frases: [null, null, null, null], comentario: "" };
  const elegidas = [...previa.frases];
  const aviso = el("p", { class: "ficha-aviso", "aria-live": "polite" });
  const filas = FRASES.map((f, i) => {
    const btns = ESCALA.map((txt, k) => el("button", {
      class: "ficha-opcion" + (elegidas[i] === k + 1 ? " elegida" : ""),
      title: txt, "aria-label": `${k + 1}: ${txt}`,
      onclick: (e) => {
        elegidas[i] = k + 1;
        e.currentTarget.parentElement.querySelectorAll(".ficha-opcion").forEach((b, j) => b.classList.toggle("elegida", j === k));
      },
    }, String(k + 1)));
    return el("div", { class: "ficha-fila" }, el("span", { class: "ficha-frase" }, `${i + 1}. ${f}`), el("div", { class: "ficha-opciones" }, ...btns));
  });
  const comentario = el("textarea", { class: "ficha-comentario", rows: "3",
    placeholder: "Comentario (opcional): si algo le pareció difícil de entender o poco relacionado con la situación, ¿qué cambiaría?" });
  comentario.value = previa.comentario || "";
  const guardar = (despues) => {
    if (!elegidas.every((x) => x)) { aviso.textContent = "Falta marcar alguna frase."; return; }
    guardarRespuesta(n, { frases: elegidas, comentario: comentario.value.trim() });
    despues();
  };
  c.append(el("section", { class: "informe-caja ficha" },
    el("div", { class: "informe-cabecera" },
      el("div", { class: "informe-titulo-wrap" },
        el("h2", { class: "informe-titulo" }, `${nombre(n)}: su evaluación`),
        el("p", { class: "ficha-pregunta" }, `Pregunta que escucha el niño: «${textoPregunta(app, n)}»`))),
    el("p", { class: "ficha-escala" }, "1 = Totalmente en desacuerdo · 2 = En desacuerdo · 3 = Ni de acuerdo ni en desacuerdo · 4 = De acuerdo · 5 = Totalmente de acuerdo"),
    ...filas, comentario, aviso,
    el("div", { class: "fila informe-acciones" },
      el("button", { class: "btn-informe verde", onclick: () => guardar(() => app.irBienvenida()) }, "Guardar y volver al menú"),
      el("button", { class: "btn-informe crema", onclick: () => app.verPregunta(n, app.velocidadRevision || 1) }, "Ver de nuevo la escena"),
      el("button", { class: "btn-informe crema", onclick: () => app.irBienvenida() }, "Volver sin guardar"))));
  mostrar("guardadas");
}

// Todas las respuestas juntas, en el orden del formulario, para pasarlas al Forms.
export function mostrarResumen(app) {
  const c = limpiar("guardadas");
  const resp = leerRespuestas();
  const bloques = partes(app).map((n) => {
    const r = resp[n];
    return el("div", { class: "resumen-bloque" + (completa(r) ? "" : " pendiente") },
      el("h3", {}, nombre(n), completa(r) ? "" : " (sin responder)",
        el("button", { class: "btn-informe crema chico", onclick: () => mostrarFicha(app, n) }, completa(r) ? "Editar" : "Responder")),
      completa(r)
        ? el("ol", {}, ...FRASES.map((f, i) => el("li", {}, f, " ", el("b", {}, `${r.frases[i]} · ${ESCALA[r.frases[i] - 1]}`))))
        : null,
      r && r.comentario ? el("p", { class: "resumen-comentario" }, "Comentario: ", r.comentario) : null);
  });
  const borrar = el("button", { class: "btn-informe amarillo", onclick: (e) => {
    const b = e.currentTarget;
    if (!b.dataset.ok) { b.dataset.ok = "1"; b.textContent = "¿Seguro? Toque otra vez para borrar todo"; return; }
    try { localStorage.removeItem(CLAVE); } catch (err) {}
    mostrarResumen(app);
  } }, "Borrar mis respuestas");
  c.append(el("section", { class: "informe-caja resumen" },
    el("div", { class: "informe-cabecera" },
      el("div", { class: "informe-titulo-wrap" },
        el("h2", { class: "informe-titulo" }, "Mis respuestas"),
        el("p", { class: "ficha-pregunta" }, "Páselas a la sección con el mismo nombre del formulario."))),
    el("div", { class: "resumen-lista" }, ...bloques),
    el("div", { class: "fila informe-acciones" },
      el("button", { class: "btn-informe crema", onclick: () => app.irBienvenida() }, "Volver al menú"),
      borrar)));
  mostrar("guardadas");
}
