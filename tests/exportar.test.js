import { test } from "node:test";
import assert from "node:assert/strict";
import * as P from "../src/datos/partida.js";
import { armarJSON, nombreArchivo, textoJSON, parsearJSONImportado } from "../src/datos/exportar.js";
import { historia } from "../contenido/historia.js";

const preguntas = historia.capitulos.flatMap((c) => c.pasos).filter((p) => p.tipo === "pregunta");

test("el JSON tiene las 13 respuestas en cualquier estado y la práctica sin puntaje", () => {
  const p = P.crearPartida({ preguntas, ahora: new Date(2026, 10, 14, 15, 32), azar: () => 0 });
  P.presentar(p, 0);
  P.confirmar(p, 0, -64, 15200);
  P.presentar(p, 1);
  P.confirmar(p, 1, 72, 8420);
  P.presentar(p, 2);
  P.presentar(p, 2);
  P.sinRespuesta(p, 2);
  const j = armarJSON(p);
  assert.equal(j.formato, "pukituki.partida.v1");
  assert.equal(j.respuestas.length, 13);
  assert.equal(j.respuestas[0].estado, "respondida");
  assert.equal(j.respuestas[1].estado, "sin_respuesta");
  assert.equal(j.respuestas[1].posicion, null);
  assert.equal(j.respuestas[2].estado, "no_presentada");
  assert.equal(j.practica.tiempoHastaConfirmarMs, 15200);
  assert.ok(!("puntaje" in j.practica));
  assert.equal(j.puntajes.sdq_pares.suma, 2);
  assert.match(j.puntajes.nota, /Hipótesis/);
  assert.equal(j.partida.codigo, p.codigo);
  assert.ok(Array.isArray(j.eventos));
  assert.equal(nombreArchivo(p), "puki-tuki_PT-20261114-1532-AAAA_20261114-1532.json");
});

test("el JSON exportado excluye nombre, curso, observaciones y datos adultos, y puede reimportarse", () => {
  const p = P.crearPartida({
    preguntas,
    quienPrueba: "Martina L.",
    edad: 5,
    edadMeses: 4,
    curso: "Kínder A",
    ahora: new Date(2026, 11, 27, 10, 0),
    azar: () => 0.2,
  });
  p.observaciones = "Nota clínica privada";
  p.adultos = { Familia: { pts: [1, 0, 1, null, null, 0, 0, 0, 1, null, 1, 0, 0], archivoNombre: "sdq.pdf" } };
  P.presentar(p, 1);
  P.confirmar(p, 1, 60, 4200);

  const j = armarJSON(p);
  assert.equal("quienPrueba" in j.partida, false);
  assert.equal("curso" in j.partida, false);
  assert.equal("observaciones" in j.partida, false);
  assert.equal("adultos" in j.partida, false);
  assert.equal(j.partida.edad, 5);
  assert.equal(j.partida.edadMeses, 4);

  const imp = parsearJSONImportado(textoJSON(p), preguntas);
  assert.ok(!imp.error);
  assert.equal(imp.partida.codigo, p.codigo);
  assert.equal(imp.partida.edad, 5);
  assert.equal(imp.partida.edadMeses, 4);
  assert.equal(imp.partida.respuestas[0].puntaje, 2);
  assert.equal(parsearJSONImportado("{malo", preguntas).error, "invalido");
  assert.equal(parsearJSONImportado('{"formato":"otro"}', preguntas).error, "formato");
});
