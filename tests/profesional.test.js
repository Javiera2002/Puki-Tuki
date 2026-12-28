import { test } from "node:test";
import assert from "node:assert/strict";
import { historia } from "../contenido/historia.js";
import es from "../contenido/subtitulos/es.js";
import en from "../contenido/subtitulos/en.js";
import pt from "../contenido/subtitulos/pt.js";
import { TEXTOS_REVISION, textosRevision } from "../contenido/textos_revision.js";
import { config } from "../config.js";
import { aplanar } from "../src/motor/recorrido.js";
import { sumaPorGrupo } from "../src/datos/puntaje.js";
import {
  tramoDePregunta,
  transcripcionDePregunta,
  partidaEjemplo,
  generarCodigoRevision,
  armarTextoCorreo,
  armarFilaPlanilla,
  enlaceCorreo,
} from "../src/pantallas/profesional.js";

const pasos = aplanar(historia);

test("transcripcionDePregunta devuelve escenas en orden y la pregunta final", () => {
  const lineas1 = transcripcionDePregunta(pasos, 1, es, "es");
  assert.ok(lineas1.length >= 6);
  assert.equal(lineas1[0].nombre, "Narradora");
  assert.equal(lineas1[0].texto, es["C1-01_1"]);
  assert.equal(lineas1[1].nombre, "Profesora");
  assert.equal(lineas1[2].nombre, "Puki");
  assert.equal(lineas1[3].nombre, "Compañera 2");
  const ultima = lineas1[lineas1.length - 1];
  assert.equal(ultima.esPregunta, true);
  assert.equal(ultima.texto, es["R01_pregunta"]);

  // También funciona en inglés y portugués
  const lineasEn = transcripcionDePregunta(pasos, 1, en, "en");
  assert.equal(lineasEn[0].nombre, "Narrator");
  assert.equal(lineasEn[1].nombre, "Teacher");
  assert.equal(lineasEn[lineasEn.length - 1].texto, en["R01_pregunta"]);

  const lineasPt = transcripcionDePregunta(pasos, 1, pt, "pt");
  assert.equal(lineasPt[1].nombre, "Professora");
  assert.equal(lineasPt[lineasPt.length - 1].texto, pt["R01_pregunta"]);
});

test("transcripcionDePregunta incluye la introducción completa", () => {
  const tramo = tramoDePregunta(pasos, "intro");
  assert.ok(tramo);
  const lineas = transcripcionDePregunta(pasos, "intro", es, "es");
  assert.equal(lineas[0].texto, es["I-01_1"]);
  assert.ok(lineas.some((l) => l.esPregunta && l.texto === es["R00_preguntaa"]));
  assert.equal(lineas[lineas.length - 1].texto, es["I-05_1"]);
});

test("la pregunta 13 sigue hasta la despedida y las demás terminan en su pregunta", () => {
  assert.equal(tramoDePregunta(pasos, 13).hasta, pasos.length);
  for (let n = 1; n <= 12; n++) {
    const ultimo = pasos[tramoDePregunta(pasos, n).hasta - 1];
    assert.equal(ultimo.tipo, "pregunta");
    assert.equal(ultimo.numero, n);
  }
  const lineas = transcripcionDePregunta(pasos, 13, es, "es");
  assert.equal(lineas[lineas.length - 1].texto, es["C5-08_1"]);
});

test("partidaEjemplo produce una partida válida con puntajes por grupo", () => {
  const p = partidaEjemplo(historia);
  assert.equal(p.estado, "terminada");
  assert.equal(p.respuestas.length, 13);
  const sumas = sumaPorGrupo(p.respuestas);
  assert.ok(sumas.sdq_emocional.respondidas === 5);
  assert.ok(sumas.sdq_pares.respondidas >= 4);
  assert.ok(sumas.psc_extra.respondidas === 3);
  assert.ok(sumas.sdq_emocional.suma > 0);
  assert.ok(sumas.sdq_pares.suma > 0);
  assert.ok(sumas.psc_extra.suma > 0);
});

test("enlaceCorreo devuelve null si el correo está vacío y arma mailto válido si tiene correo", () => {
  assert.equal(enlaceCorreo("", "Revisión Puki y Tuki", "hola"), null);
  assert.equal(enlaceCorreo("   ", "Revisión Puki y Tuki", "hola"), null);

  const link = enlaceCorreo(config.correoRevision || "revisora@ejemplo.cl", "Revisión Puki y Tuki", "Pregunta 1\n1. Frase: 5");
  assert.ok(link.startsWith(`mailto:${config.correoRevision || "revisora@ejemplo.cl"}?subject=`));
  assert.ok(link.includes(encodeURIComponent("Revisión Puki y Tuki")));
  assert.ok(link.includes(encodeURIComponent("Pregunta 1")));
});

test("generarCodigoRevision crea un código anónimo corto y sin caracteres confusos", () => {
  const cod = generarCodigoRevision();
  assert.match(cod, /^PT-[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{4}$/);
  assert.ok(!/[01IOL]/.test(cod.slice(3)));
  assert.equal(generarCodigoRevision(() => 0), "PT-AAAA");
});

test("armarTextoCorreo ordena preguntas, dashboard, frases, código y comentario en cada idioma", () => {
  const resp = {
    1: { frases: [5, 4, 4, 5], comentario: "Muy clara" },
    dashboard: { frases: [4, 5], comentario: "Útil para clínica" },
  };
  const cuerpoEs = armarTextoCorreo(["intro", 1, "dashboard"], resp, "es", "PT-4K7M");
  assert.ok(cuerpoEs.startsWith("Código anónimo: PT-4K7M"));
  assert.ok(cuerpoEs.includes("Introducción (sin responder)"));
  assert.ok(cuerpoEs.includes("Pregunta 1"));
  assert.ok(cuerpoEs.includes("1. La situación es comprensible para un niño de 4 a 7 años.: 5 (Totalmente de acuerdo)"));
  assert.ok(cuerpoEs.includes("Comentario: Muy clara"));
  assert.ok(cuerpoEs.includes("Resultados"));
  assert.ok(!cuerpoEs.includes("(dashboard)"));
  assert.ok(cuerpoEs.includes("El informe es comprensible para un clínico.: 4 (De acuerdo)"));

  const cuerpoEn = armarTextoCorreo(["intro", 1, "dashboard"], resp, "en", "PT-4K7M");
  assert.ok(cuerpoEn.startsWith("Anonymous code: PT-4K7M"));
  assert.ok(cuerpoEn.includes("Introduction (unanswered)"));
  assert.ok(cuerpoEn.includes("Question 1"));
  assert.ok(cuerpoEn.includes("Strongly agree"));
  assert.ok(cuerpoEn.includes("Results"));
});

test("armarFilaPlanilla genera encabezados y valores numéricos por columna incluyendo Codigo", () => {
  const resp = {
    1: { frases: [5, 4, 3, 5], comentario: "Muy clara" },
    dashboard: { frases: [4, 5], comentario: "Útil" },
  };
  const { encabezados, fila } = armarFilaPlanilla(["intro", 1, "dashboard"], resp, "es", "PT-4K7M");
  // Fecha la agrega Apps Script al inicio, por eso encabezados tiene 1 columna más que fila
  assert.equal(encabezados.length, fila.length + 1);
  assert.equal(encabezados[0], "Fecha");
  assert.equal(encabezados[1], "Codigo");
  assert.equal(fila[0], "PT-4K7M");
  assert.equal(fila[1], "es");
  assert.equal(fila[2], "2/3");
  const idxP1 = encabezados.indexOf("P1_F1") - 1;
  assert.deepEqual(fila.slice(idxP1, idxP1 + 5), [5, 4, 3, 5, "Muy clara"]);
  const idxRes = encabezados.indexOf("Resultados_F1") - 1;
  assert.deepEqual(fila.slice(idxRes, idxRes + 3), [4, 5, "Útil"]);
});

test("textos_revision tiene las mismas claves en es, en y pt y no usa comillas angulares", () => {
  const clavesEs = Object.keys(TEXTOS_REVISION.es).sort();
  const secciones = ["app", "bienvenida", "pausa", "despedida", "informe", "referencia"];
  for (const lang of ["es", "en", "pt"]) {
    const t = textosRevision(lang);
    assert.deepEqual(Object.keys(t).sort(), clavesEs, `claves de ${lang}`);
    for (const sec of secciones) {
      assert.deepEqual(Object.keys(t[sec]).sort(), Object.keys(TEXTOS_REVISION.es[sec]).sort(), `claves de ${sec} en ${lang}`);
    }
    assert.equal(Object.keys(t.informe.contenidosLargos).length, 13);
    assert.deepEqual(
      Object.keys(t.informe.contenidosInformante).sort(),
      Object.keys(t.informe.contenidos).sort(),
      `claves contenidosInformante en ${lang}`,
    );
    assert.equal(t.frases.length, 4);
    assert.equal(t.frasesDashboard.length, 2);
    assert.equal(t.escala.length, 5);
    const serializado = JSON.stringify(t);
    assert.ok(!serializado.includes("«") && !serializado.includes("»"), `comillas angulares en ${lang}`);
  }
});

test("alemán y sueco tienen los mismos textos que español, salvo los ítems oficiales por copiar", () => {
  const plano = (o, p = "") => (o && typeof o === "object")
    ? Object.entries(o).flatMap(([k, v]) => plano(v, `${p}.${k}`)) : [[p, o]];
  const marcas = (s) => (String(s).match(/\{\w+\}/g) || []).sort().join();
  const es = plano(TEXTOS_REVISION.es).filter(([k]) => !/contenidos(Largos|Informante)/.test(k));
  for (const lang of ["de", "sv"]) {
    const t = Object.fromEntries(plano(textosRevision(lang)));
    for (const [k, v] of es) {
      assert.ok(t[k], `falta ${k} en ${lang}`);
      assert.equal(marcas(t[k]), marcas(v), `marcas de ${k} en ${lang}`);
    }
  }
});
