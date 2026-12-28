// Parámetros de la aplicación (spec 002, data-model.md). Cambiarlos aquí no exige programar.
export const config = {
  versionApp: "0.1.0",
  esperaSegundos: 40,        // espera después de cada presentación de la pregunta
  repeticiones: 1,           // repeticiones de la pregunta antes de «sin respuesta»
  margenCentro: 10,          // zona del centro: de -10 a +10 (decisión de Javiera, 10-12: mejor para motricidad fina de 4 a 7 años)
  limitePuntaje1: 50,        // posición orientada > 10 y <= 50 vale 1; > 50 vale 2
  velocidadRevision: 2,      // modo revisión: velocidad de videos y voces (las esperas no cambian)
  // Modo profesional (propuesta, opción 3): menú de las 13 preguntas con ?modo=profesional. false lo apaga.
  modoProfesional: true,
  velocidadVoces: 1.2,      // respaldo por defecto para español
  // Velocidad base de las voces por idioma: español se acelera un 20 % (pedido de Javiera, 01-12); inglés y portugués ya vienen a ritmo normal.
  velocidadVocesPorIdioma: {
    es: 1.2,
    en: 1,
    pt: 1,
    de: 1,
    sv: 1,
  },
  // Correo de destino para "Enviar mis respuestas" en la pantalla de revisión (propuesta). Si está vacío, el botón no aparece.
  correoRevision: "prototipo.autorreporte@gmail.com",
  // Clave pública de Web3Forms (https://web3forms.com) para enviar las respuestas directo y de forma anónima al correo sin abrir app de correo (propuesta).
  claveWeb3Forms: "4f897d59-61e4-441b-bf9d-f88210c68065",
  // URL de la aplicación web de Google Apps Script conectada a Google Sheets (propuesta). Si tiene valor, "Enviar mis respuestas" guarda una fila en la planilla y envía copia al correo.
  urlGoogleSheets: "https://script.google.com/macros/s/AKfycbz9hUAnbbQu-QtzIkvT8BPsyoVGw00MwXeqBLPNLDcTAJ_I7OLSUj3wWchbUnXkbQE9Zg/exec",
  // Logo del título por idioma.
  logoTituloPorIdioma: {
    es: "media/bienvenida/titulo.png",
    en: "media/bienvenida/titulo-en.png",
    pt: "media/bienvenida/titulo-pt.png",
    de: "media/bienvenida/titulo-de.png",
    sv: "media/bienvenida/titulo-sv.png",
  },
  // Idiomas que muestran la franja de subtítulos arriba de la escena (vacío porque es, en y pt ya tienen audios propios).
  idiomasConSubtitulos: [],
  // Candado para ver resultados al final (propuesta): una operación al azar de esta lista.
  // Difícil para un niño de 7 años y fácil de calcular de cabeza para un adulto. Usar × o ÷ con resultado entero.
  operacionesCandado: ["12 × 10", "120 ÷ 10", "25 × 4", "15 × 6", "11 × 11", "90 ÷ 3", "14 × 5", "200 ÷ 4"],
  msTrasVoz: 450,           // una imagen de escena pasa a la siguiente este tiempo después de que termina su voz (propuesta)
  msEscenaSinVoz: 1600,     // una imagen de escena sin voz se muestra este tiempo (propuesta)
  // Pantalla final: imagen de despedida. Si el archivo no existe, se usa la provisional.
  imagenCierre: "media/cierre/puki-y-tuki-se-despiden.png",
  imagenCierreProvisional: "media/provisional/INICIO-1_inicio-infantil.webp",
  vozCierre: { clave: "C5-09_1", audio: "media/audio/vo_C5-09.mp3" },  // voz en off de la pantalla final
  sonidoConfirmar: "media/audio/pop_confirmar.wav",          // pop suave al confirmar respuesta con la flecha (propuesta)
  // Escenas del guion que la app no muestra. C4-11 repetía a Tuki caminando triste antes de la voz en off de C4-12 (15-12); C5-04 repetía antes de C5-05 (15-12); C5-09 repetía la pantalla final (28-11).
  escenasOmitidas: ["C4-11", "C5-04", "C5-09"],
  fundidoEscenasMs: 400,     // fundido entre una escena y la siguiente (propuesta)
  transicionMs: 500,         // fundido entre la escena y los clips
  caracteresPorSegundo: 13,  // para estimar la duración de una voz provisional
};
