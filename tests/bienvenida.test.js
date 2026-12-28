import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { config } from "../config.js";
import { textosRevision } from "../contenido/textos_revision.js";
import { estadoTexto } from "../src/pantallas/bienvenida.js";
import { agruparPartidas, avanceCapitulos } from "../src/pantallas/barra_adulto.js";
import * as A from "../src/datos/almacen.js";
import * as P from "../src/datos/partida.js";
import { historia } from "../contenido/historia.js";
import { rutaAudioParaIdioma } from "../src/motor/medios.js";

test("Partidas guardadas abre con clic normal sin espera de 3 segundos", () => {
  assert.equal("msParaAbrirOculto" in config, false);
  for (const lang of ["es", "en", "pt"]) {
    const t = textosRevision(lang).bienvenida;
    assert.equal("mantener3s" in t, false, `no debe existir mantener3s en ${lang}`);
    assert.ok(t.partidasGuardadas);
  }
  const srcBienvenida = fs.readFileSync(new URL("../src/pantallas/bienvenida.js", import.meta.url), "utf8");
  assert.ok(!srcBienvenida.includes("pulsacionLarga"));
  assert.ok(srcBienvenida.includes("onclick: () => mostrarGuardadas(app)"));
});

test("estadoTexto traduce el estado de la partida en cada idioma", () => {
  for (const lang of ["es", "en", "pt"]) {
    const est = textosRevision(lang).bienvenida.estados;
    assert.equal(estadoTexto({ estado: "en_pausa" }, lang), est.en_pausa);
    assert.equal(estadoTexto({ estado: "terminada", revision: true }, lang), `${est.revision} · ${est.terminada}`);
  }
});

test("pantalla de play sin globo de texto y pausa exige candado para volver al inicio", () => {
  for (const lang of ["es", "en", "pt"]) {
    const t = textosRevision(lang);
    assert.equal("saludoInicio" in t.app, false);
    assert.ok(t.despedida.instruccionCandadoInicio);
  }
  const srcInicio = fs.readFileSync(new URL("../src/pantallas/inicio.js", import.meta.url), "utf8");
  assert.ok(!srcInicio.includes("inicio-saludo"));
  const srcPausa = fs.readFileSync(new URL("../src/pantallas/pausa.js", import.meta.url), "utf8");
  assert.ok(srcPausa.includes("abrirCandado"));
});

test("selector Niño/Niña está disponible en bienvenida y modo profesional solo fuera de inglés", () => {
  for (const lang of ["es", "en", "pt"]) {
    const t = textosRevision(lang).bienvenida;
    assert.ok(t.generoAria && t.generoNino && t.generoNina);
  }
  const srcBienvenida = fs.readFileSync(new URL("../src/pantallas/bienvenida.js", import.meta.url), "utf8");
  assert.ok(srcBienvenida.includes('idiomaId !== "en"'));
  assert.ok(srcBienvenida.includes("bv-genero"));
  const srcProf = fs.readFileSync(new URL("../src/pantallas/profesional.js", import.meta.url), "utf8");
  assert.ok(srcProf.includes('idioma !== "en"'));
  assert.ok(srcProf.includes("prof-genero"));
});

test("subtítulos en pantalla desactivados en es, en y pt porque los tres tienen audios", () => {
  assert.deepEqual(config.idiomasConSubtitulos, []);
});

test("agruparPartidas une sesiones del mismo niño (última primero), avanceCapitulos lee escena y almacen limpia pruebas", () => {
  const preguntas = historia.capitulos.flatMap((c) => c.pasos).filter((p) => p.tipo === "pregunta");
  const datos = new Map();
  const alm = {
    setItem: (k, v) => datos.set(k, String(v)),
    getItem: (k) => (datos.has(k) ? datos.get(k) : null),
    removeItem: (k) => datos.delete(k),
    key: (i) => [...datos.keys()][i],
    get length() { return datos.size; },
  };
  const pAntigua = P.crearPartida({ preguntas, quienPrueba: "Martina L.", edad: 4, edadMeses: 11, curso: "Pre-kínder", ahora: new Date(2026, 6, 14, 10, 0), azar: () => 0.1 });
  P.terminar(pAntigua);
  const pReciente = P.crearPartida({ preguntas, quienPrueba: "martina l.", edad: 5, edadMeses: 4, curso: "Kínder A", ahora: new Date(2026, 11, 24, 10, 0), azar: () => 0.2 });
  P.escena(pReciente, "C3-02");
  P.pausar(pReciente);
  const pPrueba = P.crearPartida({ preguntas, esPrueba: true, ahora: new Date(2026, 11, 27, 11, 0), azar: () => 0.3 });

  A.guardar(pAntigua, alm);
  A.guardar(pReciente, alm);
  A.guardar(pPrueba, alm);

  const grupos = agruparPartidas(A.listar(alm));
  assert.equal(grupos.length, 2); // Prueba + Martina L. (2 sesiones agrupadas)
  const grupoMartina = grupos.find((g) => g[0].quienPrueba);
  assert.equal(grupoMartina.length, 2);
  assert.equal(grupoMartina[0].curso, "Kínder A");
  assert.deepEqual(avanceCapitulos(pReciente), { completados: 2, actual: 3 });
  assert.deepEqual(avanceCapitulos(pAntigua), { completados: 5, actual: null });

  assert.equal(A.eliminarPruebas(alm), 1);
  assert.equal(A.listar(alm).length, 2);
  assert.equal(A.ultima(alm).codigo, pReciente.codigo);
});

test("audios en alemán (de) y sueco (sv) resuelven sus carpetas y la interfaz usa sus propios textos", () => {
  assert.equal(rutaAudioParaIdioma("media/audio/vo_I-01.mp3", "de", "m"), "media/audio/de/vo_I-01.mp3");
  assert.equal(rutaAudioParaIdioma("media/audio/vo_I-01.mp3", "sv", "m"), "media/audio/sv/vo_I-01.mp3");
  assert.equal(textosRevision("de").bienvenida.tabNinos, "Kinder und Ergebnisse");
  assert.equal(textosRevision("sv").bienvenida.tabNinos, "Barn och resultat");
});
