import { test } from "node:test";
import assert from "node:assert/strict";
import { leerOperacion, elegirOperacion, esCorrecta } from "../src/motor/candado.js";
import { config } from "../config.js";

test("lee multiplicaciones y divisiones", () => {
  assert.deepEqual(leerOperacion("12 × 10"), { texto: "12 × 10", resultado: 120 });
  assert.deepEqual(leerOperacion("120 ÷ 10"), { texto: "120 ÷ 10", resultado: 12 });
  assert.deepEqual(leerOperacion("25x4"), { texto: "25 × 4", resultado: 100 });
  assert.throws(() => leerOperacion("10 ÷ 3"));
  assert.throws(() => leerOperacion("12 + 3"));
});

test("todas las operaciones de config.js son válidas y dan entero", () => {
  assert.ok(config.operacionesCandado.length >= 2);
  for (const t of config.operacionesCandado) assert.ok(Number.isInteger(leerOperacion(t).resultado));
});

test("elige de la lista y no repite la anterior", () => {
  const lista = ["12 × 10", "25 × 4", "15 × 6"];
  assert.equal(elegirOperacion(lista, null, () => 0).texto, "12 × 10");
  assert.equal(elegirOperacion(lista, null, () => 0.99).texto, "15 × 6");
  const anterior = leerOperacion("12 × 10");
  for (const r of [0, 0.3, 0.6, 0.99]) assert.notEqual(elegirOperacion(lista, anterior, () => r).texto, "12 × 10");
  assert.equal(elegirOperacion(["12 × 10"], anterior, () => 0.5).texto, "12 × 10");
});

test("valida la respuesta", () => {
  const op = leerOperacion("15 × 6");
  assert.ok(esCorrecta(op, "90"));
  assert.ok(esCorrecta(op, " 90 "));
  assert.ok(!esCorrecta(op, "91"));
  assert.ok(!esCorrecta(op, ""));
  assert.ok(!esCorrecta(op, "9O"));
  assert.ok(!esCorrecta(op, null));
  assert.ok(esCorrecta(leerOperacion("120 ÷ 10"), "12"));
});
