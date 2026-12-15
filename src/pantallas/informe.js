// Informe del adulto: puntaje total, puntaje por grupo, tabla por pregunta y aparte las pendientes. Sin frases redactadas.
import { el, mostrar, limpiar } from "./ui.js?v=91";
import { GRUPOS, resumenPuntaje } from "../datos/puntaje.js?v=91";
import { descargar, puedeCompartir, compartir, textoJSON } from "../datos/exportar.js";
import * as P from "../datos/partida.js?v=91";
import { config } from "../../config.js?v=91";
import { textosRevision } from "../../contenido/textos_revision.js?v=91";
import { mostrarReferenciaItems } from "./referencia_items.js?v=91";

function parecidoBadge(r, t) {
  if (r.posicion == null) return el("span", {}, "—");
  if (r.estado === "centro") return el("span", { class: "pill-resp centro" }, t.ninguno);
  const esPuki = r.posicion < 0;
  const conDif = (esPuki ? "puki" : "tuki") === r.dificultad;
  return el("span", { class: `pill-resp ${conDif ? "con-dif" : "sin-dif"}` },
    conDif ? t.resultadoConDif : t.resultadoSinDif);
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
  if (idioma !== "es" && !app?.textosIdioma && !opciones.yaCargoIdioma && app?.cargarIdioma) {
    app.cargarIdioma(idioma).then(() => mostrarInforme(app, partida, alVolver, { ...opciones, yaCargoIdioma: true }));
    return;
  }
  const textos = textosRevision(idioma);
  const t = textos.informe;
  const logoSrc = config.logoTituloPorIdioma?.[idioma] || "media/bienvenida/titulo.png";
  if (!ejemplo) P.evento(partida, "informe_abierto");
  const c = limpiar("informe");
  const resumen = resumenPuntaje(partida.respuestas);
  const sumas = resumen.porGrupo;
  const hechas = partida.respuestas.filter((r) => r.estado === "respondida" || r.estado === "centro");
  const pendientes = partida.respuestas.filter((r) => !(r.estado === "respondida" || r.estado === "centro"));
  const atencion = pendientes.filter((r) => r.estado !== "no_presentada");
  const noPresentadas = pendientes.filter((r) => r.estado === "no_presentada");
  const salida = el("pre", { class: "json-texto", hidden: true });
  const textosHistoria = idioma !== "es" && app?.textosIdioma
    ? { ...(app.textosEs || {}), ...app.textosIdioma }
    : (app?.textosEs || {});
  const descripcionContenido = (contenido) => t.contenidosLargos?.[contenido] || t.contenidos[contenido] || contenido;
  const textoItems = (r) => r.items.map((i) => `${i.instrumento} ${i.item}`).join(" / ");
  const preguntaDelCuento = (r) => textosHistoria[`R${String(r.numero).padStart(2, "0")}_pregunta`] || "";

  const celdaContenido = (r) => {
    const desc = descripcionContenido(r.contenido);
    const preg = preguntaDelCuento(r);
    const grupoNombre = t.grupos?.[r.grupo] || r.grupo || "";
    if (!preg && !grupoNombre) return el("td", {}, desc);
    const detalle = el("div", { class: "item-detalle-info", hidden: true },
      preg ? el("p", { class: "item-detalle-linea" }, el("strong", {}, `${t.etiquetaPreguntaCuento} `), `"${preg}"`) : null,
      grupoNombre ? el("p", { class: "item-detalle-linea suave" }, el("strong", {}, `${t.etiquetaGrupoItem} `), grupoNombre) : null);
    const btnInfo = el("button", {
      type: "button",
      class: "btn-info-item",
      title: preg ? `${t.etiquetaPreguntaCuento} "${preg}"` : t.btnInfoItem,
      "aria-label": `${t.btnInfoItem} (${r.numero})`,
      "aria-expanded": "false",
      onclick: (e) => {
        const abierto = !detalle.hidden;
        detalle.hidden = abierto;
        e.currentTarget.setAttribute("aria-expanded", String(!abierto));
        e.currentTarget.classList.toggle("activo", !abierto);
      },
    }, "i");
    return el("td", { class: "col-contenido" },
      el("div", { class: "contenido-fila" }, el("span", {}, desc), btnInfo),
      detalle);
  };

  const fila = (r) => el("tr", {},
    el("td", {}, r.numero),
    celdaContenido(r),
    el("td", { class: "col-item" }, textoItems(r)),
    el("td", {}, parecidoBadge(r, t)),
    el("td", {}, formatoPosicion(r, t)),
    el("td", { class: "col-puntaje" }, r.puntaje ?? "—"));

  const filaPendiente = (r) => el("tr", {},
    el("td", {}, r.numero),
    celdaContenido(r),
    el("td", { class: "col-item" }, textoItems(r)),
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

  const txtConDif = t.totalConDificultad
    .replace("{n}", String(resumen.conDificultad))
    .replace("{resp}", String(resumen.respondidas));

  const tarjetaTotal = el("div", { class: "resumen-total" },
    el("div", { class: "resumen-total-bloque principal" },
      el("div", { class: "resumen-total-etiqueta" }, t.totalDificultadesTitulo),
      el("div", { class: "resumen-total-numero" }, `${resumen.suma} / ${resumen.maximo}`),
      el("div", { class: "resumen-total-detalle" }, txtConDif),
      !pieExtra ? el("div", { class: "resumen-total-nota" }, t.notaExploratoriaCorta) : null));

  const abrirReferencia = () => mostrarReferenciaItems(
    app,
    () => mostrarInforme(app, partida, alVolver, opciones),
    { idioma },
  );

  const tarjeta = el("section", { class: "informe-caja" },
    el("div", { class: "informe-cabecera" },
      el("img", { class: "informe-logo", src: logoSrc, alt: textos.app.tituloPagina }),
      el("div", { class: "informe-titulo-wrap" },
        el("h2", { class: "informe-titulo" }, t.titulo),
        el("div", { class: "meta-fila" }, ...metaPills))),
    el("h3", { class: "informe-subtitulo" }, t.puntajePorGrupo),
    tarjetaTotal,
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
            ...hechas.map(fila),
            el("tr", { class: "fila-total" },
              el("td", { colspan: "5" }, `${t.filaTotal} (${txtConDif})`),
              el("td", { class: "col-puntaje" }, `${resumen.suma} / ${resumen.maximo}`))))
      : el("p", { class: "informe-vacio" }, t.ningunaRespuesta),
    ...bloquePendientes,
    el("p", { class: "nota" }, t.notaJson),
    el("div", { class: "fila informe-acciones" },
      el("button", { class: "btn-informe morado", onclick: () => { if (!ejemplo) { P.evento(partida, "descarga"); app.partida === partida && app.guardar(); } descargar(partida); } }, t.descargarJson),
      puedeCompartir(partida) ? el("button", { class: "btn-informe verde", onclick: () => compartir(partida).catch(() => {}) }, t.compartirArchivo) : null,
      el("button", { class: "btn-informe amarillo", onclick: () => { salida.hidden = !salida.hidden; salida.textContent = textoJSON(partida); } }, t.verJson),
      config.modoProfesional
        ? el("button", { type: "button", class: "btn-informe crema", onclick: abrirReferencia }, t.btnReferenciaItems)
        : null,
      el("button", { class: "btn-informe crema", onclick: alVolver },
        el("img", { class: "btn-informe-icono", src: "media/pausa/icono-casa.png", alt: "" }),
        t.volver)),
    salida);

  c.append(tarjeta);
  if (pieExtra) c.append(pieExtra);
  c.scrollTop = 0;
  mostrar("informe");
}
