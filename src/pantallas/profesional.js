// Pantalla de revisión (propuesta): ver una pregunta (opción 3) o un capítulo completo. Menú con la intro y las 13 preguntas. Cada botón muestra las escenas
// que llevan a esa pregunta y la pregunta. Se abre con ?modo=profesional. No guarda ni envía nada:
// las respuestas van en el Forms. Se apaga con config.modoProfesional = false.
import { el, mostrar, limpiar } from "./ui.js";

// Preguntas ya vistas hasta el final: se marcan solo en este dispositivo (no se envía nada).
const CLAVE_VISTAS = "puki-tuki-revision-vistas";
const leerVistas = () => { try { return new Set(JSON.parse(localStorage.getItem(CLAVE_VISTAS) || "[]")); } catch (e) { return new Set(); } };
export function marcarVista(n) {
  const v = leerVistas(); v.add(String(n));
  try { localStorage.setItem(CLAVE_VISTAS, JSON.stringify([...v])); } catch (e) {}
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

export function mostrarMenuProfesional(app) {
  const c = limpiar("bienvenida");
  const numeros = app.pasos.filter((p) => p.tipo === "pregunta" && p.numero > 0).map((p) => p.numero);
  const velSel = el("select", { "aria-label": "Velocidad" },
    el("option", { value: "1" }, "Velocidad normal"), el("option", { value: "1.5" }, "Velocidad ×1.5"));

  const idiomaSel = el("select", { "aria-label": "Subtítulos" },
    el("option", { value: "" }, "Sin subtítulos"), el("option", { value: "pt" }, "Subtítulos en portugués"), el("option", { value: "en" }, "Subtítulos en inglés"));
  idiomaSel.value = app.idiomaRevision || "";
  idiomaSel.addEventListener("change", () => { app.idiomaRevision = idiomaSel.value || null; });
  const capitulos = app.historia.capitulos.filter((x) => x.id !== "intro");
  const capSel = el("select", { "aria-label": "Capítulo" }, ...capitulos.map((x) => el("option", { value: x.id }, app.textosEs[x.titulo])));
  const vistas = leerVistas();
  const botones = ["intro", ...numeros].map((n) => el("button", {
    class: "prof-boton" + (vistas.has(String(n)) ? " vista" : ""),
    title: vistas.has(String(n)) ? "Ya la vio" : "",
    onclick: () => {
      // un audio vacío dentro del toque desbloquea el sonido en Safari
      try { new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=").play().catch(() => {}); } catch (e) {}
      app.verPregunta(n, Number(velSel.value));
    },
  }, vistas.has(String(n)) ? "✓ " : "", n === "intro" ? "Introducción" : `Pregunta ${n}`));
  const borrar = vistas.size
    ? el("button", { class: "prof-borrar", onclick: () => { try { localStorage.removeItem(CLAVE_VISTAS); } catch (e) {} mostrarMenuProfesional(app); } }, "Quitar marcas")
    : null;

  c.append(
    el("div", { class: "bv-izquierda" },
      el("img", { class: "bv-titulo", src: "media/bienvenida/titulo.png", alt: "Puki y Tuki: un día en el colegio" }),
      el("img", { class: "bv-personajes", src: "media/bienvenida/puki-tuki.png", alt: "" })),
    el("div", { class: "bv-panel prof-panel" },
      el("p", { class: "bv-descripcion" }, "Revisión (profesionales)"),
      el("section", { class: "prof-bloque" },
        el("h3", {}, "Ver una pregunta"),
        el("p", { class: "prof-ayuda" },
          "Para responder el formulario: muestra las escenas que llevan a la pregunta y la pregunta. ",
          "Puede verla las veces que quiera. Las que ya vio quedan marcadas con ✓, solo en este dispositivo; no se envía nada."),
        el("div", { class: "prof-grilla" }, ...botones), borrar),
      el("section", { class: "prof-bloque" },
        el("h3", {}, "Ver un capítulo completo"),
        el("div", { class: "prof-fila" }, capSel,
          el("button", { class: "prof-ver", onclick: () => app.verCapitulo(capSel.value, Number(velSel.value)) }, "Ver capítulo"))),
      el("div", { class: "prof-pie" }, velSel, idiomaSel,
        el("button", { class: "prof-volver", onclick: () => app.salirProfesional() }, "Volver a la bienvenida"))));
  mostrar("bienvenida");
}
