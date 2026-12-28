// Panel del adulto: pestaña Inicio y pestaña Niños y resultados.
import { el, mostrar, limpiar, aviso } from "./ui.js?v=132";
import * as A from "../datos/almacen.js?v=132";
import { resumenPuntaje } from "../datos/puntaje.js?v=132";
import { parsearJSONImportado } from "../datos/exportar.js?v=132";
import { preguntasDe } from "../motor/recorrido.js?v=132";
import { rutasVideosCuento, estadoPrecargaVideos, precargarTodosLosVideos } from "../motor/medios.js?v=132";
import { VIDEOS_LISTOS } from "../../contenido/medios_listos.js?v=132";
import { config } from "../../config.js?v=132";
import { mostrarInforme } from "./informe.js?v=132";
import { textosRevision } from "../../contenido/textos_revision.js?v=132";
import {
  ICONOS,
  crearBarraSuperior, crearPieAyuda,
  agruparPartidas,
  avanceCapitulos,
  crearBolitasCapitulos,
  formatearFechaCorta,
  formatearEdad,
  nombreVisiblePartida,
  abrirModalConfirmacion,
} from "./barra_adulto.js?v=132";

function obtenerCursosGuardados() {
  return [...new Set(
    A.listar()
      .map((p) => (p.curso || "").trim())
      .filter(Boolean),
  )];
}

// Crea un menú desplegable propio (sin el triángulo negro nativo de <datalist>) con los cursos ya usados en este equipo.
function adjuntarSugerenciasCurso(contenedor, inputCurso, cursosPrevios, tituloLabel, alElegir) {
  if (!cursosPrevios.length) return;
  const menu = el("div", { class: "ad-curso-menu", role: "listbox", hidden: true });

  const cerrar = () => { menu.hidden = true; };

  const pintar = (filtrar = true) => {
    const q = inputCurso.value.trim().toLowerCase();
    const coincideExacto = cursosPrevios.some((c) => c.toLowerCase() === q);
    const lista = (!filtrar || !q || coincideExacto)
      ? cursosPrevios
      : cursosPrevios.filter((c) => c.toLowerCase().includes(q));
    if (!lista.length) {
      cerrar();
      return;
    }
    menu.replaceChildren(
      el("div", { class: "ad-curso-menu-head" }, tituloLabel),
      ...lista.map((cur) => el("button", {
        type: "button",
        class: "ad-curso-op" + (cur.toLowerCase() === q ? " activo" : ""),
        role: "option",
        onmousedown: (ev) => {
          ev.preventDefault();
          inputCurso.value = cur;
          alElegir?.(cur);
          cerrar();
        },
      }, ICONOS.cursoSm(), el("span", {}, cur))),
    );
    menu.hidden = false;
  };

  inputCurso.addEventListener("focus", () => pintar(false));
  inputCurso.addEventListener("click", () => pintar(false));
  inputCurso.addEventListener("input", () => pintar(true));
  inputCurso.addEventListener("blur", () => setTimeout(cerrar, 120));
  inputCurso.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape") cerrar();
  });

  contenedor.append(menu);
}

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
  const borrador = app.borradorBienvenida || {};
  const prefill = app.prefillNino || null;

  const quien = el("input", {
    type: "text",
    id: "quien",
    placeholder: t.nombrePlaceholder,
    autocomplete: "off",
    "aria-label": t.nombrePlaceholder,
  });
  quien.value = prefill ? prefill.nombre : (borrador.quien || "");

  const edad = el("select", { id: "edad", "aria-label": t.edadAria },
    el("option", { value: "" }, t.edadCorto),
    ...[4, 5, 6, 7].map((e) => el("option", { value: String(e) }, `${e} ${t.anios}`)));
  edad.value = prefill?.edad != null ? String(prefill.edad) : (borrador.edad || "");

  const meses = el("select", { id: "edad-meses", "aria-label": t.mesesPlaceholder },
    el("option", { value: "" }, t.mesesPlaceholder),
    ...Array.from({ length: 12 }, (_, m) => el("option", { value: String(m) }, `${m} ${t.mesesCorto}`)));
  meses.value = prefill?.edadMeses != null ? String(prefill.edadMeses) : (borrador.edadMeses ?? "");

  const mesesBox = el("div", { class: "ad-sel-box meses", hidden: !edad.value },
    meses,
    ICONOS.chevron("ad-mini-chev"));

  edad.addEventListener("change", () => {
    const tieneEdad = Boolean(edad.value);
    mesesBox.hidden = !tieneEdad;
    if (!tieneEdad) meses.value = "";
  });

  const curso = el("input", {
    type: "text",
    id: "curso",
    placeholder: t.cursoPlaceholder,
    autocomplete: "off",
    "aria-label": t.cursoAria,
  });
  curso.value = prefill ? (prefill.curso || "") : (borrador.curso || "");

  if (prefill?.genero) app.cambiarGenero?.(prefill.genero);

  let selectorGenero = null;
  if (idiomaId !== "en" && idiomaId !== "de" && idiomaId !== "sv") {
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
    selectorGenero = el("div", { class: "bv-genero ad-toggle-genero", role: "group", "aria-label": t.generoAria }, ...btnsGenero);
  }

  let dosPartes = Boolean(borrador.dosPartes);
  const opcionesPartes = [
    { valor: false, texto: t.modoCompleto },
    { valor: true, texto: t.modoDosPartes },
  ];
  const btnsPartes = opcionesPartes.map((op) => el("button", {
    type: "button",
    class: "ad-partes-op" + (dosPartes === op.valor ? " activo" : ""),
    "aria-pressed": String(dosPartes === op.valor),
    onclick: () => {
      dosPartes = op.valor;
      btnsPartes.forEach((b, idx) => {
        const act = opcionesPartes[idx].valor === dosPartes;
        b.classList.toggle("activo", act);
        b.setAttribute("aria-pressed", String(act));
      });
    },
  }, op.texto));
  const selectorPartes = el("div", {
    class: "ad-toggle-partes",
    role: "group",
    "aria-label": t.modoPartesAria,
  }, ...btnsPartes);

  const guardarBorrador = () => {
    app.borradorBienvenida = {
      quien: quien.value,
      edad: edad.value,
      edadMeses: meses.value,
      curso: curso.value,
      dosPartes,
    };
  };

  const topbar = crearBarraSuperior(app, {
    tabActiva: "inicio",
    irInicio: () => mostrarBienvenida(app),
    irNinos: () => { guardarBorrador(); mostrarGuardadas(app); },
    alCambiarIdioma: () => { guardarBorrador(); mostrarBienvenida(app); },
  });

  // Busca la partida en pausa más reciente (priorizando niños registrados).
  const todas = A.listar();
  const pendiente = todas.find((p) => p.estado === "en_pausa" && !A.esPartidaPrueba(p))
    || todas.find((p) => p.estado === "en_pausa");

  let barraPendiente = null;
  if (pendiente) {
    const av = avanceCapitulos(pendiente);
    const capNum = av.actual || Math.min(5, av.completados + 1);
    const nomPend = nombreVisiblePartida(pendiente, textos);
    barraPendiente = el("div", { class: "ad-pendiente-bar" },
      el("div", { class: "ad-pendiente-info" },
        el("div", { class: "ad-pendiente-icono" }, ICONOS.reanudar()),
        el("div", { class: "ad-pendiente-texto" },
          el("strong", {}, t.pendienteTitulo),
          el("span", {}, `${nomPend} · ${t.capituloCorto} ${capNum}`))),
      el("button", {
        type: "button",
        class: "ad-btn-continuar",
        onclick: () => app.continuarPartida ? app.continuarPartida(pendiente.codigo) : app.continuarUltima(),
      }, ICONOS.playSm(), el("span", {}, t.btnContinuarFila)));
  }

  let bannerPrefill = null;
  if (prefill) {
    bannerPrefill = el("div", { class: "ad-prefill-banner" },
      el("span", {}, t.prefillTexto.replace("{nombre}", prefill.nombre)),
      el("div", { class: "ad-prefill-actions" },
        prefill.partidaOrigen
          ? el("button", {
              type: "button",
              class: "ad-btn-link-mini",
              onclick: () => {
                const orig = prefill.partidaOrigen;
                app.prefillNino = null;
                app.borradorBienvenida = {};
                mostrarInforme(app, orig, () => mostrarGuardadas(app), { idioma: idiomaId });
              },
            }, t.prefillVolver)
          : null,
        el("button", {
          type: "button",
          class: "ad-btn-link-mini",
          onclick: () => {
            app.prefillNino = null;
            app.borradorBienvenida = {};
            mostrarBienvenida(app);
          },
        }, t.prefillLimpiar)));
  }

  const cursosGuardados = obtenerCursosGuardados();
  const campoCursoLabel = el("div", { class: "ad-pill-field ad-curso-field" }, ICONOS.curso(), curso);
  adjuntarSugerenciasCurso(campoCursoLabel, curso, cursosGuardados, t.cursosPreviosLabel, () => guardarBorrador());

  // Botón discreto de precarga de videos en Cache API (ideal para celular / iOS Safari).
  const rutasPrecarga = rutasVideosCuento(app.historia, VIDEOS_LISTOS, config.escenasOmitidas);
  const textoPrecarga = el("span", {}, t.precargarVideos);
  const barraPrecargaFill = el("span", { class: "ad-precarga-fill" });
  const barraPrecarga = el("span", { class: "ad-precarga-bar", hidden: true }, barraPrecargaFill);
  const btnPrecarga = el("button", {
    type: "button",
    class: "ad-precarga-btn",
    onclick: async () => {
      if (btnPrecarga.disabled) return;
      btnPrecarga.disabled = true;
      btnPrecarga.classList.remove("listo");
      barraPrecarga.hidden = false;
      barraPrecargaFill.style.width = "0%";
      textoPrecarga.textContent = t.precargandoVideos.replace("{pct}", "0");
      const res = await precargarTodosLosVideos(rutasPrecarga, {
        alProgreso: ({ porcentaje }) => {
          barraPrecargaFill.style.width = `${porcentaje}%`;
          textoPrecarga.textContent = t.precargandoVideos.replace("{pct}", String(porcentaje));
        },
      });
      if (res.fallas === 0 && res.listos >= res.total && res.total > 0) {
        btnPrecarga.classList.add("listo");
        textoPrecarga.textContent = t.videosListos;
        barraPrecarga.hidden = true;
      } else {
        btnPrecarga.disabled = false;
        textoPrecarga.textContent = t.errorPrecarga;
        barraPrecarga.hidden = true;
      }
    },
  }, ICONOS.bajar(), textoPrecarga, barraPrecarga);

  if (rutasPrecarga.length && typeof caches !== "undefined") {
    estadoPrecargaVideos(rutasPrecarga).then((st) => {
      if (!btnPrecarga.isConnected) return;
      if (st.disponible && st.total > 0 && st.listos >= st.total) {
        btnPrecarga.classList.add("listo");
        btnPrecarga.disabled = true;
        textoPrecarga.textContent = t.videosListos;
      }
    });
  } else {
    btnPrecarga.hidden = true;
  }

  const formulario = el("form", {
    class: "ad-card-main",
    novalidate: true,
    onsubmit: (e) => {
      e.preventDefault();
      const nombreLimpio = quien.value.trim();
      const edadVal = edad.value ? Number(edad.value) : null;
      const mesesVal = (edadVal != null && meses.value !== "") ? Number(meses.value) : null;
      const cursoVal = curso.value.trim();
      const esPrueba = !nombreLimpio && !edadVal && !cursoVal;
      app.prefillNino = null;
      app.borradorBienvenida = {};
      app.empezarNueva({
        quienPrueba: nombreLimpio,
        edad: edadVal,
        edadMeses: mesesVal,
        curso: cursoVal,
        esPrueba,
        dosPartes,
        genero: app.generoNino === "f" ? "f" : "m",
        idiomaSubtitulos: idiomaId === "es" ? null : idiomaId,
      });
    },
  },
    el("div", { class: "ad-card-head" },
      el("h2", {}, t.nuevaPartida),
      el("span", {}, t.moduloSub)),
    bannerPrefill,
    el("div", { class: "ad-form-grid" },
      el("label", { class: "ad-pill-field" }, ICONOS.persona(), quien),
      el("div", { class: "ad-pill-field" },
        ICONOS.calendario(),
        el("div", { class: "ad-edad-boxes" },
          el("div", { class: "ad-sel-box" }, edad, ICONOS.chevron("ad-mini-chev")),
          mesesBox)),
      campoCursoLabel,
      selectorGenero),
    selectorPartes,
    el("button", { type: "submit", class: "ad-btn-start" },
      ICONOS.playLg(),
      el("span", {}, t.comenzarBtn)),
    el("div", { class: "ad-precarga-wrap" }, btnPrecarga),
    el("p", { class: "ad-cta-hint" }, t.pistaPrueba),
    el("p", { class: "ad-cta-subhint" }, t.pistaPausa));

  // Enlace auxiliar compatible con pruebas de navegación hacia Partidas guardadas.
  const atajoGuardadas = el("button", {
    type: "button",
    class: "ad-sr-only",
    tabindex: "-1",
    "aria-hidden": "true",
    onclick: () => mostrarGuardadas(app),
  }, t.partidasGuardadas);

  const shell = el("div", { class: "ad-shell ad-shell-inicio" },
    topbar,
    el("div", { class: "ad-vista" },
      el("div", { class: "ad-grid-inicio" },
        el("aside", { class: "ad-hero" },
          el("img", { class: "ad-hero-puki", src: "media/bienvenida/puki-tuki.png", alt: textos.app.logoAlt }),
          el("div", { class: "ad-hero-pill" },
            el("strong", {}, t.heroTitulo),
            el("span", {}, t.heroSub))),
        el("div", { class: "ad-col-der" },
          barraPendiente,
          formulario,
          el("div", { class: "ad-modulos-strip" },
            el("span", { class: "ad-mod-label" }, t.modulosLabel),
            el("span", { class: "ad-mod-chip activo" }, el("span", { class: "dot" }), t.modInternalizante),
            el("span", { class: "ad-mod-chip proximo" }, t.modExternalizante),
            el("span", { class: "ad-mod-chip proximo" }, t.modProsocial)),
          atajoGuardadas))));

  shell.append(crearPieAyuda(app));
  c.append(shell);
  c.scrollTop = 0;
  mostrar("bienvenida");
}

function exportarPlanillaCSV(lista, textos) {
  const reales = lista.filter((p) => !A.esPartidaPrueba(p));
  if (!reales.length) {
    aviso(textos.bienvenida.sinSesionesCsv, { cerrarLabel: textos.app.cerrarAviso });
    return;
  }
  const cab = ["Codigo", "Nombre", "Edad_Anios", "Edad_Meses", "Curso", "Fecha", "Estado", "Total_26", "Emocional_10", "Companeros_10", "PSC17_6"];
  const escapar = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const lineas = [cab.join(",")];
  for (const p of reales) {
    const res = resumenPuntaje(p.respuestas || []);
    lineas.push([
      p.codigo,
      escapar(p.quienPrueba || ""),
      p.edad ?? "",
      p.edadMeses ?? "",
      escapar(p.curso || ""),
      String(p.inicio || "").slice(0, 10),
      p.estado,
      res.suma,
      res.porGrupo.sdq_emocional?.suma ?? 0,
      res.porGrupo.sdq_pares?.suma ?? 0,
      res.porGrupo.psc_extra?.suma ?? 0,
    ].join(","));
  }
  const blob = new Blob(["\uFEFF" + lineas.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "puki_tuki_resultados.csv";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function abrirModalImportar(app, partidaImportada, textos, alTerminar) {
  const t = textos.bienvenida;
  const fondo = el("div", { class: "ad-modal-bg abierto" });
  const cerrar = () => fondo.remove();
  const respValidas = (partidaImportada.respuestas || []).filter((r) => r.estado === "respondida" || r.estado === "centro").length;

  const campoNombre = el("input", {
    type: "text",
    class: "ad-input-modal",
    placeholder: t.nombrePlaceholder,
    autocomplete: "off",
    "aria-label": t.nombrePlaceholder,
  });
  const campoCurso = el("input", {
    type: "text",
    class: "ad-input-modal",
    placeholder: t.cursoPlaceholder,
    autocomplete: "off",
    "aria-label": t.cursoAria,
  });

  const campoCursoWrap = el("div", { class: "ad-curso-field" }, campoCurso);
  adjuntarSugerenciasCurso(campoCursoWrap, campoCurso, obtenerCursosGuardados(), t.cursosPreviosLabel);

  const form = el("form", {
    class: "ad-modal-sm",
    role: "dialog",
    "aria-modal": "true",
    onsubmit: (e) => {
      e.preventDefault();
      partidaImportada.quienPrueba = campoNombre.value.trim() || t.importadoPorDefecto;
      partidaImportada.curso = campoCurso.value.trim();
      A.guardar(partidaImportada);
      cerrar();
      alTerminar?.(partidaImportada);
    },
  },
    el("h3", { class: "ad-modal-titulo" }, t.importarTitulo),
    el("p", { class: "ad-modal-desc" }, `${partidaImportada.codigo} · ${t.respCorto.replace("{r}", String(respValidas))}`),
    el("div", { class: "ad-modal-campos" }, campoNombre, campoCursoWrap),
    el("div", { class: "ad-modal-acciones" },
      el("button", { type: "button", class: "ad-btn-row-inf", onclick: cerrar }, textos.despedida.cancelar),
      el("button", { type: "submit", class: "ad-btn-guardar-ed" }, t.importarBtn)));

  fondo.addEventListener("click", (e) => { if (e.target === fondo) cerrar(); });
  fondo.append(form);
  document.body.append(fondo);
  campoNombre.focus();
}

export function mostrarGuardadas(app) {
  const c = limpiar("guardadas");
  const idiomaId = app.idiomaActual ? app.idiomaActual() : (app.idioma || app.idiomaRevision || "es");
  const textos = textosRevision(idiomaId);
  const t = textos.bienvenida;
  const estadoUI = app.estadoTablaNinos || { filtro: "todos", curso: "", busqueda: "" };
  app.estadoTablaNinos = estadoUI;

  const topbar = crearBarraSuperior(app, {
    tabActiva: "ninos",
    irInicio: () => mostrarBienvenida(app),
    irNinos: () => mostrarGuardadas(app),
    alCambiarIdioma: () => mostrarGuardadas(app),
  });

  const statsEl = el("div", { class: "ad-res-stats" });
  const filtrosWrap = el("span", { class: "ad-filtros-wrap" });
  const selectCurso = el("select", { "aria-label": t.cursoAria });
  const inputBuscar = el("input", {
    type: "search",
    placeholder: t.buscarPlaceholder,
    "aria-label": t.buscarPlaceholder,
  });
  inputBuscar.value = estadoUI.busqueda || "";

  const btnLimpiarPruebas = el("button", { type: "button", class: "ad-btn-danger", hidden: true });
  const selectorJson = el("input", { type: "file", accept: ".json,application/json", hidden: true });

  selectorJson.addEventListener("change", async (e) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    const res = parsearJSONImportado(await f.text(), preguntasDe(app.historia));
    if (res.error) {
      aviso(t.errorJsonInvalido, { cerrarLabel: textos.app.cerrarAviso });
      return;
    }
    if (A.leer(res.partida.codigo)) {
      aviso(t.errorJsonDuplicado, { cerrarLabel: textos.app.cerrarAviso });
      return;
    }
    abrirModalImportar(app, res.partida, textos, (p) => {
      mostrarInforme(app, p, () => mostrarGuardadas(app), { idioma: idiomaId });
    });
  });

  const tbody = el("tbody");
  const cardsMobile = el("div", { class: "ad-cards-mobile" });
  const tableCard = el("div", { class: "ad-table-card" },
    el("table", { class: "ad-table" },
      el("thead", {},
        el("tr", {},
          el("th", {}, t.colNino),
          el("th", {}, t.colUltimaFecha),
          el("th", {}, t.colAvance),
          el("th", {}, t.colEstado),
          el("th", {}, t.colPuntajeTabla),
          el("th", { style: "text-align:right" }, t.colAcciones))),
      tbody));

  const esCompleta = (p) => p.estado === "terminada";
  const pasaFiltro = (p) => {
    if (estadoUI.filtro === "pausa") return !esCompleta(p);
    if (estadoUI.filtro === "completas") return esCompleta(p);
    return true;
  };

  const abrirInformePartida = (p) => mostrarInforme(app, p, () => mostrarGuardadas(app), { idioma: idiomaId });
  const pedirBorrar = (p) => {
    const nom = nombreVisiblePartida(p, textos);
    abrirModalConfirmacion({
      titulo: t.confirmarEliminarTitulo,
      descripcion: t.confirmarEliminarDesc.replace("{nombre}", nom),
      textoCancelar: textos.despedida.cancelar,
      textoConfirmar: t.siEliminar,
      alConfirmar: () => {
        A.eliminar(p.codigo);
        pintarLista();
      },
    });
  };

  function pintarLista() {
    const todas = A.listar();
    const grupos = agruparPartidas(todas);
    const cabeceras = grupos.map((g) => ({ ultima: g[0], totalSesiones: g.length }));
    const reales = cabeceras.filter((x) => !A.esPartidaPrueba(x.ultima));
    const pruebas = todas.filter(A.esPartidaPrueba);

    const numBadge = topbar.querySelector(".ad-pill-num");
    if (numBadge) numBadge.textContent = String(reales.length);

    const nComp = reales.filter((x) => esCompleta(x.ultima)).length;
    const nPaus = reales.length - nComp;
    statsEl.replaceChildren(
      el("span", {}, t.statNinos.replace("{n}", String(reales.length))),
      el("span", {}, "·"),
      el("span", {}, t.statCompletas.replace("{n}", String(nComp))),
      el("span", {}, "·"),
      el("span", {}, t.statEnPausa.replace("{n}", String(nPaus))),
      ...(pruebas.length ? [el("span", {}, "·"), el("span", {}, t.statPruebas.replace("{n}", String(pruebas.length)))] : []),
    );

    btnLimpiarPruebas.hidden = pruebas.length === 0;
    btnLimpiarPruebas.replaceChildren(
      ICONOS.papelera(),
      el("span", {}, t.limpiarPruebas.replace("{n}", String(pruebas.length))),
    );
    btnLimpiarPruebas.onclick = () => abrirModalConfirmacion({
      titulo: t.confirmarLimpiarTitulo,
      descripcion: t.confirmarLimpiarDesc,
      textoCancelar: textos.despedida.cancelar,
      textoConfirmar: t.siEliminar,
      alConfirmar: () => {
        A.eliminarPruebas();
        pintarLista();
      },
    });

    const defsFiltro = [
      { id: "todos", txt: t.filtroTodos, n: cabeceras.length },
      { id: "pausa", txt: t.filtroEnPausa, n: cabeceras.filter((x) => !esCompleta(x.ultima)).length },
      { id: "completas", txt: t.filtroCompletas, n: cabeceras.filter((x) => esCompleta(x.ultima)).length },
    ];
    filtrosWrap.replaceChildren(...defsFiltro.map((f) => el("button", {
      type: "button",
      class: "ad-f-pill" + (estadoUI.filtro === f.id ? " activo" : ""),
      "aria-pressed": String(estadoUI.filtro === f.id),
      onclick: () => { estadoUI.filtro = f.id; pintarLista(); },
    }, `${f.txt} (${f.n})`)));

    const cursosUnicos = [...new Set(cabeceras.map((x) => (x.ultima.curso || "").trim()).filter(Boolean))];
    const cursoPrevio = estadoUI.curso && cursosUnicos.includes(estadoUI.curso) ? estadoUI.curso : "";
    estadoUI.curso = cursoPrevio;
    selectCurso.replaceChildren(
      el("option", { value: "" }, t.todosLosCursos),
      ...cursosUnicos.map((cur) => el("option", { value: cur }, cur)),
    );
    selectCurso.value = cursoPrevio;

    const q = (estadoUI.busqueda || "").trim().toLowerCase();
    const visibles = cabeceras.filter(({ ultima: p }) => {
      if (!pasaFiltro(p)) return false;
      if (estadoUI.curso && (p.curso || "").trim() !== estadoUI.curso) return false;
      if (!q) return true;
      const nom = nombreVisiblePartida(p, textos).toLowerCase();
      return nom.includes(q) || String(p.codigo || "").toLowerCase().includes(q);
    });

    if (!visibles.length) {
      const msg = todas.length ? t.sinCoincidencias : t.sinPartidas;
      tbody.replaceChildren(el("tr", {}, el("td", { colspan: "6", class: "ad-tabla-vacia" }, msg)));
      cardsMobile.replaceChildren(el("div", { class: "ad-m-card ad-tabla-vacia" }, msg));
      return;
    }

    tbody.replaceChildren(...visibles.map(({ ultima: p, totalSesiones }) => {
      const nom = nombreVisiblePartida(p, textos);
      const res = resumenPuntaje(p.respuestas || []);
      const completa = esCompleta(p);
      const puedeCont = p.estado === "en_pausa";
      const meta = [formatearEdad(p, textos), (p.curso || "").trim()].filter(Boolean).join(" · ") || t.sinDatosAdicionales;
      const badgeTexto = textos.informe.estadosPartida[p.estado] || estadoTexto(p, idiomaId);

      const celdaPuntaje = completa
        ? el("div", { class: "ad-mini-bar-wrap" },
            el("strong", {}, `${res.suma} / ${res.maximo}`),
            el("div", { class: "ad-mini-pill-bar" },
              el("div", { class: "ad-mini-pill-fill", style: `width:${(res.suma / res.maximo) * 100}%` })))
        : el("span", { class: "ad-n-sub" }, t.respCorto.replace("{r}", String(res.respondidas)));

      return el("tr", {},
        el("td", {},
          el("button", { type: "button", class: "ad-n-nom-btn", onclick: () => abrirInformePartida(p) }, nom),
          A.esPartidaPrueba(p) ? el("span", { class: "ad-tag-mini" }, t.etiquetaPrueba) : null,
          totalSesiones > 1 ? el("span", { class: "ad-tag-mini ses" }, t.sesionesTag.replace("{n}", String(totalSesiones))) : null,
          el("br"),
          el("span", { class: "ad-n-sub" }, meta)),
        el("td", { style: "white-space:nowrap" }, formatearFechaCorta(p.inicio, idiomaId)),
        el("td", {}, crearBolitasCapitulos(p)),
        el("td", {}, el("span", { class: "ad-badge-est " + (completa ? "completa" : "pausa") }, badgeTexto)),
        el("td", {}, celdaPuntaje),
        el("td", { style: "text-align:right;white-space:nowrap" },
          el("div", { class: "ad-row-actions" },
            puedeCont
              ? el("button", {
                  type: "button",
                  class: "ad-btn-row-seguir",
                  onclick: () => app.continuarPartida ? app.continuarPartida(p.codigo) : app.continuarUltima(),
                }, ICONOS.playSm(), el("span", {}, t.btnContinuarFila))
              : null,
            el("button", {
              type: "button",
              class: "ad-btn-row-inf",
              onclick: () => abrirInformePartida(p),
            }, ICONOS.documento(), el("span", {}, t.btnInformeFila)),
            el("button", {
              type: "button",
              class: "ad-btn-row-del",
              title: t.btnEliminarAria,
              "aria-label": `${t.btnEliminarAria}: ${nom}`,
              onclick: () => pedirBorrar(p),
            }, ICONOS.papelera()))));
    }));

    cardsMobile.replaceChildren(...visibles.map(({ ultima: p, totalSesiones }) => {
      const nom = nombreVisiblePartida(p, textos);
      const res = resumenPuntaje(p.respuestas || []);
      const completa = esCompleta(p);
      const puedeCont = p.estado === "en_pausa";
      const meta = [formatearEdad(p, textos), (p.curso || "").trim(), formatearFechaCorta(p.inicio, idiomaId)].filter(Boolean).join(" · ");
      const badgeTexto = textos.informe.estadosPartida[p.estado] || estadoTexto(p, idiomaId);

      return el("div", { class: "ad-m-card" },
        el("div", { class: "ad-m-top" },
          el("div", {},
            el("button", { type: "button", class: "ad-n-nom-btn", onclick: () => abrirInformePartida(p) }, nom),
            A.esPartidaPrueba(p) ? el("span", { class: "ad-tag-mini" }, t.etiquetaPrueba) : null,
            totalSesiones > 1 ? el("span", { class: "ad-tag-mini ses" }, t.sesionesTag.replace("{n}", String(totalSesiones))) : null,
            el("div", { class: "ad-n-sub" }, meta)),
          el("span", { class: "ad-badge-est " + (completa ? "completa" : "pausa") }, badgeTexto)),
        el("div", { class: "ad-m-mid" },
          crearBolitasCapitulos(p),
          completa
            ? el("strong", {}, `${res.suma} / ${res.maximo}`)
            : el("span", { class: "ad-n-sub" }, t.respCorto.replace("{r}", String(res.respondidas)))),
        el("div", { class: "ad-m-actions" },
          puedeCont
            ? el("button", {
                type: "button",
                class: "ad-btn-row-seguir",
                onclick: () => app.continuarPartida ? app.continuarPartida(p.codigo) : app.continuarUltima(),
              }, ICONOS.playSm(), el("span", {}, t.btnContinuarFila))
            : null,
          el("button", {
            type: "button",
            class: "ad-btn-row-inf",
            onclick: () => abrirInformePartida(p),
          }, ICONOS.documento(), el("span", {}, t.btnInformeFila)),
          el("button", {
            type: "button",
            class: "ad-btn-row-del",
            title: t.btnEliminarAria,
            "aria-label": `${t.btnEliminarAria}: ${nom}`,
            onclick: () => pedirBorrar(p),
          }, ICONOS.papelera())));
    }));
  }

  inputBuscar.addEventListener("input", () => { estadoUI.busqueda = inputBuscar.value; pintarLista(); });
  selectCurso.addEventListener("change", () => { estadoUI.curso = selectCurso.value; pintarLista(); });

  const shell = el("div", { class: "ad-shell" },
    topbar,
    el("div", { class: "ad-vista" },
      el("div", { class: "ad-res-header" },
        el("div", { class: "ad-res-title-group" },
          el("h2", {}, t.ninosTitulo),
          statsEl),
        el("button", {
          type: "button",
          class: "ad-btn-nueva-top",
          onclick: () => mostrarBienvenida(app),
        }, ICONOS.mas(), el("span", {}, t.nuevaPartida))),
      el("div", { class: "ad-toolbar" },
        el("div", { class: "ad-toolbar-left" },
          el("label", { class: "ad-search-wrap" }, ICONOS.lupa(), inputBuscar),
          filtrosWrap,
          el("label", { class: "ad-select-pill blanco" },
            ICONOS.cursoSm(),
            selectCurso,
            ICONOS.chevron("ad-select-chev"))),
        el("div", { class: "ad-toolbar-right" },
          btnLimpiarPruebas,
          el("button", {
            type: "button",
            class: "ad-btn-sec",
            onclick: () => selectorJson.click(),
          }, ICONOS.subir(), el("span", {}, t.importarJson)),
          el("button", {
            type: "button",
            class: "ad-btn-csv",
            onclick: () => exportarPlanillaCSV(A.listar(), textos),
          }, ICONOS.bajar(), el("span", {}, t.exportarCsv)))),
      tableCard,
      cardsMobile,
      selectorJson));

  pintarLista();
  shell.append(crearPieAyuda(app));
  c.append(shell);
  c.scrollTop = 0;
  mostrar("guardadas");
}
