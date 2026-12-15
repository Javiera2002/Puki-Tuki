import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { config } from "../config.js";
import { textosRevision } from "../contenido/textos_revision.js";
import { estadoTexto } from "../src/pantallas/bienvenida.js";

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
