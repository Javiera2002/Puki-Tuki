// Informe del adulto: puntaje por grupo, tabla por pregunta y aparte las pendientes. Sin frases redactadas.
import { el, mostrar, limpiar } from "./ui.js";
import { GRUPOS, sumaPorGrupo } from "../datos/puntaje.js";
import { descargar, puedeCompartir, compartir, textoJSON } from "../datos/exportar.js";
import * as P from "../datos/partida.js";
import { config } from "../../config.js?v=50";
import { textosRevision } from "../../contenido/textos_revision.js?v=50";

function parecidoBadge(r, t) {
  if (r.posicion == null) return el("span", {}, "—");
  if (r.estado === "centro") return el("span", { class: "pill-resp centro" }, t.ninguno);
  const esPuki = r.posicion < 0;
  const quien = esPuki ? "Puki" : "Tuki";
  const conDif = (esPuki ? "puki" : "tuki") === r.dificultad;
  return el("span", { class: `pill-resp ${esPuki ? "puki" : "tuki"}` },
    `${quien} ${conDif ? t.conDificultad : t.sinDificultad}`);
}

function formatoPosicion(r, t) {
  if (r.posicion == null) return "—";
  if (r.estado === "centro" || r.posicion === 0) return t.centroPos;
  const pct = Math.abs(Math.round(r.posicion));
  return `${pct}% ${t.hacia} ${r.posicion < 0 ? "Puki" : "Tuki"}`;
}

export function mostrarInforme(app, partida, alVolver, opciones = {}) {
  const idioma = opciones.idioma || (app?.idiomaActual ? app.idiomaActual() : "es");
  const { ejemplo = false, pieExtra = null } = opciones;
  const textos = textosRevision(idioma);
  const t = textos.informe;
  const logoSrc = config.logoTituloPorIdioma?.[idioma] || "media/bienvenida/titulo.png";
  if (!ejemplo) P.evento(partida, "informe_abierto");
  const c = limpiar("informe");
  const sumas = sumaPorGrupo(partida.respuestas);
  const hechas = partida.respuestas.filter((r) => r.estado === "respondida" || r.estado === "centro");
  const pendientes = partida.respuestas.filter((r) => !(r.estado === "respondida" || r.estado === "centro"));
  const atencion = pendientes.filter((r) => r.estado !== "no_presentada");
  const noPresentadas = pendientes.filter((r) => r.estado === "no_presentada");
  const salida = el("pre", { class: "json-texto", hidden: true });
  const nombreContenido = (contenido) => t.contenidos[contenido] || contenido;
  const textoItems = (r) => r.items.map((i) => `${i.instrumento} ${i.item}`).join(" / ");

  const fila = (r) => el("tr", {},
    el("td", {}, r.numero),
    el("td", {}, nombreContenido(r.contenido)),
    el("td", {}, textoItems(r)),
    el("td", {}, parecidoBadge(r, t)),
    el("td", {}, formatoPosicion(r, t)),
    el("td", {}, r.puntaje ?? "—"));

  const filaPendiente = (r) => el("tr", {},
    el("td", {}, r.numero),
    el("td", {}, nombreContenido(r.contenido)),
    el("td", {}, textoItems(r)),
    el("td", {}, t.estados[r.estado] || r.estado));

  const metaPills = [
    el("span", { class: "meta-pill" }, `📅 ${partida.inicio.slice(0, 16).replace("T", " ")}`),
    el("span", { class: "meta-pill" }, `${t.estadoPrefijo} ${t.estadosPartida[partida.estado] || partida.estado}`),
    partida.edad ? el("span", { class: "meta-pill" }, `${t.edadPrefijo} ${partida.edad} ${t.anios}`) : null,
    ejemplo ? el("span", { class: "meta-pill acento" }, t.datosEjemplo) : null,
    partida.revision && !ejemplo ? el("span", { class: "meta-pill acento" }, t.modoRevision) : null,
    el("span", { class: "meta-pill suave" }, `${t.codigoPrefijo} ${partida.codigo}`),
  ].filter(Boolean);

  const bloquePendientes = [];
  if (atencion.length) {
    bloquePendientes.push(
      el("h3", { class: "informe-subtitulo" }, t.sinRespuestaTitulo),
      el("div", { class: "tabla-marco" },
        el("table", { class: "tabla" },
          el("tr", {}, el("th", {}, t.colNum), el("th", {}, t.colContenido), el("th", {}, t.colItem), el("th", {}, t.colEstado)),
          ...atencion.map(filaPendiente))));
  }
  if (noPresentadas.length) {
    bloquePendientes.push(
      el("details", { class: "informe-desplegable" },
        el("summary", {}, `${noPresentadas.length} ${noPresentadas.length === 1 ? t.noPresentadaSingular : t.noPresentadaPlural} — ${t.verDetalle}`),
        el("div", { class: "tabla-marco" },
          el("table", { class: "tabla" },
            el("tr", {}, el("th", {}, t.colNum), el("th", {}, t.colContenido), el("th", {}, t.colItem), el("th", {}, t.colEstado)),
            ...noPresentadas.map(filaPendiente)))));
  }
  if (!atencion.length && !noPresentadas.length) {
    bloquePendientes.push(
      el("h3", { class: "informe-subtitulo" }, t.pendientesTitulo),
      el("p", { class: "informe-vacio" }, t.todasRespondidas));
  }

  const tarjeta = el("section", { class: "informe-caja" },
    el("div", { class: "informe-cabecera" },
      el("img", { class: "informe-logo", src: logoSrc, alt: textos.app.tituloPagina }),
      el("div", { class: "informe-titulo-wrap" },
        el("h2", { class: "informe-titulo" }, t.titulo),
        el("div", { class: "meta-fila" }, ...metaPills))),
    el("h3", { class: "informe-subtitulo" }, t.puntajePorGrupo),
    el("div", { class: "grupos" }, ...Object.entries(GRUPOS).map(([g, info]) => {
      const s = sumas[g];
      const txtEstado = s.faltan === 0
        ? `${t.completo} · ${s.respondidas} ${t.de} ${info.preguntas} ${t.respondidas}`
        : `${s.respondidas} ${t.de} ${info.preguntas} ${t.respondidas} (${t.faltan} ${s.faltan})`;
      return el("div", { class: `grupo grupo-${g}` },
        el("div", { class: "grupo-nombre" }, t.grupos[g] || info.nombre),
        el("div", { class: "grupo-suma" }, `${s.suma} / ${info.maximo}`),
        el("div", { class: "grupo-faltan" }, txtEstado));
    })),
    el("h3", { class: "informe-subtitulo" }, t.respuestasTitulo),
    hechas.length
      ? el("div", { class: "tabla-marco" },
          el("table", { class: "tabla" },
            el("tr", {}, el("th", {}, t.colNum), el("th", {}, t.colContenido), el("th", {}, t.colItem), el("th", {}, t.colParecido), el("th", {}, t.colPosicion), el("th", {}, t.colPuntaje)),
            ...hechas.map(fila)))
      : el("p", { class: "informe-vacio" }, t.ningunaRespuesta),
    ...bloquePendientes,
    el("p", { class: "nota" }, t.notaJson),
    el("div", { class: "fila informe-acciones" },
      el("button", { class: "btn-informe morado", onclick: () => { if (!ejemplo) { P.evento(partida, "descarga"); app.partida === partida && app.guardar(); } descargar(partida); } }, t.descargarJson),
      puedeCompartir(partida) ? el("button", { class: "btn-informe verde", onclick: () => compartir(partida).catch(() => {}) }, t.compartirArchivo) : null,
      el("button", { class: "btn-informe amarillo", onclick: () => { salida.hidden = !salida.hidden; salida.textContent = textoJSON(partida); } }, t.verJson),
      el("button", { class: "btn-informe crema", onclick: alVolver },
        el("img", { class: "btn-informe-icono", src: "media/pausa/icono-casa.png", alt: "" }),
        t.volver)),
    salida);

  c.append(tarjeta);
  if (pieExtra) c.append(pieExtra);
  c.scrollTop = 0;
  mostrar("informe");
}
