import { test } from "node:test";
import assert from "node:assert/strict";
import { orientar, esCentro, puntaje, sumaPorGrupo, resumenPuntaje } from "../src/datos/puntaje.js";

test("posición orientada hacia el personaje con la dificultad", () => {
  assert.equal(orientar(80, "tuki"), 80);
  assert.equal(orientar(80, "puki"), -80);
  assert.equal(orientar(-30, "puki"), 30);
  assert.equal(orientar(null, "puki"), null);
});

test("centro de -10 a +10", () => {
  assert.ok(esCentro(0));
  assert.ok(esCentro(10));
  assert.ok(esCentro(-10));
  assert.ok(!esCentro(11));
  assert.ok(!esCentro(-11));
});

test("puntaje 0-1-2 (opción 2)", () => {
  assert.equal(puntaje(-100), 0);
  assert.equal(puntaje(0), 0);
  assert.equal(puntaje(10), 0);
  assert.equal(puntaje(11), 1);
  assert.equal(puntaje(50), 1);
  assert.equal(puntaje(51), 2);
  assert.equal(puntaje(100), 2);
  assert.equal(puntaje(null), null);
});

test("suma por grupo con faltantes", () => {
  const r = [
    { grupo: "sdq_pares", estado: "respondida", puntaje: 2 },
    { grupo: "sdq_pares", estado: "centro", puntaje: 0 },
    { grupo: "sdq_pares", estado: "sin_respuesta", puntaje: null },
    { grupo: "psc_extra", estado: "respondida", puntaje: 1 },
  ];
  const s = sumaPorGrupo(r);
  assert.deepEqual(s.sdq_pares, { suma: 2, respondidas: 2, faltan: 3 });
  assert.deepEqual(s.psc_extra, { suma: 1, respondidas: 1, faltan: 2 });
  assert.deepEqual(s.sdq_emocional, { suma: 0, respondidas: 0, faltan: 5 });
});

test("resumenPuntaje calcula total /26, ítems con dificultad y SDQ internalizante /20", () => {
  const r = [
    { grupo: "sdq_emocional", estado: "respondida", puntaje: 2 },
    { grupo: "sdq_emocional", estado: "respondida", puntaje: 1 },
    { grupo: "sdq_pares", estado: "respondida", puntaje: 2 },
    { grupo: "sdq_pares", estado: "centro", puntaje: 0 },
    { grupo: "psc_extra", estado: "respondida", puntaje: 1 },
    { grupo: "psc_extra", estado: "sin_respuesta", puntaje: null },
  ];
  const res = resumenPuntaje(r);
  assert.equal(res.suma, 6);
  assert.equal(res.maximo, 26);
  assert.equal(res.respondidas, 5);
  assert.equal(res.preguntas, 13);
  assert.equal(res.faltan, 8);
  assert.equal(res.conDificultad, 4);
  assert.deepEqual(res.sdqInternalizante, { suma: 5, maximo: 20, respondidas: 4, preguntas: 10 });
});
