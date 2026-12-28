// Informe del adulto: resumen visual con barras moradas, comparación ítem a ítem con adultos, observaciones e impresión limpia.
import { el, mostrar, limpiar, aviso } from "./ui.js?v=132";
import { GRUPOS, resumenPuntaje } from "../datos/puntaje.js?v=132";
import { descargar, puedeCompartir, compartir, textoJSON } from "../datos/exportar.js?v=132";
import * as P from "../datos/partida.js?v=132";
import * as A from "../datos/almacen.js?v=132";
import { config } from "../../config.js?v=132";
import { textosRevision } from "../../contenido/textos_revision.js?v=132";
import { mostrarReferenciaItems } from "./referencia_items.js?v=132";
import {
  ICONOS,
  crearBarraSuperior, crearPieAyuda,
  claveNino,
  formatearFechaCorta,
  formatearEdad,
  nombreVisiblePartida,
  abrirModalConfirmacion,
} from "./barra_adulto.js?v=132";

// Enlaces temporales en memoria para previsualizar archivos adjuntos grandes en la sesión actual.
const urlsAdjuntosSesion = new Map();
const ITEMS_INVERSOS_SDQ = new Set([11, 14]);
const ORDEN_GRUPOS = ["sdq_emocional", "sdq_pares", "psc_extra"];

function esItemInverso(r) {
  return (r.items || []).some((i) => i.instrumento === "SDQ" && ITEMS_INVERSOS_SDQ.has(Number(i.item)));
}

function formatoPosicion(r, t) {
  if (r.posicion == null) return "";
  if (r.estado === "centro" || r.posicion === 0) return t.centroPos;
  const pct = Math.abs(Math.round(r.posicion));
  return `${pct}% ${t.hacia} ${r.posicion < 0 ? "Puki" : "Tuki"}`;
}

function parecidoBadge(r, t) {
  if (r.posicion == null) return el("span", { class: "ad-n-sub" }, t.estados[r.estado] || "—");
  if (r.estado === "centro") return el("span", { class: "pill-resp centro" }, t.ninguno);
  const esPuki = r.posicion < 0;
  const conDif = (esPuki ? "puki" : "tuki") === r.dificultad;
  return el("span", { class: `pill-resp ${conDif ? "con-dif" : "sin-dif"}` },
    conDif ? t.resultadoConDif : t.resultadoSinDif);
}

function pastillaPuntaje(val, estado = null, t = null) {
  if (val == null) {
    if (estado && estado !== "no_presentada" && estado !== "presentada" && t?.estados?.[estado]) {
      return el("span", { class: "ad-pt-pill na", title: t.estados[estado] }, "—");
    }
    return el("span", { class: "ad-pt-pill na" }, "—");
  }
  return el("span", { class: `ad-pt-pill p${val}` }, String(val));
}

function sumaGrupoAdulto(respuestasBase, ptsAdulto, grupoClave) {
  let suma = 0;
  let tiene = false;
  respuestasBase.forEach((r, idx) => {
    if (r.grupo === grupoClave && ptsAdulto?.[idx] != null) {
      suma += Number(ptsAdulto[idx]);
      tiene = true;
    }
  });
  return tiene ? suma : null;
}

function formatearFechaImpresion(valor, idioma = "es", conHora = false) {
  const MESES = {
    es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sept", "oct", "nov", "dic"],
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    pt: ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"],
  };
  const d = valor instanceof Date ? valor : new Date(valor);
  if (Number.isNaN(d.getTime())) return formatearFechaCorta(valor, idioma);
  const tabla = MESES[idioma] || MESES.es;
  const base = `${d.getDate()} ${tabla[d.getMonth()]} ${d.getFullYear()}`;
  if (!conHora) return base;
  const dos = (n) => String(n).padStart(2, "0");
  return `${base}, ${dos(d.getHours())}:${dos(d.getMinutes())}`;
}

function imprimirInformeUnaPagina(partida, textos, idioma) {
  const hoja = document.getElementById("hoja-print");
  if (!hoja) {
    window.print();
    return;
  }
  const t = textos.informe;
  const nom = nombreVisiblePartida(partida, textos);
  const res = resumenPuntaje(partida.respuestas || []);
  const fam = partida.adultos?.Familia;
  const prof = partida.adultos?.Profesor;
  const textoItems = (r) => (r.items || []).map((i) => `${i.instrumento} ${i.item}`).join(" / ");
  const descCorto = (c) => t.contenidos[c] || c;

  const metaPartes = [
    nom,
    formatearEdad(partida, textos),
    (partida.curso || "").trim(),
    `${t.fechaSesionPrefijo} ${formatearFechaImpresion(partida.inicio, idioma, false)}`,
    `${t.fechaDescargaPrefijo} ${formatearFechaImpresion(new Date(), idioma, true)}`,
    `${t.codigoPrefijo} ${partida.codigo}`,
  ].filter(Boolean).join(" · ");

  const cajasGrupo = ORDEN_GRUPOS.map((g) => {
    const info = GRUPOS[g];
    const sNino = res.porGrupo[g]?.suma ?? 0;
    const sFam = fam ? sumaGrupoAdulto(partida.respuestas, fam.pts, g) : null;
    const sProf = prof ? sumaGrupoAdulto(partida.respuestas, prof.pts, g) : null;
    return el("div", { class: "p-gbox" },
      el("strong", {}, t.grupos[g] || info.nombre),
      el("div", {}, `${t.rolNino}: ${sNino} / ${info.maximo}`),
      sFam != null ? el("div", {}, `${t.rolFamilia}: ${sFam} / ${info.maximo}`) : null,
      sProf != null ? el("div", {}, `${t.rolProfesor}: ${sProf} / ${info.maximo}`) : null);
  });

  const filasTabla = (partida.respuestas || []).map((r, idx) => el("tr", {},
    el("td", {}, String(r.numero)),
    el("td", {}, descCorto(r.contenido)),
    el("td", {}, textoItems(r)),
    el("td", {}, r.puntaje != null ? String(r.puntaje) : (t.estados[r.estado] || "—")),
    fam ? el("td", {}, fam.pts?.[idx] != null ? String(fam.pts[idx]) : "—") : null,
    prof ? el("td", {}, prof.pts?.[idx] != null ? String(prof.pts[idx]) : "—") : null));

  hoja.replaceChildren(...[
    el("h1", {}, `${textos.app.tituloPagina} · ${t.titulo}`),
    el("p", { class: "p-meta" }, metaPartes),
    el("p", { class: "p-tot" }, `${t.totalDificultadesTitulo}: ${res.suma} / ${res.maximo} (${t.totalConDificultad.replace("{n}", String(res.conDificultad)).replace("{resp}", String(res.respondidas))})`),
    el("div", { class: "p-grupos" }, ...cajasGrupo),
    el("table", {},
      el("thead", {},
        el("tr", {},
          el("th", {}, t.colNum),
          el("th", {}, t.colContenido),
          el("th", {}, t.colItem),
          el("th", {}, t.rolNino),
          fam ? el("th", {}, t.rolFamilia) : null,
          prof ? el("th", {}, t.rolProfesor) : null)),
      el("tbody", {}, ...filasTabla)),
    el("strong", {}, `${t.obsTitulo}:`),
    el("p", { class: "p-obs" }, (partida.observaciones || "").trim() || "—"),
    el("p", { class: "p-pie" }, t.notaExploratoriaCorta),
  ].filter(Boolean));

  document.body.classList.add("imprimiendo-informe");
  const limpiarModoPrint = () => {
    document.body.classList.remove("imprimiendo-informe");
    window.removeEventListener("afterprint", limpiarModoPrint);
  };
  window.addEventListener("afterprint", limpiarModoPrint);
  window.print();
  setTimeout(limpiarModoPrint, 1200);
}

export function mostrarInforme(app, partida, alVolver, opciones = {}) {
  const idioma = opciones.idioma || (app?.idiomaActual ? app.idiomaActual() : "es");
  const { ejemplo = false, pieExtra = null } = opciones;
  if (idioma !== "es" && !app?.textosIdioma && !opciones.yaCargoIdioma && app?.cargarIdioma) {
    app.cargarIdioma(idioma).then(() => mostrarInforme(app, partida, alVolver, { ...opciones, yaCargoIdioma: true }));
    return;
  }

  if (!partida.adultos || typeof partida.adultos !== "object") partida.adultos = {};
  if (typeof partida.observaciones !== "string") partida.observaciones = "";

  const textos = textosRevision(idioma);
  const t = textos.informe;
  const tb = textos.bienvenida;
  if (!ejemplo) P.evento(partida, "informe_abierto");

  const c = limpiar("informe");
  const resumen = resumenPuntaje(partida.respuestas || []);
  const sumas = resumen.porGrupo;
  const esCompleta = partida.estado === "terminada";
  const enEspecialistas = Boolean(ejemplo || app?.profesional);

  const textosHistoria = idioma !== "es" && app?.textosIdioma
    ? { ...(app.textosEs || {}), ...app.textosIdioma }
    : (app?.textosEs || {});
  const descCorto = (contenido) => t.contenidos[contenido] || contenido;
  const descOriginal = (contenido) => t.contenidosLargos?.[contenido] || descCorto(contenido);
  const descInformante = (contenido) => t.contenidosInformante?.[contenido] || descOriginal(contenido);
  const textoItems = (r) => (r.items || []).map((i) => `${i.instrumento} ${i.item}`).join(" / ");
  const preguntaDelCuento = (r) => textosHistoria[`R${String(r.numero).padStart(2, "0")}_pregunta`] || "";

  let rolEditando = opciones.rolEditando || null;
  let borradorPts = [];
  let borradorArchivoNombre = "";
  let borradorArchivoDataUrl = "";
  let borradorSesionKey = "";
  let jsonAbierto = Boolean(opciones.jsonAbierto);

  const persistirCambioLocal = () => {
    if (!ejemplo) A.actualizar(partida);
  };

  const reRender = (extra = {}) => mostrarInforme(app, partida, alVolver, {
    ...opciones,
    idioma: app?.idiomaActual ? app.idiomaActual() : idioma,
    yaCargoIdioma: true,
    ...extra,
  });

  const topbar = crearBarraSuperior(app, {
    tabActiva: enEspecialistas ? "especialistas" : "ninos",
    alCambiarIdioma: () => mostrarInforme(app, partida, alVolver, {
      ...opciones,
      idioma: app.idiomaActual(),
      yaCargoIdioma: false,
    }),
  });

  const abrirReferencia = () => mostrarReferenciaItems(
    app,
    () => reRender(),
    { idioma },
  );

  // Barra superior secundaria del informe ("← Volver", "+ Nueva partida con X", "Referencia", "Imprimir").
  const textoVolver = enEspecialistas ? t.volverEspecialistas : t.volverLista;
  const nombreReal = (partida.quienPrueba || "").trim();
  const puedeRepetirNino = !ejemplo && !A.esPartidaPrueba(partida) && Boolean(nombreReal);

  const subTopbar = el("div", { class: "ad-sub-topbar no-imprimir" },
    el("button", { type: "button", class: "ad-btn-back", onclick: alVolver },
      ICONOS.volver(),
      el("span", {}, textoVolver)),
    el("div", { class: "ad-sub-actions" },
      puedeRepetirNino
        ? el("button", {
            type: "button",
            class: "ad-btn-sec",
            onclick: () => {
              const todasNino = A.listar()
                .filter((x) => claveNino(x) === claveNino(partida))
                .sort((a, b) => (a.inicio < b.inicio ? 1 : -1));
              const masReciente = todasNino[0] || partida;
              app.prefillNino = {
                nombre: (masReciente.quienPrueba || nombreReal).trim(),
                edad: masReciente.edad ?? null,
                edadMeses: masReciente.edadMeses ?? null,
                curso: masReciente.curso || "",
                genero: masReciente.genero || "m",
                partidaOrigen: partida,
              };
              app.profesional = false;
              app.irBienvenida();
            },
          }, ICONOS.mas(), el("span", {}, t.nuevaConNino.replace("{nombre}", nombreReal.split(" ")[0])))
        : null,
      config.modoProfesional
        ? el("button", { type: "button", class: "ad-btn-row-inf", onclick: abrirReferencia },
            ICONOS.documento(), el("span", {}, t.btnReferenciaItems))
        : null,
      el("button", {
        type: "button",
        class: "ad-btn-row-inf",
        onclick: () => imprimirInformeUnaPagina(partida, textos, idioma),
      }, ICONOS.impresora(), el("span", {}, t.imprimirBtn))));

  // Cabecera del niño + metadatos
  const nomMostrar = ejemplo ? t.datosEjemplo : nombreVisiblePartida(partida, textos);
  const chipsMeta = [
    formatearEdad(partida, textos),
    (partida.curso || "").trim(),
    formatearFechaCorta(partida.inicio, idioma),
    t.estadosPartida[partida.estado] || partida.estado,
    ejemplo ? t.datosEjemplo : null,
    partida.revision && !ejemplo ? t.modoRevision : null,
    `${t.codigoPrefijo} ${partida.codigo}`,
  ].filter(Boolean).map((txt) => el("span", { class: "ad-meta-chip" }, txt));

  const cabeceraNino = el("div", { class: "ad-inf-head-card" },
    el("div", {},
      el("h2", {}, nomMostrar),
      el("div", { class: "ad-meta-chips" }, ...chipsMeta)),
    !ejemplo && partida.estado === "en_pausa"
      ? el("button", {
          type: "button",
          class: "ad-btn-continuar",
          onclick: () => app.continuarPartida ? app.continuarPartida(partida.codigo) : app.continuarUltima(),
        }, ICONOS.playSm(), el("span", {}, tb.btnContinuarFila))
      : null);

  // Historial de sesiones si el mismo niño tiene más de una aplicación guardada
  let barraSesiones = null;
  if (!ejemplo && !A.esPartidaPrueba(partida)) {
    const hermanas = A.listar()
      .filter((x) => claveNino(x) === claveNino(partida))
      .sort((a, b) => (a.inicio < b.inicio ? 1 : -1));
    if (hermanas.length > 1) {
      barraSesiones = el("div", { class: "ad-sesiones-bar", role: "group" },
        el("span", { class: "ad-sesiones-lbl" }, t.aplicacionesDe.replace("{nombre}", nomMostrar)),
        ...hermanas.map((s, idx) => {
          const rS = resumenPuntaje(s.respuestas || []);
          const compS = s.estado === "terminada";
          const etq = [
            formatearFechaCorta(s.inicio, idioma),
            s.curso ? `(${s.curso})` : "",
            "·",
            compS ? `${rS.suma} / ${rS.maximo}` : (t.estadosPartida[s.estado] || s.estado),
            idx === 0 ? `· ${t.etiquetaUltima}` : "",
          ].filter(Boolean).join(" ");
          return el("button", {
            type: "button",
            class: "ad-ses-pill" + (s.codigo === partida.codigo ? " activo" : ""),
            onclick: () => mostrarInforme(app, s, alVolver, opciones),
          }, etq);
        }));
    }
  }

  // Tarjeta de resumen visual (caja morada + 3 barras moradas del niño)
  const txtConDif = esCompleta
    ? t.totalConDificultad.replace("{n}", String(resumen.conDificultad)).replace("{resp}", String(resumen.respondidas))
    : tb.respCorto.replace("{r}", String(resumen.respondidas));

  const resumenVisual = el("div", { class: "ad-resumen-visual" },
    el("div", { class: "ad-total-box" },
      el("div", { class: "t-lbl" }, esCompleta ? t.totalDificultadesTitulo : t.puntajeParcialTitulo),
      el("div", { class: "t-num" }, esCompleta ? `${resumen.suma} / ${resumen.maximo}` : String(resumen.suma)),
      el("div", { class: "t-sub" }, txtConDif)),
    el("div", {},
      ...ORDEN_GRUPOS.map((g) => {
        const info = GRUPOS[g];
        const s = sumas[g] || { suma: 0 };
        const pct = Math.min(100, Math.max(0, (s.suma / info.maximo) * 100));
        return el("div", { class: "ad-bar-row" },
          el("span", { class: "ad-bar-lbl" }, t.grupos[g] || info.nombre),
          el("div", { class: "ad-bar-track" },
            el("div", { class: "ad-bar-fill", style: `width:${pct}%` })),
          el("span", { class: "ad-bar-val" }, `${s.suma} / ${info.maximo}`));
      })));

  // Contenedor interactivo de las 13 preguntas y comparación multi-informante
  const compContenedor = el("div", { class: "ad-comp-box" });
  const inputArchivo = el("input", { type: "file", accept: ".pdf,image/*", hidden: true });

  function abrirEditorRol(claveRol) {
    rolEditando = claveRol;
    const actual = partida.adultos?.[claveRol];
    borradorPts = Array.isArray(actual?.pts) && actual.pts.length === 13
      ? [...actual.pts]
      : Array(13).fill(null);
    borradorArchivoNombre = actual?.archivoNombre || "";
    borradorArchivoDataUrl = actual?.archivoDataUrl || "";
    borradorSesionKey = actual?.sesionKey || `${partida.codigo}:${claveRol}`;
    pintarBloqueComparacion();
  }

  inputArchivo.addEventListener("change", (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f || !rolEditando) return;
    borradorArchivoNombre = f.name;
    borradorSesionKey = `${partida.codigo}:${rolEditando}`;
    urlsAdjuntosSesion.set(borradorSesionKey, URL.createObjectURL(f));
    if (f.size <= 1200000 && typeof FileReader !== "undefined") {
      const reader = new FileReader();
      reader.onload = () => {
        borradorArchivoDataUrl = typeof reader.result === "string" ? reader.result : "";
        pintarBloqueComparacion();
      };
      reader.readAsDataURL(f);
    } else {
      borradorArchivoDataUrl = "";
      pintarBloqueComparacion();
    }
  });

  function pintarBloqueComparacion() {
    const fam = partida.adultos?.Familia;
    const prof = partida.adultos?.Profesor;
    const hayAdultos = Boolean(fam || prof);
    const etiquetaRol = (clave) => (clave === "Familia" ? t.rolFamilia : t.rolProfesor);

    const cabeceraComp = el("div", { class: "ad-comp-head" },
      el("div", {},
        el("h3", {}, t.compTitulo),
        el("div", { class: "ad-comp-sub" }, t.compSub)),
      el("div", { class: "ad-inf-pills" },
        el("button", {
          type: "button",
          class: "ad-btn-inf-tag" + (fam ? " tiene fam" : ""),
          onclick: () => abrirEditorRol("Familia"),
        }, ICONOS.personaSm(), el("span", {}, fam ? t.editarRol.replace("{rol}", t.rolFamilia) : `+ ${t.rolFamilia}`)),
        el("button", {
          type: "button",
          class: "ad-btn-inf-tag" + (prof ? " tiene prof" : ""),
          onclick: () => abrirEditorRol("Profesor"),
        }, ICONOS.personaSm(), el("span", {}, prof ? t.editarRol.replace("{rol}", t.rolProfesor) : `+ ${t.rolProfesor}`))));

    let editorNodo = null;
    if (rolEditando) {
      const nomRol = etiquetaRol(rolEditando);
      const urlPreview = urlsAdjuntosSesion.get(borradorSesionKey) || borradorArchivoDataUrl || "";
      const chipArchivo = borradorArchivoNombre
        ? el("span", { class: "ad-file-chip" },
            urlPreview
              ? el("a", { href: urlPreview, target: "_blank", rel: "noopener noreferrer" }, borradorArchivoNombre)
              : el("span", {}, borradorArchivoNombre),
            el("button", {
              type: "button",
              class: "ad-chip-x",
              onclick: () => {
                borradorArchivoNombre = "";
                borradorArchivoDataUrl = "";
                pintarBloqueComparacion();
              },
            }, "✕"))
        : el("span", { class: "ad-n-sub" }, t.sinArchivo);

      const paresResp = (partida.respuestas || []).map((r, idx) => ({ r, idx }));
      const itemsSdq = paresResp.filter(({ r }) => r.grupo !== "psc_extra");
      const itemsPsc = paresResp.filter(({ r }) => r.grupo === "psc_extra");

      const crearSeccionEditor = (tituloSec, notaSec, catsNormales, listaPares) => {
        if (!listaPares.length) return null;
        return el("div", { class: "ad-ed-seccion" },
          el("div", { class: "ad-ed-sec-head" },
            el("div", { class: "ad-ed-sec-titulo" },
              el("strong", {}, tituloSec),
              notaSec ? el("small", {}, notaSec) : null),
            el("div", { class: "ad-ed-cats", "aria-hidden": "true" },
              ...[0, 1, 2].map((pt) => el("div", { class: "ad-ed-cat-col" },
                el("b", {}, String(pt)),
                el("span", {}, catsNormales[pt]))))),
          ...listaPares.map(({ r, idx }) => {
            const valActual = borradorPts[idx];
            const inverso = esItemInverso(r);
            const catsFila = inverso ? [catsNormales[2], catsNormales[1], catsNormales[0]] : catsNormales;
            return el("div", { class: "ad-ed-row" + (inverso ? " es-inverso" : "") },
              el("div", { class: "ad-ed-item-lbl" },
                el("div", { class: "ad-ed-item-meta" },
                  el("b", {}, `${r.numero}. ${descCorto(r.contenido)}`),
                  el("small", { class: "ad-ed-code" }, textoItems(r)),
                  inverso ? el("span", { class: "ad-ed-inv-note" }, t.notaItemInverso) : null),
                el("div", { class: "ad-ed-item-orig" }, `"${descInformante(r.contenido)}"`)),
              el("div", { class: "ad-pts-group" + (inverso ? " inverso" : "") },
                ...[0, 1, 2].map((pt) => el("button", {
                  type: "button",
                  class: "ad-pt-btn" + (inverso ? " con-cat" : "") + (valActual === pt ? ` sel-${pt}` : ""),
                  title: `${pt} · ${catsFila[pt]}`,
                  "aria-label": `${r.numero}. ${descCorto(r.contenido)}: ${pt} (${catsFila[pt]})`,
                  onclick: () => {
                    const sc = listaItemsEd.scrollTop;
                    borradorPts[idx] = borradorPts[idx] === pt ? null : pt;
                    pintarBloqueComparacion();
                    const nuevaLista = compContenedor.querySelector(".ad-ed-items");
                    if (nuevaLista) nuevaLista.scrollTop = sc;
                  },
                },
                  el("strong", {}, String(pt)),
                  inverso ? el("small", {}, catsFila[pt]) : null))));
          }));
      };

      const listaItemsEd = el("div", { class: "ad-ed-items" },
        crearSeccionEditor(t.edSeccionSdq, null, [t.catSdq0, t.catSdq1, t.catSdq2], itemsSdq),
        crearSeccionEditor(
          t.edSeccionPsc,
          rolEditando === "Profesor" ? t.edNotaPscProfesor : null,
          [t.catPsc0, t.catPsc1, t.catPsc2],
          itemsPsc,
        ));

      const bloqueFuentesEd = el("details", { class: "ad-ed-fuentes" },
        el("summary", { class: "ad-ed-fuentes-sum" }, t.edFuentesTitulo.replace(/:$/, "")),
        el("div", { class: "ad-ed-fuentes-body" },
          el("p", {}, t.edFuenteSdq),
          el("p", {}, t.edFuentePsc)));

      const sEmo = sumaGrupoAdulto(partida.respuestas, borradorPts, "sdq_emocional") ?? 0;
      const sPar = sumaGrupoAdulto(partida.respuestas, borradorPts, "sdq_pares") ?? 0;
      const sPsc = sumaGrupoAdulto(partida.respuestas, borradorPts, "psc_extra") ?? 0;

      editorNodo = el("div", { class: "ad-editor-adulto" },
        el("div", { class: "ad-ed-top" },
          el("strong", {}, t.editorTitulo.replace("{rol}", nomRol)),
          el("button", {
            type: "button",
            class: "ad-btn-row-inf",
            onclick: () => { rolEditando = null; pintarBloqueComparacion(); },
          }, textos.despedida.cancelar)),
        el("div", { class: "ad-ed-leyenda" }, t.editorLeyenda),
        el("div", { class: "ad-pdf-bar" },
          el("button", {
            type: "button",
            class: "ad-btn-file",
            onclick: () => inputArchivo.click(),
          }, ICONOS.clip(), el("span", {}, t.adjuntarArchivo)),
          chipArchivo),
        listaItemsEd,
        bloqueFuentesEd,
        el("div", { class: "ad-ed-foot" },
          el("span", { class: "ad-ed-sumas" },
            `${t.grupos.sdq_emocional}: ${sEmo}/10 · ${t.grupos.sdq_pares}: ${sPar}/10 · ${t.grupos.psc_extra}: ${sPsc}/6`),
          el("div", { class: "ad-ed-btns" },
            partida.adultos?.[rolEditando]
              ? el("button", {
                  type: "button",
                  class: "ad-btn-danger",
                  onclick: () => {
                    delete partida.adultos[rolEditando];
                    persistirCambioLocal();
                    rolEditando = null;
                    pintarBloqueComparacion();
                  },
                }, ICONOS.papelera(), el("span", {}, t.quitarRol))
              : null,
            el("button", {
              type: "button",
              class: "ad-btn-guardar-ed",
              onclick: () => {
                if (borradorPts.every((v) => v == null) && !borradorArchivoNombre) {
                  aviso(t.faltaMarcarAdulto, { cerrarLabel: textos.app.cerrarAviso });
                  return;
                }
                partida.adultos[rolEditando] = {
                  pts: [...borradorPts],
                  archivoNombre: borradorArchivoNombre || "",
                  archivoDataUrl: borradorArchivoDataUrl || "",
                  sesionKey: borradorSesionKey,
                };
                if (!ejemplo && !A.actualizar(partida)) {
                  // Si el PDF codificado superó la cuota del navegador, guarda el nombre y el enlace de sesión.
                  partida.adultos[rolEditando].archivoDataUrl = "";
                  A.actualizar(partida);
                }
                rolEditando = null;
                pintarBloqueComparacion();
              },
            }, t.guardarRol.replace("{rol}", nomRol)))));
    }

    // Tarjetas comparativas por subescala cuando hay Familia o Profesor/a
    let barrasCompNodo = null;
    if (hayAdultos) {
      barrasCompNodo = el("div", { class: "ad-comp-grupos" },
        ...ORDEN_GRUPOS.map((g) => {
          const info = GRUPOS[g];
          const vNino = sumas[g]?.suma ?? 0;
          const vFam = fam ? sumaGrupoAdulto(partida.respuestas, fam.pts, g) : null;
          const vProf = prof ? sumaGrupoAdulto(partida.respuestas, prof.pts, g) : null;

          const lineaBarra = (quienLbl, clase, val) => el("div", { class: "ad-cg-line" },
            el("span", { class: "ad-cg-who" }, quienLbl),
            el("div", { class: "ad-cg-track" },
              el("div", { class: `ad-cg-fill ${clase}`, style: `width:${val != null ? (val / info.maximo) * 100 : 0}%` })),
            el("span", { class: "ad-cg-num" }, val != null ? `${val}/${info.maximo}` : "—"));

          return el("div", { class: "ad-cg-card" },
            el("div", { class: "ad-cg-title" }, t.grupos[g] || info.nombre),
            lineaBarra(t.rolNino, "nino", vNino),
            fam ? lineaBarra(t.rolFamilia, "fam", vFam) : null,
            prof ? lineaBarra(t.rolProfesor, "prof", vProf) : null);
        }));
    }

    // Tabla de las 13 preguntas con botón "i" desplegable
    const totalCols = 4 + (fam ? 1 : 0) + (prof ? 1 : 0);
    const filasItems = [];
    (partida.respuestas || []).forEach((r, idx) => {
      const vn = r.puntaje;
      const vf = fam ? fam.pts?.[idx] : null;
      const vp = prof ? prof.pts?.[idx] : null;
      const discrepancia = vn === 2 && ((fam && vf === 0) || (prof && vp === 0));

      const pregTxt = preguntaDelCuento(r);
      const posTxt = formatoPosicion(r, t);
      const segTxt = r.tiempoHastaConfirmarMs != null
        ? t.segundosResp.replace("{s}", String(Math.round(r.tiempoHastaConfirmarMs / 1000)))
        : "";
      const repTxt = (r.presentaciones || 0) > 1
        ? t.audioVeces.replace("{n}", String(r.presentaciones))
        : "";
      const lineaEvidencia = [posTxt, segTxt, repTxt].filter(Boolean).join(" · ");

      const filaDet = el("tr", { class: "ad-det-row", hidden: true },
        el("td", {}),
        el("td", { colspan: String(totalCols - 1) },
          pregTxt ? el("div", { class: "ad-det-preg" }, `"${pregTxt}"`) : null,
          el("div", { class: "ad-det-orig" }, `${t.colItem} ${textoItems(r)}: "${descOriginal(r.contenido)}"`),
          el("div", { class: "ad-det-meta" },
            parecidoBadge(r, t),
            lineaEvidencia ? el("span", { class: "ad-n-sub" }, lineaEvidencia) : null)));

      const btnInfo = el("button", {
        type: "button",
        class: "ad-btn-info-i",
        title: t.btnInfoItem,
        "aria-label": `${t.btnInfoItem} (${r.numero})`,
        "aria-expanded": "false",
        onclick: (e) => {
          const abrir = filaDet.hidden;
          filaDet.hidden = !abrir;
          e.currentTarget.setAttribute("aria-expanded", String(abrir));
        },
      }, "i");

      filasItems.push(
        el("tr", { class: discrepancia ? "disc" : "" },
          el("td", {}, el("strong", {}, String(r.numero))),
          el("td", {},
            el("span", { class: "ad-item-cell-flex" },
              el("span", {}, descCorto(r.contenido)),
              btnInfo)),
          el("td", {}, el("span", { class: "ad-n-sub" }, textoItems(r))),
          el("td", { style: "text-align:center" }, pastillaPuntaje(vn, r.estado, t)),
          fam ? el("td", { style: "text-align:center" }, pastillaPuntaje(vf)) : null,
          prof ? el("td", { style: "text-align:center" }, pastillaPuntaje(vp)) : null),
        filaDet,
      );
    });

    const tablaItems = el("div", { class: "ad-items-wrap" },
      el("table", { class: "ad-items-table" },
        el("thead", {},
          el("tr", {},
            el("th", {}, t.colNum),
            el("th", {}, t.colContenido),
            el("th", {}, t.colItem),
            el("th", { style: "text-align:center" }, t.rolNino),
            fam ? el("th", { style: "text-align:center" }, t.rolFamilia) : null,
            prof ? el("th", { style: "text-align:center" }, t.rolProfesor) : null)),
        el("tbody", {}, ...filasItems)));

    // Enlaces a los archivos de respaldo adjuntados
    const chipsArchivos = [];
    for (const [clave, datosAdulto] of [["Familia", fam], ["Profesor", prof]]) {
      if (datosAdulto?.archivoNombre) {
        const url = urlsAdjuntosSesion.get(datosAdulto.sesionKey || `${partida.codigo}:${clave}`) || datosAdulto.archivoDataUrl || "";
        const etq = `${etiquetaRol(clave)}: `;
        chipsArchivos.push(el("span", { class: "ad-file-chip" },
          ICONOS.clip(),
          el("span", {}, etq),
          url
            ? el("a", { href: url, target: "_blank", rel: "noopener noreferrer" }, datosAdulto.archivoNombre)
            : el("span", {}, datosAdulto.archivoNombre)));
      }
    }

    compContenedor.replaceChildren(...[
      cabeceraComp,
      editorNodo,
      barrasCompNodo,
      tablaItems,
      chipsArchivos.length ? el("div", { class: "ad-pdf-links" }, ...chipsArchivos) : null,
      inputArchivo,
    ].filter(Boolean));
  }

  pintarBloqueComparacion();

  // Tarjeta de Observaciones
  const areaObs = el("textarea", {
    class: "ad-obs",
    rows: "2",
    placeholder: t.obsPlaceholder,
    "aria-label": t.obsTitulo,
  });
  areaObs.value = partida.observaciones || "";
  areaObs.addEventListener("input", () => {
    partida.observaciones = areaObs.value;
    persistirCambioLocal();
  });

  const tarjetaObs = el("div", { class: "ad-obs-card" },
    el("h3", {}, t.obsTitulo),
    areaObs);

  // Salida JSON y acciones inferiores
  const salidaJson = el("pre", { class: "ad-json-box", hidden: !jsonAbierto });
  if (jsonAbierto) salidaJson.textContent = textoJSON(partida);

  const btnVerJson = el("button", {
    type: "button",
    class: "ad-btn-row-inf",
    "aria-expanded": String(jsonAbierto),
    onclick: () => {
      jsonAbierto = !jsonAbierto;
      salidaJson.hidden = !jsonAbierto;
      if (jsonAbierto) salidaJson.textContent = textoJSON(partida);
      btnVerJson.setAttribute("aria-expanded", String(jsonAbierto));
      btnVerJson.querySelector("span").textContent = jsonAbierto ? t.ocultarJsonCorto : t.verJsonCorto;
    },
  }, ICONOS.codigo(), el("span", {}, jsonAbierto ? t.ocultarJsonCorto : t.verJsonCorto));

  const barraAcciones = el("div", { class: "ad-acc-bar no-imprimir" },
    !ejemplo
      ? el("button", {
          type: "button",
          class: "ad-btn-danger",
          onclick: () => abrirModalConfirmacion({
            titulo: tb.confirmarEliminarTitulo,
            descripcion: tb.confirmarEliminarDesc.replace("{nombre}", nomMostrar),
            textoCancelar: textos.despedida.cancelar,
            textoConfirmar: tb.siEliminar,
            alConfirmar: () => {
              const k = claveNino(partida);
              A.eliminar(partida.codigo);
              const restante = !A.esPartidaPrueba(partida)
                ? A.listar().find((x) => claveNino(x) === k)
                : null;
              if (restante) mostrarInforme(app, restante, alVolver, opciones);
              else alVolver?.();
            },
          }),
        }, ICONOS.papelera(), el("span", {}, t.eliminarPartidaBtn))
      : el("span"),
    el("div", { class: "ad-acc-right" },
      !ejemplo && partida.estado === "en_pausa"
        ? el("button", {
            type: "button",
            class: "ad-btn-row-seguir",
            onclick: () => app.continuarPartida ? app.continuarPartida(partida.codigo) : app.continuarUltima(),
          }, ICONOS.playSm(), el("span", {}, tb.btnContinuarFila))
        : null,
      btnVerJson,
      el("button", {
        type: "button",
        class: "ad-btn-csv",
        onclick: () => {
          if (!ejemplo) {
            P.evento(partida, "descarga");
            persistirCambioLocal();
          }
          descargar(partida);
        },
      }, ICONOS.bajar(), el("span", {}, t.descargarJsonCorto)),
      puedeCompartir(partida)
        ? el("button", {
            type: "button",
            class: "ad-btn-sec",
            onclick: () => compartir(partida).catch(() => {}),
          }, t.compartirArchivo)
        : null,
      el("button", {
        type: "button",
        class: "ad-btn-row-inf",
        onclick: () => imprimirInformeUnaPagina(partida, textos, idioma),
      }, ICONOS.impresora(), el("span", {}, t.imprimirBtn))));

  const shell = el("div", { class: "ad-shell" },
    topbar,
    el("div", { class: "ad-vista" },
      subTopbar,
      cabeceraNino,
      barraSesiones,
      resumenVisual,
      compContenedor,
      tarjetaObs,
      !pieExtra ? el("p", { class: "ad-n-sub", style: "margin:0 0 6px" }, t.notaExploratoriaCorta) : null,
      el("p", { class: "ad-n-sub", style: "margin:0 0 8px" }, t.notaJson),
      barraAcciones,
      salidaJson,
      pieExtra ? el("div", { class: "ad-pie-extra" }, pieExtra) : null));

  shell.append(crearPieAyuda(app));
  c.append(shell);
  c.scrollTop = 0;
  mostrar("informe");
}
