import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  fijarIdiomaAudio,
  idiomaAudioActual,
  fijarGeneroAudio,
  generoAudioActual,
  velocidadBaseVoz,
  rutasAudio,
  rutaAudioParaIdioma,
} from "../src/motor/medios.js";
import { SONIDOS_ESCENAS } from "../contenido/medios_listos.js";

const APP_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("rutaAudioParaIdioma resuelve media/audio/<idioma>/ para en y pt y deja es intacto", () => {
  assert.equal(rutaAudioParaIdioma("media/audio/vo_I-01.mp3", "es", "m"), "media/audio/vo_I-01.mp3");
  assert.equal(rutaAudioParaIdioma("media/audio/vo_I-01.mp3", "en", "m"), "media/audio/en/vo_I-01.mp3");
  assert.equal(rutaAudioParaIdioma("media/audio/vo_I-01.mp3", "pt", "m"), "media/audio/pt/vo_I-01.mp3");
  assert.equal(rutaAudioParaIdioma("media/audio/voces/C1-04_1.mp3", "en", "m"), "media/audio/en/voces/C1-04_1.mp3");
  assert.equal(rutaAudioParaIdioma("media/audio/voces/C1-04_1.mp3", "pt", "m"), "media/audio/pt/voces/C1-04_1.mp3");
  // Si ya trae el prefijo del idioma, no lo duplica
  assert.equal(rutaAudioParaIdioma("media/audio/en/vo_I-01.mp3", "en", "m"), "media/audio/en/vo_I-01.mp3");
});

test("fijarIdiomaAudio acepta en y pt y usa es como valor por defecto", () => {
  fijarGeneroAudio("m");
  fijarIdiomaAudio("en");
  assert.equal(idiomaAudioActual(), "en");
  assert.equal(rutaAudioParaIdioma("media/audio/vo_R01.mp3"), "media/audio/en/vo_R01.mp3");

  fijarIdiomaAudio("pt");
  assert.equal(idiomaAudioActual(), "pt");
  assert.equal(rutaAudioParaIdioma("media/audio/vo_R01.mp3"), "media/audio/pt/vo_R01.mp3");

  fijarIdiomaAudio(null);
  assert.equal(idiomaAudioActual(), "es");
  assert.equal(rutaAudioParaIdioma("media/audio/vo_R01.mp3"), "media/audio/vo_R01.mp3");
});

test("rutasAudio y fijarGeneroAudio usan es_f y pt_f para niña y mantienen inglés neutro", () => {
  fijarGeneroAudio("f");
  assert.equal(generoAudioActual(), "f");

  // Español con versión femenina (R01, R03, R04, R07)
  for (const n of ["01", "03", "04", "07"]) {
    assert.deepEqual(rutasAudio(`media/audio/vo_R${n}.mp3`, "es", "f"), [
      `media/audio/es_f/vo_R${n}.mp3`,
      `media/audio/vo_R${n}.mp3`,
    ]);
  }
  // Español sin versión femenina no intenta es_f (evita 404)
  assert.deepEqual(rutasAudio("media/audio/vo_R02.mp3", "es", "f"), ["media/audio/vo_R02.mp3"]);
  assert.deepEqual(rutasAudio("media/audio/vo_I-01.mp3", "es", "f"), ["media/audio/vo_I-01.mp3"]);

  // Portugués con niña intenta pt_f solo en R01 y R03 (evita 404 en el resto)
  for (const n of ["01", "03"]) {
    assert.deepEqual(rutasAudio(`media/audio/vo_R${n}.mp3`, "pt", "f"), [
      `media/audio/pt_f/vo_R${n}.mp3`,
      `media/audio/pt/vo_R${n}.mp3`,
      `media/audio/vo_R${n}.mp3`,
    ]);
  }
  assert.deepEqual(rutasAudio("media/audio/vo_R02.mp3", "pt", "f"), [
    "media/audio/pt/vo_R02.mp3",
    "media/audio/vo_R02.mp3",
  ]);
  assert.deepEqual(rutasAudio("media/audio/vo_I-01.mp3", "pt", "f"), [
    "media/audio/pt/vo_I-01.mp3",
    "media/audio/vo_I-01.mp3",
  ]);

  // Inglés ignora género
  assert.deepEqual(rutasAudio("media/audio/vo_R01.mp3", "en", "f"), [
    "media/audio/en/vo_R01.mp3",
    "media/audio/vo_R01.mp3",
  ]);

  // Velocidad base por idioma: es en 1.2, en y pt en 1.0
  assert.equal(velocidadBaseVoz("es"), 1.2);
  assert.equal(velocidadBaseVoz("pt"), 1);
  assert.equal(velocidadBaseVoz("en"), 1);

  // Restaurar por defecto
  fijarGeneroAudio(null);
  assert.equal(generoAudioActual(), "m");
  fijarIdiomaAudio("es");
});

test("SONIDOS_ESCENAS mantiene rutas universales en media/audio/sfx/ y todos los archivos existen", () => {
  const entradas = Object.entries(SONIDOS_ESCENAS);
  assert.ok(entradas.length >= 9);
  for (const [escenaId, cfg] of entradas) {
    assert.ok(cfg.audio.startsWith("media/audio/sfx/"), `${escenaId}: ruta fuera de media/audio/sfx/`);
    assert.deepEqual(rutasAudio(cfg.audio, "en", "f"), [cfg.audio]);
    assert.deepEqual(rutasAudio(cfg.audio, "pt", "f"), [cfg.audio]);
    assert.ok(fs.existsSync(path.join(APP_DIR, cfg.audio)), `${escenaId}: falta ${cfg.audio}`);
  }
});
