// Hoja de referencia de ítems originales (SDQ y PSC-17-Y) y sus 2 fuentes originales, en los cinco idiomas.
// Los ítems del SDQ son el texto oficial sin cambios (© Robert Goodman, 2005). Fuentes: 03_prototipo/instrumentos_oficiales.
import { el, mostrar, limpiar } from "./ui.js?v=126";
import { config } from "../../config.js?v=126";
import { textosRevision } from "../../contenido/textos_revision.js?v=126";
import { ICONOS, crearBarraSuperior, crearPieAyuda } from "./barra_adulto.js?v=126";

export const ITEMS_SDQ_ORIGINALES = [
  {
    codigo: "SDQ 3",
    grupo: "sdq_emocional",
    pregunta: 2,
    texto: {
      es: "Suelo tener muchos dolores de cabeza, estómago o náuseas",
      en: "I get a lot of headaches, stomach-aches or sickness",
      pt: "Muitas vezes tenho dor de cabeça, dor de barriga ou enjôo",
      de: "Ich habe häufig Kopfschmerzen oder Bauchschmerzen; mir wird oft schlecht",
      sv: "Jag har ofta huvudvärk, ont i magen eller illamående",
    },
  },
  {
    codigo: "SDQ 6",
    grupo: "sdq_pares",
    pregunta: 1,
    texto: {
      es: "Prefiero estar solo/a que con gente de mi edad",
      en: "I am usually on my own. I generally play alone or keep to myself",
      pt: "Eu estou quase sempre sozinho. Eu geralmente jogo sozinho ou fico na minha",
      de: "Ich bin meistens für mich alleine; ich beschäftige mich lieber mit mir selbst",
      sv: "Jag är ofta för mig själv. Jag gör oftast saker ensam",
    },
  },
  {
    codigo: "SDQ 8",
    grupo: "sdq_emocional",
    pregunta: 13,
    texto: {
      es: "A menudo estoy preocupado/a",
      en: "I worry a lot",
      pt: "Tenho muitas preocupações, muitas vezes pareço preocupado com tudo",
      de: "Ich mache mir häufig Sorgen",
      sv: "Jag oroar mig mycket",
    },
  },
  {
    codigo: "SDQ 11 (inv.)",
    grupo: "sdq_pares",
    pregunta: 9,
    texto: {
      es: "Tengo un/a buen/a amigo/a por lo menos",
      en: "I have one good friend or more",
      pt: "Eu tenho pelo menos um bom amigo ou amiga",
      de: "Ich habe einen oder mehrere gute Freunde oder Freundinnen",
      sv: "Jag har en eller flera kompisar",
    },
  },
  {
    codigo: "SDQ 13",
    grupo: "sdq_emocional",
    pregunta: 7,
    texto: {
      es: "Me siento a menudo triste, desanimado o con ganas de llorar",
      en: "I am often unhappy, down-hearted or tearful",
      pt: "Frequentemente estou chateado, desanimado ou choroso",
      de: "Ich bin oft unglücklich oder niedergeschlagen; ich muss häufig weinen",
      sv: "Jag är ofta ledsen, nedstämd eller gråtfärdig",
    },
  },
  {
    codigo: "SDQ 14 (inv.)",
    grupo: "sdq_pares",
    pregunta: 8,
    texto: {
      es: "Por lo general caigo bien a la otra gente de mi edad",
      en: "Other people my age generally like me",
      pt: "Em geral, os outros jovens gostam de mim",
      de: "Im Allgemeinen bin ich bei Gleichaltrigen beliebt",
      sv: "Jämnåriga verkar gilla mig för det mesta",
    },
  },
  {
    codigo: "SDQ 16",
    grupo: "sdq_emocional",
    pregunta: 3,
    texto: {
      es: "Me pongo nervioso/a con las situaciones nuevas, fácilmente pierdo la confianza en mí mismo/a",
      en: "I am nervous in new situations. I easily lose confidence",
      pt: "Fico nervoso quando tenho que fazer alguma coisa diferente, facilmente perco a confiança em mim mesmo",
      de: "Neue Situationen machen mich nervös; ich verliere leicht das Selbstvertrauen",
      sv: "Jag blir nervös i nya situationer. Jag blir lätt osäker",
    },
  },
  {
    codigo: "SDQ 19",
    grupo: "sdq_pares",
    pregunta: 12,
    texto: {
      es: "Otra gente de mi edad se mete conmigo o se burla de mí",
      en: "Other children or young people pick on me or bully me",
      pt: "Os outros jovens me pertubam, 'pegam no pé'",
      de: "Ich werde von anderen gehänselt oder schikaniert",
      sv: "Andra barn eller ungdomar retar eller mobbar mig",
    },
  },
  {
    codigo: "SDQ 23",
    grupo: "sdq_pares",
    pregunta: 6,
    texto: {
      es: "Me llevo mejor con adultos que con otros de mi edad",
      en: "I get on better with adults than with people my own age",
      pt: "Eu me dou melhor com os adultos do que com pessoas da minha idade",
      de: "Ich komme besser mit Erwachsenen aus als mit Gleichaltrigen",
      sv: "Jag kommer bättre överens med vuxna än med jämnåriga",
    },
  },
  {
    codigo: "SDQ 24",
    grupo: "sdq_emocional",
    pregunta: 11,
    texto: {
      es: "Tengo muchos miedos, me asusto fácilmente",
      en: "I have many fears, I am easily scared",
      pt: "Eu sinto muito medo, eu me assusto facilmente",
      de: "Ich habe viele Ängste; ich fürchte mich leicht",
      sv: "Jag är rädd för mycket, jag är lättskrämd",
    },
  },
];

export const ITEMS_PSC_ORIGINALES = [
  {
    codigo: "PSC-17 2",
    pregunta: 7,
    juntoA: "SDQ 13",
    texto: {
      es: "Te sientes triste, infeliz",
      en: "Feel sad, unhappy",
      pt: "Se sente triste, infeliz",
      de: "Fühlst dich traurig, unglücklich",
      sv: "Känner dig ledsen, olycklig",
    },
  },
  {
    codigo: "PSC-17 6",
    pregunta: 5,
    texto: {
      es: "Te sientes sin esperanzas",
      en: "Feel hopeless",
      pt: "Se sente sem esperança",
      de: "Fühlst dich hoffnungslos",
      sv: "Känner hopplöshet",
    },
  },
  {
    codigo: "PSC-17 9",
    pregunta: 4,
    texto: {
      es: "Te criticas a ti mismo(a)",
      en: "Down on yourself",
      pt: "Se sente desanimado, para baixo",
      de: "Machst dich selbst schlecht",
      sv: "Nedvärderar dig själv",
    },
  },
  {
    codigo: "PSC-17 11",
    pregunta: 10,
    texto: {
      es: "Parece que te diviertes menos",
      en: "Seem to be having less fun",
      pt: "Parece estar se divertindo menos",
      de: "Scheinst weniger Spaß zu haben",
      sv: "Verkar ha mindre roligt",
    },
  },
  {
    codigo: "PSC-17 15",
    pregunta: 13,
    juntoA: "SDQ 8",
    texto: {
      es: "Te preocupas mucho",
      en: "Worry a lot",
      pt: "Se preocupa demais",
      de: "Machst dir viele Sorgen",
      sv: "Oroar dig mycket",
    },
  },
];

// Las 2 fuentes originales de la hoja de referencia (verificadas en 00_admin/referencias_apa.md).
export const REFERENCIAS_BIBLIOGRAFICAS = [
  {
    autores: "Goodman, R. (1997).",
    titulo: "The Strengths and Difficulties Questionnaire: A research note.",
    revista: "Journal of Child Psychology and Psychiatry, 38(5), 581–586.",
    doi: "https://doi.org/10.1111/j.1469-7610.1997.tb01545.x",
    esSdq: true,
  },
  {
    autores: "Ramírez, S., Gana, S., Godoy, M. I., Valenzuela, D., Araya, R., & Gaete, J. (2023).",
    titulo: "Validation of the Spanish version of the Pediatric Symptom Checklist (PSC) to identify and assess psychosocial problems among early adolescents in Chile.",
    revista: "PLOS ONE, 18(4), e0283921.",
    doi: "https://doi.org/10.1371/journal.pone.0283921",
  },
];

export function mostrarReferenciaItems(app, alVolver, opciones = {}) {
  const idioma = opciones.idioma || (app?.idiomaActual ? app.idiomaActual() : "es");
  const c = limpiar("guardadas");
  const textos = textosRevision(idioma);
  const t = textos.referencia;
  const logoSrc = config.logoTituloPorIdioma?.[idioma] || "media/bienvenida/titulo.png";

  const filasSdq = ITEMS_SDQ_ORIGINALES.map((item) => el("tr", {},
    el("td", { class: "col-item" }, item.codigo),
    el("td", {}, el("span", { class: `ref-grupo-tag ref-grupo-${item.grupo}` },
      item.grupo === "sdq_emocional" ? t.subEmocional : t.subPares)),
    el("td", { class: "ref-texto-original" }, item.texto[idioma] || item.texto.en),
    el("td", { class: "ref-pregunta-col" }, `${textos.preguntaPrefijo} ${item.pregunta}`)));

  const filasPsc = ITEMS_PSC_ORIGINALES.map((item) => el("tr", {},
    el("td", { class: "col-item" }, item.codigo),
    el("td", { class: "ref-texto-original" }, item.texto[idioma] || item.texto.en),
    el("td", { class: "ref-pregunta-col" },
      item.juntoA
        ? `${textos.preguntaPrefijo} ${item.pregunta} (${t.juntoA} ${item.juntoA})`
        : `${textos.preguntaPrefijo} ${item.pregunta}`)));

  const listaRefs = el("ol", { class: "ref-biblio-lista" },
    ...REFERENCIAS_BIBLIOGRAFICAS.map((ref) => el("li", {},
      `${ref.autores} ${ref.titulo} `,
      el("em", {}, ref.revista),
      " ",
      el("a", { class: "ref-doi-enlace", href: ref.doi, target: "_blank", rel: "noopener noreferrer" }, ref.doi),
      ...(ref.esSdq
        ? [
            " · ",
            el("a", { class: "ref-doi-enlace", href: t.sdqEnlaceUrl, target: "_blank", rel: "noopener noreferrer" }, t.sdqEnlaceTexto),
          ]
        : []))));

  const topbar = crearBarraSuperior(app, {
    tabActiva: app?.profesional ? "especialistas" : "ninos",
    alCambiarIdioma: () => mostrarReferenciaItems(app, alVolver, { ...opciones, idioma: app.idiomaActual() }),
  });

  const tarjeta = el("div", { class: "ad-shell" },
    topbar,
    el("div", { class: "ad-vista" },
      el("div", { class: "ad-sub-topbar no-imprimir" },
        el("button", { type: "button", class: "ad-btn-back", onclick: alVolver },
          ICONOS.volver(),
          el("span", {}, t.volver)),
        el("button", { type: "button", class: "ad-btn-csv", onclick: () => window.print() },
          ICONOS.impresora(),
          el("span", {}, t.imprimirPdf))),
      el("section", { class: "ad-ref-page ref-caja" },
        el("header", { class: "ad-ref-hero" },
          el("div", { class: "ad-ref-hero-texto" },
            el("h2", { class: "ad-ref-titulo" }, t.titulo),
            el("p", { class: "ad-ref-intro" }, t.intro)),
          el("img", { class: "ad-ref-logo", src: logoSrc, alt: textos.app.tituloPagina })),
        el("article", { class: "ad-ref-bloque" },
          el("h3", { class: "ad-ref-subtitulo" }, t.sdqTitulo),
          el("p", { class: "ref-desc" }, t.sdqDesc),
          el("div", { class: "ref-escala" }, t.sdqEscala),
          el("div", { class: "ad-items-wrap ad-ref-tabla-wrap" },
            el("table", { class: "ad-items-table ref-tabla" },
              el("thead", {},
                el("tr", {},
                  el("th", {}, t.colItemSdq),
                  el("th", {}, t.colSubescala),
                  el("th", { class: "ref-col-texto" }, t.colTextoOriginal),
                  el("th", {}, t.colPreguntaProto))),
              el("tbody", {}, ...filasSdq))),
          el("p", { class: "ref-desc" }, t.sdqFuente, " ",
            el("a", { class: "ref-doi-enlace", href: t.sdqEnlaceUrl, target: "_blank", rel: "noopener noreferrer" }, t.sdqEnlaceTexto))),
        el("article", { class: "ad-ref-bloque" },
          el("h3", { class: "ad-ref-subtitulo" }, t.pscTitulo),
          el("p", { class: "ref-desc" }, t.pscDesc),
          el("div", { class: "ref-escala" }, t.pscEscala),
          el("div", { class: "ad-items-wrap ad-ref-tabla-wrap" },
            el("table", { class: "ad-items-table ref-tabla" },
              el("thead", {},
                el("tr", {},
                  el("th", {}, t.colItemPsc),
                  el("th", { class: "ref-col-texto" }, t.colTextoPsc),
                  el("th", {}, t.colPreguntaProto))),
              el("tbody", {}, ...filasPsc))),
          el("p", { class: "ref-desc" }, t.pscFuente, " ",
            el("a", { class: "ref-doi-enlace", href: t.pscEnlaceUrl, target: "_blank", rel: "noopener noreferrer" }, t.pscEnlaceTexto))),
        el("article", { class: "ad-ref-bloque ad-ref-biblio-card" },
          el("h3", { class: "ad-ref-subtitulo" }, t.referenciasTitulo),
          listaRefs,
          el("p", { class: "ref-nota-derechos" }, t.notaDerechos)),
        el("div", { class: "ad-acc-bar no-imprimir" },
          el("button", { type: "button", class: "ad-btn-back", onclick: alVolver },
            ICONOS.volver(),
            el("span", {}, t.volver)),
          el("button", { type: "button", class: "ad-btn-csv", onclick: () => window.print() },
            ICONOS.impresora(),
            el("span", {}, t.imprimirPdf))))));

  tarjeta.append(crearPieAyuda(app));
  c.append(tarjeta);
  c.scrollTop = 0;
  mostrar("guardadas");
}
