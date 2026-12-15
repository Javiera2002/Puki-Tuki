// Hoja de referencia de ítems originales (SDQ y PSC-17-Y) y sus 2 fuentes originales, traducible a ES, EN y PT.
import { el, mostrar, limpiar } from "./ui.js?v=91";
import { config } from "../../config.js?v=91";
import { textosRevision } from "../../contenido/textos_revision.js?v=91";

export const ITEMS_SDQ_ORIGINALES = [
  {
    codigo: "SDQ 3",
    grupo: "sdq_emocional",
    pregunta: 2,
    texto: {
      es: "Suelo tener muchos dolores de cabeza, estómago o náuseas",
      en: "I get a lot of headaches, stomach-aches or sickness",
      pt: "Muitas vezes tenho dor de cabeça, dor de barriga ou enjoo",
    },
  },
  {
    codigo: "SDQ 6",
    grupo: "sdq_pares",
    pregunta: 1,
    texto: {
      es: "Prefiero estar solo/a que con gente de mi edad",
      en: "I am usually on my own. I generally play alone or keep to myself",
      pt: "Eu fico muito sozinho(a). Geralmente brinco sozinho(a) ou fico na minha",
    },
  },
  {
    codigo: "SDQ 8",
    grupo: "sdq_emocional",
    pregunta: 13,
    texto: {
      es: "A menudo estoy preocupado/a",
      en: "I worry a lot",
      pt: "Eu me preocupo muito",
    },
  },
  {
    codigo: "SDQ 11 (inv.)",
    grupo: "sdq_pares",
    pregunta: 9,
    texto: {
      es: "Tengo un/a buen/a amigo/a por lo menos",
      en: "I have one good friend or more",
      pt: "Tenho pelo menos um bom amigo ou uma boa amiga",
    },
  },
  {
    codigo: "SDQ 13",
    grupo: "sdq_emocional",
    pregunta: 7,
    texto: {
      es: "Me siento a menudo triste, desanimado o con ganas de llorar",
      en: "I am often unhappy, down-hearted or tearful",
      pt: "Muitas vezes me sinto triste, desanimado(a) ou com vontade de chorar",
    },
  },
  {
    codigo: "SDQ 14 (inv.)",
    grupo: "sdq_pares",
    pregunta: 8,
    texto: {
      es: "Por lo general caigo bien a la otra gente de mi edad",
      en: "Other people my age generally like me",
      pt: "Em geral, outros jovens da minha idade gostam de mim",
    },
  },
  {
    codigo: "SDQ 16",
    grupo: "sdq_emocional",
    pregunta: 3,
    texto: {
      es: "Me pongo nervioso/a con las situaciones nuevas, fácilmente pierdo la confianza en mí mismo/a",
      en: "I am nervous in new situations. I easily lose confidence",
      pt: "Fico nervoso(a) em situações novas e perco facilmente a confiança em mim mesmo(a)",
    },
  },
  {
    codigo: "SDQ 19",
    grupo: "sdq_pares",
    pregunta: 12,
    texto: {
      es: "Otra gente de mi edad se mete conmigo o se burla de mí",
      en: "Other children or young people pick on me or bully me",
      pt: "Outras crianças ou jovens me perseguem ou caçoam de mim",
    },
  },
  {
    codigo: "SDQ 23",
    grupo: "sdq_pares",
    pregunta: 6,
    texto: {
      es: "Me llevo mejor con adultos que con otros de mi edad",
      en: "I get on better with adults than with people my own age",
      pt: "Me dou melhor com adultos do que com pessoas da minha idade",
    },
  },
  {
    codigo: "SDQ 24",
    grupo: "sdq_emocional",
    pregunta: 11,
    texto: {
      es: "Tengo muchos miedos, me asusto fácilmente",
      en: "I have many fears, I am easily scared",
      pt: "Tenho muitos medos, assusto-me facilmente",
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
      pt: "Sente-se triste, infeliz",
    },
  },
  {
    codigo: "PSC-17 6",
    pregunta: 5,
    texto: {
      es: "Te sientes sin esperanzas",
      en: "Feel hopeless",
      pt: "Sente-se sem esperança",
    },
  },
  {
    codigo: "PSC-17 9",
    pregunta: 4,
    texto: {
      es: "Te criticas a ti mismo(a)",
      en: "Down on yourself",
      pt: "Critica a si mesmo(a)",
    },
  },
  {
    codigo: "PSC-17 11",
    pregunta: 10,
    texto: {
      es: "Parece que te diviertes menos que antes",
      en: "Seem to be having less fun",
      pt: "Parece que se diverte menos do que antes",
    },
  },
  {
    codigo: "PSC-17 15",
    pregunta: 13,
    juntoA: "SDQ 8",
    texto: {
      es: "Te preocupas mucho",
      en: "Worry a lot",
      pt: "Preocupa-se muito",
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
    el("td", { class: "ref-texto-original" }, item.texto[idioma] || item.texto.es),
    el("td", { class: "ref-pregunta-col" }, `${textos.preguntaPrefijo} ${item.pregunta}`)));

  const filasPsc = ITEMS_PSC_ORIGINALES.map((item) => el("tr", {},
    el("td", { class: "col-item" }, item.codigo),
    el("td", { class: "ref-texto-original" }, item.texto[idioma] || item.texto.es),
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

  const tarjeta = el("section", { class: "informe-caja ref-caja" },
    el("div", { class: "informe-cabecera" },
      el("img", { class: "informe-logo", src: logoSrc, alt: textos.app.tituloPagina }),
      el("div", { class: "informe-titulo-wrap" },
        el("h2", { class: "informe-titulo" }, t.titulo),
        el("p", { class: "ficha-pregunta" }, t.intro))),
    el("h3", { class: "informe-subtitulo" }, t.sdqTitulo),
    el("p", { class: "ref-desc" }, t.sdqDesc),
    el("p", { class: "ref-escala" }, t.sdqEscala),
    el("div", { class: "tabla-marco" },
      el("table", { class: "tabla ref-tabla" },
        el("tr", {},
          el("th", {}, t.colItemSdq),
          el("th", {}, t.colSubescala),
          el("th", { class: "ref-col-texto" }, t.colTextoOriginal),
          el("th", {}, t.colPreguntaProto)),
        ...filasSdq)),
    el("h3", { class: "informe-subtitulo" }, t.pscTitulo),
    el("p", { class: "ref-desc" }, t.pscDesc),
    el("p", { class: "ref-escala" }, t.pscEscala),
    el("div", { class: "tabla-marco" },
      el("table", { class: "tabla ref-tabla" },
        el("tr", {},
          el("th", {}, t.colItemPsc),
          el("th", { class: "ref-col-texto" }, t.colTextoOriginal),
          el("th", {}, t.colPreguntaProto)),
        ...filasPsc)),
    el("h3", { class: "informe-subtitulo" }, t.referenciasTitulo),
    listaRefs,
    el("p", { class: "nota ref-nota-derechos" }, t.notaDerechos),
    el("div", { class: "fila informe-acciones no-imprimir" },
      el("button", { type: "button", class: "btn-informe morado", onclick: () => window.print() }, t.imprimirPdf),
      el("button", { type: "button", class: "btn-informe crema", onclick: alVolver }, t.volver)));

  c.append(tarjeta);
  c.scrollTop = 0;
  mostrar("guardadas");
}
