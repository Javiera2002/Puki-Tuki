# Acuerdos para la especificación

Registro de cómo se tomaron las decisiones. Si algo difiere, vale
`specs/002-aplicacion-completa/spec.md`. Lo marcado como **propuesta** todavía no está aprobado.

## Alcance

- Primero se especifica con Spec Kit TODA la aplicación y después se programa. El
  capítulo 1 puede ser la primera parte que se programe, pero no limita la especificación.
- Javiera diseña la página inicial y la final.
- Los videos y audios son parte del proyecto. Quien usa la aplicación no carga archivos.
- La información de la partida se guarda y se descarga en JSON.
- El guion oficial `contenido/guion.md` manda sobre los demás materiales:
  textos de las preguntas, qué personaje tiene la dificultad y en qué orden se nombran.

## Preguntas y clips (09-11-2026)

- En cada pregunta hay dos videos grandes a la vez, uno por personaje, en bucle mientras
  se elige. Muestran las acciones de cada personaje en esa parte del guion.
- Se turna qué personaje tiene la dificultad y cuál se nombra primero, para evitar
  sesgos de respuesta. Se respeta lo que dice el guion en cada pregunta.
- Puki va siempre a la izquierda y Tuki a la derecha.
- Transición a la pregunta: la última imagen de la escena se queda quieta y se funde en medio
  segundo con los dos clips; luego barra, flecha y pregunta. Al confirmar, fundido de vuelta.
- Los clips van sin sonido. Si el niño toca un clip, se vuelve a escuchar lo que dice el
  guion de ese personaje. Si después se ve que hace falta más voz, se cambia.

## Barra (09-11-2026)

- Se mueve libre (sin pasos) y parte en el centro.
- El centro es una zona pequeña: justo el centro y un margen chico. Fuera de esa zona ya
  indica un lado. Las zonas de los extremos son más grandes.
- El centro elegido significa «no me pasa como a ninguno». La introducción del guion lo dice:
  «Si no te pasa como a ninguno de los dos, toca el medio de la barra». Es distinto de «sin respuesta».
- Si la barra nunca se tocó, la flecha no hace nada y la pregunta se repite.
- Se destaca suavemente al personaje hacia el que se acerca la barra. Colores graduales del
  verde de Puki al naranjo de Tuki (hoja de ruta).
- Puntaje (opción 2): lado sin dificultad y centro = 0; lado con dificultad hasta la mitad = 1;
  más allá = 2. Se suma por subescala. Es una hipótesis de diseño.

## Espera y repetición (09-11-2026)

- Tras cada pregunta se esperan 40 segundos. No hay fuente que respalde otro tiempo; queda
  como parámetro ajustable.
- La pregunta se repite una vez. Si sigue sin respuesta, queda «sin respuesta» y el cuento
  continúa. No se elige un personaje ni el centro automáticamente.
- No se deduce la causa de una omisión.
- Las preguntas ocurren cuando ocurren: no se vuelve a preguntar una pregunta anterior.
  Una elección sin confirmar no se guarda como respuesta.
- La duración total no se limita por ahora. Si queda muy largo, se ajusta al final.
- En la práctica de las frutas, si no responde, la práctica se repite. No se avanza al
  cuento sin responderla.

## Partidas, pausa y retomar (09-11-2026)

- Partida = cada vez que se juega el cuento. Cada partida tiene su propio código, porque una
  misma persona puede jugar varias veces.
- Al entrar se ofrece continuar la última partida o empezar una nueva, como en una película.
  Solo se retoma la última. Empezar una nueva no borra las anteriores.
- Todas las partidas se guardan, también las incompletas.
- Pausa automática si la tablet se bloquea, se cambia de aplicación o se sale de la pestaña.
- El menú de pausa ofrece: continuar, sonido, dejar la partida en pausa y volver al inicio,
  y terminar la partida.

## Informe adulto (09-11-2026)

- Grupos como en los instrumentos originales: SDQ síntomas emocionales (3, 8, 13, 16, 24),
  SDQ problemas con compañeros (6, 11, 14, 19, 23) y aparte los contenidos extra del PSC-17
  (autocrítica, desesperanza, menor disfrute).
- El informe muestra puntaje por grupo y una tabla por pregunta, sin frases redactadas ni IA.
- El SDQ va primero. Las preguntas 7 (SDQ 13) y 13 (SDQ 8) se ubican en su ítem del SDQ;
  su correspondencia con el PSC se registra igual.

## Idiomas y revisión (09-11-2026)

- Los otros idiomas son para profesionales que revisan desde otros países. El audio queda
  en español. El texto traducido va en una franja blanca con letra negra arriba de la escena,
  sin tapar la imagen.
- La bienvenida del adulto se ve como un juego infantil colorido, con Puki y Tuki a un lado.
- Idea para revisar: velocidad ×2 y elegir un capítulo para verlo.
- La introducción dice «No hay respuestas buenas ni malas».
- La práctica con respuesta correcta (perro y hormiga) se verá más adelante.

## Despedida (09-11-2026)

- Termina en la sala, porque de pre-kínder a segundo básico las familias suelen ir a buscar
  a los niños a la sala. La despedida dice «Ahora pásale la tablet al adulto que está contigo».
- Las frases del centro, «no hay respuestas buenas ni malas» y la despedida las escribió la IA
  en el guion a pedido de Javiera el 09-11; ella las revisa.

## Antecedentes

- La demostración del capítulo 1 (`specs/001-recorrido-capitulos/` y `_demo_001/`) se
  programó antes de tiempo. Sus pantallas, tiempos y pruebas no son decisiones aprobadas ni base obligatoria.
- El prototipo anterior «Puki en el patio», guardado fuera de esta carpeta, es otro
  diseño. Se consulta como antecedente; sus tiempos y su elección automática de una opción
  no se trasladan.
- La constitución 1.1.0 es una primera redacción; Javiera está revisando su alcance.

## Integración visual (13-11-2026)

Javiera pidió integrar los recursos de «11_ Pantalla desicion» y tomar su imagen adjunta
como referencia del panel de pausa. Eligió el fondo crema con formas de colores.
La implementación y la propuesta pendiente para la mano están descritas en la spec,
sección «Recursos visuales de decisión y pausa». No se cambia el guion ni el puntaje.

## Pantalla de cierre y candado (25-11-2026)

- Al terminar el cuento el niño ve una pantalla de cierre, no el informe. Javiera pidió (26-11)
  que no tenga texto: imagen de Puki y Tuki despidiéndose y la voz en off de C5-09. La imagen
  definitiva la genera Codex; se copia a `media/cierre/puki-y-tuki-se-despiden.png`.
- El candado usa el fondo, el panel y los botones de la pausa (pedido de Javiera, 26-11). El niño no debe
  poder ver los resultados, y los niños no usan los botones de adulto.
- Por ahora no se usan dos dispositivos (uno para el niño y otro para el adulto): todo
  ocurre en la misma tablet.
- **Propuesta**: candado con una multiplicación o división (por ejemplo 12 × 10 o 120 ÷ 10),
  elegida al azar de una lista corta en `config.js`. Es difícil para un niño de 4 a 7 años y
  fácil de calcular de cabeza para un adulto. Javiera decide si se mantiene y qué
  operaciones usa.
- **Propuesta**: «Terminar partida» en la pausa y el final de un capítulo en modo revisión
  llevan a la misma pantalla de cierre, para que ningún camino abra el informe sin candado.
- «Partidas guardadas» en la bienvenida sigue protegida solo por mantener presionado 3 s.
- Limitación para la discusión de la tesis: un niño muy avanzado podría resolver la
  operación. No es el público objetivo y no se busca resolverlo.

## Ritmo de las escenas (03-12-2026)

- **Propuesta**: una escena con imagen pasa `450 ms` después de que termina su voz (`msTrasVoz`), y
  `1600 ms` si no tiene voz (`msEscenaSinVoz`). Los videos siguen hasta su final; los tiempos se
  revisarán de nuevo cuando estén los videos definitivos. Los tiempos están en `config.js`.

## Modo profesional (28-11-2026)

- Javiera eligió que los profesionales respondan en Microsoft Forms (lo aprobado por el comité)
  y usen la app solo para mirar (opción 3 de `../propuesta_modo_revision_profesionales.md`).
  Falta confirmarlo con el profe.
- **Propuesta**: con `?modo=profesional` la app abre un menú con la Introducción y las 13 preguntas. Cada botón
  muestra las escenas desde la pregunta anterior del mismo capítulo y la pregunta, y vuelve al
  menú. No guarda partidas. La pausa ofrece volver al menú, sin «Terminar partida».
- La bienvenida tiene un solo botón, «Revisión (profesionales)», que abre una pantalla con dos partes
  (pedido de Javiera, 28-11): «Ver una pregunta» (el menú de arriba) y «Ver un capítulo completo»
  (queda guardado como partida de revisión y termina en la pantalla final). Abajo, la velocidad y
  «Volver a la bienvenida».
- Se apaga con `modoProfesional: false` en `config.js` (desaparecen el botón y la pantalla).

## Pantalla final (28-11-2026)

- La imagen de despedida va nítida a pantalla completa en todos los finales (historia completa,
  «Terminar partida» y fin de un capítulo en revisión), con la voz de C5-09.
- La escena C5-09 no se muestra en la historia (`escenasOmitidas` en `config.js`), porque repetía la
  misma voz justo antes de la pantalla final.

## Voces de los personajes (28-11-2026)

- Provisionales, generadas con Google AI Studio (Gemini TTS) mientras no haya otras (pedido de Javiera:
  «me gusta por mientras»). Voz infantil que no se note si es niño o niña.
  Puki: Leda. Tuki: Zephyr. Profesora: Veda. Compañeros: Laomedeia (una sola voz para todos).
- Archivos en `media/audio/voces/<clave>.mp3`; los WAV originales en `../voces/personajes_wav/`.
  El generador los usa si existen; si falta uno, se lee con la voz del navegador.
- C1-02 («¡Buenos días!») sigue con el sonido de su video. C4-27 («Vamos, Tuki.») usa por ahora el
  audio de C2-11 («¡Vamos, Tuki!») porque se acabó la cuota diaria de AI Studio.
- Pueden reemplazarse por voces grabadas por niños: basta poner el MP3 con el mismo nombre y
  volver a correr el generador.

## Subtítulos (28-11-2026)

- Borradores en portugués de Brasil e inglés (`contenido/subtitulos/pt.js` y `en.js`), por revisar por
  hablantes. La pantalla de revisión tiene su propio selector de subtítulos.
- Con subtítulos, la franja de arriba siempre ocupa su lugar y la escena se achica para no quedar tapada.
- Cada subtítulo va del color de quien habla (pedido de Javiera): Puki lila, Tuki naranjo, profesora
  verde, compañeros azul, narradora gris oscuro.

## Revisión: preguntas vistas (28-11-2026)

- **Propuesta** (idea de Javiera, a partir de lo que pidió el profe): al terminar cada pregunta en
  «Ver y evaluar una pregunta» aparece una ficha con las 4 frases de la sección 5 del cuestionario
  (de 1 a 5) y un comentario. Las respondidas quedan en verde con ✓. «Mis respuestas» las muestra
  todas en el orden del formulario, para pasarlas al Forms. Se guardan en el navegador (localStorage).
  «Borrar mis respuestas» las borra.
- 13 tomas con acercamiento o alejamiento lento (`media/escenas/`), hechas por Antigravity con FFmpeg
  desde las imágenes con Puki lila. Los videos originales de Flow siguen en `../tomas/videos/`.

## Evaluación de especialistas e idioma completo de la app (01-12-2026)

- **Propuesta**: la pantalla de revisión se titula "Evaluación de especialistas" (en inglés "Specialist
  review" y en portugués "Avaliação de especialistas"). En la ficha de evaluación de cada pregunta,
  debajo del título se muestran el contenido, el ítem de referencia (`SDQ` / `PSC-17`) y el grupo
  (en la introducción, "Práctica (sin puntaje)"), seguidos de un bloque desplegable "Transcripción"
  con todo el texto en orden de esa parte (narradora, personajes con su nombre y la pregunta final),
  tomado de `contenido/historia.js` y `contenido/subtitulos/` según el idioma elegido, visible mientras
  se responde. La escala muestra sus extremos (1 y 5) arriba de las opciones numeradas.
- **Propuesta**: en el menú de evaluación, el botón "Resultados" va en la grilla al lado de "Pregunta 13"
  y muestra el informe de `src/pantallas/informe.js` con datos de ejemplo (por ahora; pendiente definir
  si mostrará respuestas de prueba) y, al final, una ficha corta con 2 frases de 1 a 5 (comprensibilidad
  clínica y utilidad para el tamizaje) y comentario opcional. Se guarda en `localStorage` junto con las
  otras fichas y aparece en "Mis respuestas" como "Resultados".
- **Propuesta**: en `src/pantallas/informe.js`, las tablas "Sin respuesta y fallas técnicas" y "Preguntas
  no presentadas" incluyen la columna "Ítem" (`N.º | Contenido | Ítem | Estado`), igual que la tabla de
  respuestas. La explicación del puntaje exploratorio (hipótesis de diseño basada en la escala 0-1-2 del
  SDQ y PSC-17) se muestra en tres tarjetas (0, 1 y 2) dentro de la ficha "Evaluación de resultados"
  al pie del informe de ejemplo.
- **Propuesta**: al final de "Mis respuestas", el botón "Copiar respuestas" copia al portapapeles todas
  las respuestas ordenadas (para pegarlas en correo o formulario), y el botón "Enviar mis respuestas"
  envía todas las respuestas de forma directa y anónima vía Web3Forms (`claveWeb3Forms` en `config.js`)
  hacia `prototipo.autorreporte@gmail.com` sin abrir ninguna app de correo (y si `claveWeb3Forms` está
  vacía, usa `mailto:` hacia `correoRevision` como respaldo).
- **Propuesta**: el selector de idioma (`Español`, `Português`, `English`, tanto en la bienvenida como
  en "Evaluación de especialistas") cambia el idioma de toda la aplicación (bienvenida, pausa, despedida
  y candado, partidas guardadas, avisos, evaluación de especialistas, fichas, transcripción, "Mis
  respuestas" y "Resultados") usando `contenido/textos_revision.js` (`es`, `en`, `pt`), y activa los
  subtítulos del cuento en inglés o portugués. Las voces siguen en español. El logo del título se
  configura por idioma en `logoTituloPorIdioma` en `config.js` (actualmente `media/bienvenida/titulo.png`).
  Los selectores de la pantalla de evaluación muestran una flecha visible en `#5a3d73`.

## Cambios de la revisión de Javiera (01-12-2026)

- C5-03: Tuki piensa "¿Y si se me queda algo en la sala?". C5-02 tiene voz en off de contexto
  (propuesta): "Ya es hora de volver a casa. Varios niños ya se fueron, pero las familias de Puki y Tuki
  todavía no llegan."
- Voces nuevas: narradora de C2-07 (decía "Puchi") y C5-02; Tuki en C5-03; profesora "¡Buenos días!"
  (C1-02) y compañero "Vamos, Tuki." (C4-27).
- Pregunta 3 más acercada; pantalla final con la imagen completa (se ven las patitas); C4-18 con menos color.
- Lista completa y prompts para Gemini (interfaz) y ChatGPT (imágenes) en
  `../../05_prompts/2026-12-01_prototipo_cambios_revision_javiera.md`.

## Botón de pausa y saludo en la pantalla de play (01-12-2026)

- **Propuesta**: el botón de pausa es más compacto (`36` a `42 px`) en la esquina superior derecha
  (`top: 10px`, `right: 12px`), con franja superior reservada en escenas (`58 px`), clips de preguntas
  (`58 px`) y margen lateral de `68 px` en la franja de subtítulos (`min-height: 60px`), para no tapar
  escenas, clips ni subtítulos en tablet (`1024x768`) ni en pantalla ancha (`1366x640`).
- **Propuesta**: en la pantalla de play (`src/pantallas/inicio.js`), sobre la ilustración de Puki y Tuki
  saludando (`media/inicio/aula-inicio.png`), se muestra un globo animado de saludo ("¡Hola!" en español,
  "Hi!" en inglés, "Olá!" en portugués, definido en `contenido/textos_revision.js`), sin agregar
  imágenes nuevas.
- **Propuesta**: al confirmar una respuesta tocando la flecha morada (`src/pantallas/pregunta.js`), se
  reproduce un efecto de sonido breve y suave (`media/audio/pop_confirmar.wav`, configurado en
  `sonidoConfirmar` en `config.js`) que respeta el silencio de la pausa y no bloquea la transición.

## Pendientes e ideas por definir (03-12-2026)

Lista de mejoras conversadas con Javiera para revisar e incorporar en `specs/002-aplicacion-completa/spec.md`
cuando se aprueben (todas quedan como **propuesta**):

- **Correo y planilla de recepción de "Evaluación de especialistas"**: conectada la URL de Google Apps Script (`urlGoogleSheets` en `config.js`) a la planilla privada de Google Sheets de `prototipo.autorreporte@gmail.com`; cada envío guarda una fila con columnas numéricas y manda copia por correo desde Google (ideal para la meta de 60 especialistas), manteniendo "Copiar respuestas" como respaldo.
- **Estado "Enviado" persistente en "Mis respuestas"**: al enviar correctamente, se guarda la fecha/hora del último envío en `localStorage` para que al volver a "Mis respuestas" siga visible "Respuestas enviadas ✓ (fecha)" y el botón muestre "Enviar otra respuesta" (se limpia solo si se borran las respuestas).
- **Mejoras UX de "Evaluación de especialistas" (ajustadas con Javiera, 04-12-2026)**:
  1. Botón "Guardar y ver siguiente" en las fichas abiertas desde el menú (y "Guardar e ir a Mis respuestas" en "Resultados"), sin flecha Unicode; manteniendo "Guardar" de vuelta a "Mis respuestas" cuando se edita desde allí. Pendiente evaluar íconos propios redondeados para estos botones si se agregan más adelante.
  2. Aviso suave de confirmación (en dos toques, no bloqueante) cuando se intenta enviar con partes sin responder ("Lleva X de 15 partes respondidas. Toque el botón de nuevo si desea enviarlas así." y botón "Enviar de todas formas").
  3. Menú limpio sin caja de bienvenida extra ni campos de perfil (para no saturar la pantalla ni repetir preguntas que ya van en el Google Forms, y evitar scroll en computadores antiguos o pantallas chicas). Botones de la grilla en una sola línea (`white-space: nowrap`) para que `✓ Introducción` no descuadre la primera fila.
  4. **Código anónimo y procedimiento de cierre para vincular la app con Microsoft Forms (aprobado por Javiera y el profesor guía, 09-12-2026)**: la app genera automáticamente un código corto sin caracteres confusos (ej. `PT-4K7M`) guardado en `localStorage`, lo incluye como columna `Codigo` en Google Sheets, en el asunto y cuerpo del correo y en "Copiar respuestas", y muestra en "Mis respuestas" la explicación del envío anónimo (`prototipo.autorreporte@gmail.com`) junto con la tarjeta del código, el botón "Copiar código" y las instrucciones para volver al Microsoft Forms (en ES, EN y PT-BR).
- **Botón "Guardar" desde "Mis respuestas"**: cuando una ficha (pregunta o "Resultados") se abre desde "Mis respuestas" ("Responder" o "Editar"), el botón verde dice "Guardar" y vuelve directo a "Mis respuestas" (igual que "Volver sin guardar"); si se entra desde el menú principal, dice "Guardar y volver al menú" y vuelve al menú.
- **Tiempos de videos definitivos**: ya se acortaron `msTrasVoz` (`450 ms`) y `msEscenaSinVoz` (`1600 ms`) en `config.js`; cuando estén los videos definitivos se ajustarán los tiempos finales.
- **Ruidos de fondo y efectos puntuales (SFX)**: **Descartados los audios de ambiente generados en Python (03-12-2026)** por decisión de Javiera, porque sonaban mal. Se eliminó la carpeta vacía `media/audio/ambiente/` de la app. Si más adelante se suman efectos puntuales, deben provenir de bancos reales libres de derechos o grabaciones adecuadas, no generados sintéticamente en Python.
- **Resultados en "Evaluación de especialistas"**: pendiente definir si se mantiene con datos de ejemplo
  o si alterna con las respuestas de prueba del especialista; pendiente también decidir si se agrega una
  3.ª pregunta sobre el criterio de puntaje 0-1-2.
- **Traducciones del guion (archivo Word)**: pendiente revisar las traducciones al inglés y al portugués evaluando que conserven el contexto y el sentido clínico-infantil (más que una traducción literal).
- **Logos del título en inglés y portugués**: ya generados e integrados (`media/bienvenida/titulo-en.png` y `media/bienvenida/titulo-pt.png`, 1200×429 fondo transparente) y conectados en `logoTituloPorIdioma` en `config.js`.
- **Imágenes WebP, precarga y ajustes visuales (07-12 a 09-12-2026)**:
  - `C4-26.webp` actualizada desde la versión corregida sin pasto atrás (`03_prototipo/tomas/imagenes/06_cap4/C4-26_le-pasa-seguido.png`).
  - `R03-P.webp` y `R03-T.webp` actualizadas con encuadre de cuerpo completo sin exceso de zoom (`R03-P_v1.png` y `R03-T_v1.png`).
  - Las 11 imágenes `.png` pesadas de Introducción y Capítulo 1 (`I-03`, `I-04`, `C1-03` a `C1-12`, `R01-P`, `R01-T`) se convirtieron a `.webp` 1280×720 (`17,5 MB` → `0,91 MB`) y se conectaron en `contenido/medios_listos.js`.
  - **Propuesta**: precarga ligera en segundo plano de los próximos 3 pasos (imágenes, videos, burbujas y audios) en `src/motor/medios.js` y `src/motor/recorrido.js` para evitar pausas entre escenas.
  - **Propuesta**: `BURBUJAS_CLIPS` (`contenido/medios_listos.js` y `src/pantallas/pregunta.js`) acepta posición y tamaño por pregunta; se acercaron y agrandaron las burbujas de `R10-T` y `R11-P` hacia cada personaje.
- **Barra continua, margen central ±10 y modo celular (10-12-2026)**:
  - **Decisión de Javiera**: se reemplazó `media/decision/barra-recortada.png` por `barra-recortada_limpia_v2.png` (degradado continuo sin 3 divisiones por lado, acorde a 1 hasta el 50 % y 2 sobre el 50 %) y se amplió `margenCentro` en `config.js` de `±5` a **`±10`** (de -10 a +10 vale 0 / centro) para facilitar el toque en niños de 4 a 7 años con motricidad fina en desarrollo.
  - **Modo celular responsivo (`estilos/app.css`)**: se retiró el bloqueo de pantalla vertical (`.aviso-orientacion`) y se agregaron estilos adaptables para celular vertical (`<= 760 px`) y horizontal (`<= 500 px` de alto) sin alterar tablet ni computador: bienvenida/menú en columna única con grilla de 2 columnas, Puki y Tuki asomados en el borde superior del panel, fichas con botones 1–5 en fila completa, y preguntas manteniendo Puki a la izquierda y Tuki a la derecha con la barra a ancho completo y la flecha debajo.
- **"Partidas guardadas" con clic normal y candado al salir de la pausa (11-12 a 13-12-2026)**: por decisión de Javiera, el botón "Partidas guardadas" en la bienvenida abre con un clic normal (sin esperar 3 segundos) y "Dejar en pausa y volver al inicio" en el menú de pausa pide el candado matemático en partidas de niños (no en modo especialistas), para que el niño no salga nunca de la zona infantil.
- **Pantalla de play sin texto (13-12-2026)**: por decisión de Javiera, se retiró el globo "¡Hola!" de `src/pantallas/inicio.js` (los niños de 4 a 7 años no leen y Puki y Tuki ya saludan en la ilustración).
- **Escena `C3-05` con dos momentos (aprobado por Javiera, 04-12-2026)**: `media/escenas/C3-05.mp4` muestra primero a Tuki cortando la llamada en el plátano (1,6 s) y enseguida a Tuki y la profesora riéndose juntos (2,0 s), sin sonido, registrado en `VIDEOS_LISTOS`.
- **Escenas `C4-04`, `C4-05` y Pregunta 8 (aprobado por Javiera, 06-12-2026)**: en el cuento, tanto `C4-04` como `C4-05` muestran `C4-05.webp` (así Tuki no desaparece entre `C4-03` y `C4-05`); en la Pregunta 8, `R08-P.webp` usa el recorte con zoom de `C4-04` (Puki solo mirando al grupo de 4 compañeros) y `P08-T.webp` usa el recorte con zoom de `C4-05` (Tuki con los mismos 4 compañeros llamándolo). Respaldos en `03_prototipo/historial/2026-12-06_C4-04_C4-05/` y `03_prototipo/historial/2026-12-06_pregunta8_zoom/`.
- **Escena `C4-07` y `R09-P` (aprobado por Javiera, 06-12-2026)**: reemplazada `C4-07.webp` (desde `C4-07_v2.png`) con el árbol del corredor coincidiendo con `C4-06`, con respaldo en `03_prototipo/historial/2026-12-06_C4-07/`.
- **Voces al 1,2 (aprobado por Javiera, 04-12-2026)**: Javiera confirmó que las voces se escuchan bien.
- **Nombres de columnas de Google Sheets (aprobado por Javiera, 04-12-2026)**: se mantienen los códigos cortos (`Intro_F1`, `P1_F1`… `Resultados_F1`) con su hoja `Leyenda`.
- **Voces por idioma con respaldo en español (09-12-2026)**: en `src/motor/medios.js` y `src/main.js`, al seleccionar inglés (`en`) o portugués (`pt`) la app reproduce primero los audios en `media/audio/<idioma>/` (`vo_*.mp3` y `voces/*.mp3`) y, si falta algún archivo, usa automáticamente el audio en español como respaldo sin mostrar error ni registrar falla técnica. Los prompts y notas de contexto por escena están documentados en `../voces/prompts_en_pt.md` y el generador en `../voces/generar_voces_idioma.py` (respaldos WAV en `../voces/<idioma>_wav/`).
- **Selector Niño / Niña para audios con género en español y portugués (14-12-2026)**: por pedido de Javiera, cuando el idioma activo es español (`Niño` / `Niña`) o portugués (`Menino` / `Menina`), se muestra un botón de selección en la bienvenida y en "Evaluación de especialistas" (en inglés se oculta porque el idioma es neutro). Al elegir niña, `src/motor/medios.js` reproduce `media/audio/es_f/` en las preguntas con flexión de género (`vo_R01`, `vo_R03`, `vo_R04`, `vo_R07`) y busca `media/audio/pt_f/` en portugués con respaldo automático a `pt/` y español; además el género elegido (`m` o `f`) se guarda en la partida (`src/datos/partida.js`).
- **Subtítulos desactivados y velocidad por idioma (15-12-2026)**: por pedido de Javiera, al contar con los audios completos en español, inglés (`media/audio/en/`) y portugués (`media/audio/pt/` y `pt_f/`), se dejó `idiomasConSubtitulos: []` en `config.js` (sin franja de subtítulos arriba en ningún idioma, manteniendo la transcripción desplegable en "Evaluación de especialistas"). Además se configuró `velocidadVocesPorIdioma` (`es: 1.2`, `en: 1`, `pt: 1`) para que las voces en inglés y portugués suenen a su velocidad real de grabación sin acelerarse.
- **Informe clínico mejorado y apartado "Referencia de ítems (SDQ / PSC-17)" (15-12-2026)**: por decisión de Javiera, en `src/pantallas/informe.js` y `src/datos/puntaje.js`:
  - En la sección **Puntaje** se agregó una tarjeta destacada de **Puntaje total de dificultades** (`X / 26`, con recuento de ítems con dificultad) arriba de las 3 tarjetas de grupo y una fila de **Total** al pie de la tabla (sin repetir la nota exploratoria cuando ya aparece en la ficha de evaluación, y sin recuento de elecciones por personaje).
  - La columna **Resultado** colorea los óvalos según sentido clínico: rojo suave ("Con dificultad"), verde suave ("Sin dificultad") y lila suave ("No me pasa como a ninguno"), manteniendo el personaje y porcentaje en "Posición en barra".
  - La columna **Contenido** muestra el texto original de los ítems del SDQ/PSC-17 en ES, EN y PT (tomado de `Hoja_referencia_items_SDQ_PSC17.docx`) más un botón `i` que despliega `Pregunta:` y `Grupo:` (y el tercer grupo se titula "Contenido PSC-17").
  - Se creó el apartado traducible `src/pantallas/referencia_items.js` (accesible desde el Informe y desde "Evaluación de especialistas" mientras `modoProfesional: true`) con las dos tablas de ítems originales de `Hoja_referencia_items_SDQ_PSC17.docx` (10 ítems del SDQ autorreporte + 5 ítems del PSC-17-Y internalizante), sus escalas originales, las 2 fuentes originales verificadas con DOI (Goodman, 1997; Ramírez et al., 2023) y botón "Imprimir / Guardar PDF".
- **Jerarquía visual y pulido en celular vertical/horizontal (16-12-2026)**: a partir de las pruebas reales de Javiera en iPhone:
  - Título "Partidas guardadas" sin referencia a "tablet" ni "dispositivo" en los 3 idiomas.
  - Jerarquía clara en fichas de evaluación (etiqueta de parte arriba y cita del cuento más liviana debajo), bajadas más suaves que los títulos, línea divisoria antes de los ajustes en "Evaluación de especialistas", "Referencia de ítems" como enlace discreto y "Volver a la bienvenida" como botón con ícono de casa.
  - En celular: más aire entre secciones, menú de pausa sin recortar las orejas de Puki/Tuki (vertical y horizontal), mano de práctica ajustada sin tapar la flecha, y en horizontal zona libre para el botón de pausa sin tapar el clip de Tuki ni superponer la barra con los clips.
- **Efectos de sonido puntuales por escena (15-12-2026)**: **Propuesta** conectada por pedido de Javiera con 9 archivos en `media/audio/sfx/` (8 generados con ElevenLabs Sound Effects desde `../voces/generar_sonidos_elevenlabs.py` y `cuerda_del_video.mp3` extraído del video original de Google Flow) y configurados en `SONIDOS_ESCENAS` (`contenido/medios_listos.js`) para `I-01`, `C1-03`, `C1-06`, `C2-01`, `C2-20`, `C3-05`, `C4-10`, `C4-18`, `C4-25` y `C5-08`. Se reproducen a volumen suave respetando silencio, pausa y salida de escena (`src/motor/medios.js`, `src/pantallas/escena.js`), precargándose en segundo plano (`src/motor/recorrido.js`) sin alterar el idioma (universales para es/en/pt). Volúmenes y tiempos quedan ajustables tras revisión de Javiera.
- **Videos del capítulo 4 y retiro de los zooms (26-12-2026)**: por pedido de Javiera se integraron `C3-10`, `C4-07`, `C4-15`, `C4-17`, `C4-21` a `C4-24` y `C4-29`, y la app no usa videos de zoom (`C2-06`, `C2-15`, `C2-16`, `C2-21` y `C3-11` muestran su imagen fija). **Propuesta**: `C4-18` es un recorte provisional de `C4-21`; `R07-P`, `R07-T` y `R10-P` reutilizan los videos de `C3-09`, `C3-08` y `C4-10`; se ajustó la saturación de `C4-17` a `C4-21` y `C4-25` para acercarla a `C4-16`. Versión `?v=100`. Respaldo en `03_prototipo/historial/2026-12-26_antes_integrar_cap4/`.
- **Ritmo, parpadeo y acercamientos (26-12-2026)**: por pedido de Javiera se acortaron los videos largos (entre ellos `C2-01` y `C4-15`, que termina antes de que el compañero se gire a contar) y se calzó la voz con la boca en `C1-02`, `C1-04`, `C1-05`, `C1-09`, `C2-18`, `C3-02` y `C5-07` (`RETRASO_VOCES`). Los cortes están en `../tomas/editar_videos.py`, que también quita los saltos de color dentro de cada video. Entre escenas, la anterior se queda hasta que la nueva ya se ve. **Propuesta**: en las 11 escenas de comparación la imagen se acerca al personaje que nombra la voz (`COMPARACIONES_ESCENAS`), junto con el borde de su color (pedido de Javiera); se usan sonidos sacados de los videos en `C2-02`, `C2-09`, `C2-12`, `C4-01`, `C4-07`, `C4-16`, `C4-17` y `C4-23`. Versión `?v=102`. Respaldo en `03_prototipo/historial/2026-12-26b_antes_recortes/`.
- **A buscar y Te encontré (26-12-2026)**: `C4-13` une 1,2 s del patio completo (Javiera pidió mostrarlo muy poco) y 3,3 s de la compañera de cerca. **Propuesta**: `C4-14` usa la imagen nueva con un acercamiento lento, provisional porque Flow bloquea el video. Los dos videos de Puki escondido no se usan: Javiera lo ve triste y debe verse preocupado. Versión `?v=103`. Respaldo en `03_prototipo/historial/2026-12-26c_antes_C4-13/`.
- **Tarjetas sacadas de videos del cuento (26-12-2026)**: **Propuesta**: `R03-P/T`, `R05-P/T`, `R08-P/T`, `R11-T` y `R12-T` son recortes de `C2-05`, `C2-17`, `C4-05`, `C4-22` y `C4-26` (`TARJETAS` en `../tomas/editar_videos.py`), sin gastar créditos. Versión `?v=104`. Respaldo en `03_prototipo/historial/2026-12-26d_antes_tarjetas/`.
- **Últimas escenas del cap. 2 y tarjetas de Puki (26-12-2026)**: se integraron `C2-06`, `C2-15` y `C2-16`. Por pedido de Javiera, en `R12-P` conversan en su lugar en vez de caminar, y `C4-18` se queda con la grabación que ya está. **Propuesta**: `R11-P` es un recorte de `C4-18`, `C3-11` usa una toma antigua de Flow y `C2-21` sigue el video de `C2-01` (provisional). Versión `?v=105`. Respaldo en `03_prototipo/historial/2026-12-26e_antes_cap2/`.
- **Escenas de dos tomas y última tarjeta (26-12-2026)**: por pedido de Javiera, `C4-12` y `C3-07` muestran primero a un personaje y después al otro con tomas distintas, y en `C3-07` conversan entre ellos (`UNIONES` en `../tomas/editar_videos.py`). El borde de color cambia junto con la toma (`corteMs`). Se integraron `R10-T` y `R12-P`; todas las tarjetas tienen video. Versión `?v=107`. Respaldo en `03_prototipo/historial/2026-12-26f_antes_uniones/`.
- **Cortes, fundidos y bucles (27-12-2026)**: por pedido de Javiera, `C1-03` termina antes de que se giren, `C4-07` dura 1,5 s, `C2-03` no tiene acercamiento y hay un fundido entre escenas. **Propuesta**: el fundido dura 0,4 s (`fundidoEscenasMs`), `C2-12` termina antes de que se mueva la cámara, `C4-14` une la imagen con la risa de `R09-T` y el sonido `risas_puki_tuki.mp3`, y diez tarjetas (`BUCLES` en `../tomas/editar_videos.py`) funden su final con su comienzo. Versión `?v=109`. Respaldo en `03_prototipo/historial/2026-12-27_antes_lista_revision/`.
- **Frase de cierre de `C4-27` (`?v=126`, 27-12-2026)**: por decisión de Javiera, `C4-27_1` se actualizó a "Tranquilo, Tuki. Vamos." en español (`es.js`, `guion.md`) y sus equivalentes en inglés ("It's okay, Tuki. Let's go."), portugués ("Calma, Tuki. Vamos."), alemán ("Alles gut, Tuki. Komm.") y sueco ("Det är lugnt, Tuki. Kom."), con audios nuevos en los 5 idiomas (respaldo del audio español anterior en `../voces/personajes_wav/C4-27_1_anterior_vamos.mp3`).
- **Logos de título y cartel de pausa en alemán y sueco (`?v=127`, 27-12-2026)**: por pedido de Javiera, se generaron con fondo transparente `media/bienvenida/titulo-de.png` ("Puki und Tuki / Ein Tag in der Schule"), `media/bienvenida/titulo-sv.png` ("Puki och Tuki / En dag i skolan") y `media/pausa/titulo-paus.png` ("Paus" para sueco; alemán ya usa "Pause"), conectados en `config.js` y `src/pantallas/pausa.js`.
- **Pregunta 9 nueva y títulos alegres en alemán y sueco (`?v=128`, 28-12-2026)**: por decisión de Javiera, se actualizó `R09_pregunta` en los 5 idiomas (`es.js`, `guion.md`, `en.js`, `pt.js`, `de.js`, `sv.js`) a la versión más cálida ("¿Tienes un buen amigo como Tuki, o juegas con otros niños, pero no tienes un buen amigo, como Puki?" y equivalentes) con sus 5 audios nuevos de `vo_R09.mp3` (respaldo español anterior en `../voces/personajes_wav/vo_R09_anterior_es.mp3`). Además, se regrabaron con tono alegre los 5 títulos de capítulo (`vo_C1-01` a `vo_C5-01`) en alemán y sueco.
- **Bucles individuales, chao del plátano y despedida (27-12-2026)**: se integraron los videos nuevos de Javiera en `R01-T`, `R03-P/T`, `R08-P/T`, `C3-04`, `C3-05` y `C5-08`. **Propuesta**: `C3-04` y `C3-05` mezclan el video nuevo con el anterior (la risa es la anterior, porque en la nueva se ve un diente), y `C2-21` sigue con el video de `C2-01`. Versión `?v=111`. Respaldo en `03_prototipo/historial/2026-12-27b_antes_videos_nuevos/`.
- **Tarjetas de las preguntas (`?v=117`, 27-12-2026)**: se integraron los videos nuevos de Javiera en `R01-P`, `R02-T`, `R04-P/T`, `R05-P/T`, `R06-P/T`, `R07-P/T`, `R08-P` (720p), `R10-P` y `R13-P/T`. Por pedido de Javiera, en `R02-P` Puki se toca la guata y la cabeza. **Propuesta**: `R02-P` es un recorte de `C1-11`, porque Flow bloquea el video; `R07-P` usa solo la parte triste y `R13-P` solo la parte serena. Respaldo en `03_prototipo/historial/2026-12-27c_antes_tarjetas_nuevas/`.
- **Acercamiento al personaje que nombra la voz (27-12-2026)**: por decisión de Javiera se mantiene en todas las escenas de comparación, junto con el borde de color. Es lo que más le gusta de estas escenas. Para que se vean más nítidas hay que mejorar el video, no quitar el acercamiento. Lista de revisión en `03_prototipo/tomas/REVISION_FLUIDEZ_2026-12-27.md`.
- **Salto de Tuki y videos en 1080p (`?v=125`, 27-12-2026)**: se integraron los videos nuevos de Javiera en `C2-12`, `C2-21`, `C3-10` y `C4-26` (los dos últimos en 1080p, lista `EN_1080` en `../tomas/editar_videos.py`). `R12-T` sale del `C4-26` nuevo. **Propuesta**: `C2-12` sigue hasta el acercamiento a Tuki para unirse con `C2-13`, y `C2-10`, `C4-18` y `C4-25` duran un poco más para que el gesto termine. Respaldo en `03_prototipo/historial/2026-12-27h_antes_salto_y_1080/`.

## Datos del niño y ficha (26-12 a 27-12-2026)

- **Implementado (aprobado por Javiera sobre `propuesta_G.html`, 27-12-2026)**:
  - Marco unificado del adulto (`src/pantallas/barra_adulto.js`, `bienvenida.js`, `informe.js`, `profesional.js`) con tipografía `Nunito`, íconos duotono centrados y 3 pestañas superiores (`Inicio` | `Niños y resultados` | `Evaluación especialistas`, apagándose la 3.ª con `modoProfesional: false`), más selector de idioma (`es`, `en`, `pt`, `de`, `sv`) y botón `Probar sonido`.
  - **Inicio**: columna izquierda a altura completa con Puki y Tuki; a la derecha, franja superior para retomar partida en pausa, tarjeta `Nueva partida` con grilla 2×2 sin etiquetas "(opcional)" (`Nombre o código`, `Edad` con `+ meses` opcionales al elegir año, `Curso`, `Niño / Niña`), inicio directo como *Prueba rápida* si se deja en blanco, y franja inferior de módulos (`Internalizante` activo; `Externalizante` y `Prosocial` próximos).
  - **Niños y resultados**: agrupación de sesiones por niño mostrando siempre su última aplicación y curso actual, bolitas de avance por capítulo (`1-2-3-4-5`), tarjetas verticales en celular, filtros por estado y curso, buscador, `Limpiar pruebas`, `Importar JSON`, `Exportar CSV` y eliminación con confirmación.
  - **Informe**: navegación integrada con `← Volver`, historial de aplicaciones por fecha conservando la edad y el curso de cada sesión, `+ Nueva partida con [Nombre]`, resumen visual con caja total (`/ 26`) y 3 barras moradas, tabla de las 13 preguntas con desplegable `i` (pregunta del cuento, posición en barra, segundos y repeticiones de audio), comparación opcional ítem a ítem (`0 / 1 / 2` con recordatorio en ítems inversos `SDQ 11` y `SDQ 14` + respaldo PDF/foto) para `Familia` y `Profesor/a`, observaciones autoguardadas e impresión limpia en 1 página (`#hoja-print`). El nombre, curso, observaciones y respaldo de adultos quedan fuera del JSON exportado (`FR-019`). Respaldo de la interfaz anterior en `03_prototipo/historial/2026-12-27_antes_panel_adulto/`.
  - **Ajustes tras prueba en vivo (`?v=113`, 27-12-2026)**:
    - **Evaluación especialistas (`src/pantallas/profesional.js` + `estilos/app.css`)**: corregidas las tipografías que crecían en unidades `cqi` dentro de `.ad-shell`; se mantiene intacta toda la lógica anterior (`Introducción`, `Pregunta 1..13`, `Resultados`, `Mis respuestas`, `Ver un capítulo completo`, velocidad y selector `Niño / Niña`) integrada en la nueva estética.
    - **Inicio y desplegable de `Curso` sin backend**: mayor presencia y proporción en pantallas grandes de escritorio (`1260 px`, centrado vertical suave en `Inicio`, controles e ilustración más amplios), indicación explícita de `5 capítulos · 13 preguntas` con pausa en cualquier momento (`❚❚`), y menú desplegable propio en el campo `Curso` con los cursos ya usados en `localStorage` (sin triángulo nativo de `<datalist>`).
    - **Hoja de respuesta de `Familia` y `Profesor/a` (`src/pantallas/informe.js`)**: separada en bloque SDQ (10 ítems) y bloque PSC-17 (3 ítems) con encabezados de categoría sobre `0 / 1 / 2` (`No es cierto / Un tanto cierto / Absol. cierto` e inversión visible en `SDQ 11` y `SDQ 14`; `Nunca / A veces / Muy seguido` en PSC-17), redacción original para padres/profesores y citas verificadas al pie (Goodman, 1997, 2005; Jellinek et al., 1988; Leiva et al., 2019), sin campo extra de comentarios de familia.
    - **Hoja de referencia (`src/pantallas/referencia_items.js`) e impresión PDF**: párrafos y tarjetas más espaciados en `Referencia de ítems`, fecha y hora de impresión/descarga agregadas en `#hoja-print`, corrección global `[hidden] { display: none !important; }` (oculta `Limpiar pruebas (0)`) y filtrado de `null` en `.replaceChildren(...)`.
  - **Mejoras de flujo y usabilidad de "Evaluación de especialistas" (`?v=115`, 27-12-2026)**:
    - Fuentes de padres y profesores plegables (`<details>`) en la hoja de respuesta de adultos, y botón `Compartir archivo` restringido solo a celulares y tablets táctiles (`src/datos/exportar.js`).
    - `Ver capítulo` en modo especialistas mantiene `this.profesional = true` (sin guardar partidas vacías ni pedir el candado matemático infantil al pausar).
    - Atajo directo `Evaluar pregunta →` durante la reproducción de una pregunta en modo especialistas (en la esquina superior izquierda y en el menú de Pausa) para saltar directo a la ficha cuando el especialista ya vio la historia.
    - `Guardar y ver siguiente` salta automáticamente las preguntas ya respondidas y, al completar la última pendiente, lleva directo a `Revisar y enviar respuestas`.
    - Tarjeta superior de envío y código anónimo (`PT-XXXX`) al inicio de `Mis respuestas` y también botón verde **`Enviar mis respuestas`** directo en el menú principal de `Evaluación de especialistas` junto a `Mis respuestas (X de 15)` (decisión de Javiera, `?v=116`), íconos SVG duotono en todos los botones y selectores de especialistas/fichas, texto del ítem original de referencia visible dentro de cada ficha, y soporte de idioma por URL (`?idioma=en`, `pt`, `de`, `sv`) persistido en `localStorage`.
- **Interfaz en alemán y sueco (27-12-2026)**: por pedido de Javiera, las pantallas se muestran en su propio idioma (`contenido/textos_revision_de_sv.js`, `?v=118`). **Propuesta**: textos hechos con IA, sin validar por hablantes nativos. Los ítems del SDQ y del PSC-17 no se traducen: el informe muestra el nombre corto y la hoja de referencia los muestra en inglés hasta copiar la versión oficial.
- **Ítems originales y sus fuentes (27-12-2026)**: por pedido de Javiera, los ítems del PSC se muestran en los cinco idiomas con su fuente (`?v=121`). En portugués vienen de la versión oficial de 35 ítems. En alemán (autorreporte) y sueco son una **traducción de trabajo** hecha con IA, sin validar, y la app lo dice. Los ítems del SDQ son el texto oficial de cada idioma, sin cambios, con © Robert Goodman (2005) y enlace a sdqinfo.org, por decisión de Javiera. El SDQ tiene derechos reservados: falta pedir permiso a Youthinmind antes de publicar la app con ellos. Documentos, enlaces y lista: `03_prototipo/instrumentos_oficiales/`.
- **Pie de ayuda (`?v=122`, 27-12-2026)**: por pedido de Javiera, las pantallas del adulto muestran abajo el correo del equipo por si algo falla. No aparece en el cuento.
- **Despedida después de la Pregunta 13 (`?v=129`, 28-12-2026)**: por pedido de Javiera, en la evaluación de especialistas la Pregunta 13 sigue hasta la despedida del cuento y después aparece la ficha. Los demás cierres de capítulo no se muestran ahí.
- **Mano guía en la flecha, protección de voz en preguntas y ajuste de ritmo de videos (`?v=128`, 28-12-2026)**: por pedido de Javiera:
  - **Mano sobre la flecha morada (`src/pantallas/pregunta.js`, `estilos/app.css`)**: al mover y soltar la barra de respuesta, aparece `mano.png` pulsando sobre el botón morado de continuar (`.mano-flecha`), para que el niño sepa que debe tocar la flecha tras elegir posición.
  - **Protección de voz de la pregunta (`src/pantallas/pregunta.js`)**: tocar las tarjetas de Puki o Tuki mientras la narradora lee la pregunta ya no interrumpe ni corta el audio de la pregunta.
  - **Videos ajustados sin Flow (`../tomas/editar_videos.py`, respaldo en `../historial/2026-12-28_antes_ajustes_ritmo/`)**: `C4-16` acelerado un 45 % (`2,92 s` → `2,00 s`); `C2-10` sincronizado y con cierre suave del gesto de hombros (`3,50 s` sin corte en el aire); y tomas de la profesora con margen completo para no cortar la frase ni el gesto (`C1-02` a `2,65 s` desde el bruto de Flow, `C2-02` a `4,08 s`, `C2-04` a `3,10 s`, `C3-04` con `2,35 s` completos de la profesora antes de Tuki, y `C5-07` a `5,25 s`). Prompts de Flow para `C4-14`, `C4-02..05` y `C4-06..08` en `05_prompts/2026-12-28_prototipo_prompts_cap4_fluidos.md`.
- **Saludo animado en la pantalla de play y nuevo video de la cuerda (`?v=135`, 29-12-2026)**: por pedido de Javiera, la pantalla de play muestra `media/inicio/saludan.mp4`, que se repite sin sonido; si el dispositivo no deja partir el video, queda la imagen `saludan.webp`. `C2-03` usa su video nuevo, en que Puki y Tuki siguen la cuerda con la mirada; se cortaron las dos partes en que quedaban quietos y dura lo que dura la voz. Respaldo en `../historial/2026-12-29b_antes_cuerda_e_inicio/`.
- **Modo en 2 partes con descanso, precarga de videos, correcciones de iOS Safari e integración de nuevos videos Cap. 4 (`?v=131`, 28-12-2026)**: por pedido de Javiera:
  - **Cuento completo | En 2 partes con descanso (`bienvenida.js`, `pausa.js`, `recorrido.js`, `main.js`, `partida.js`, 5 idiomas)**: al elegir "En 2 partes con descanso", al terminar el Cap. 3 (7 de 13 preguntas) se guarda la sesión `en_pausa` en `C4-01` y aparece una pantalla amable de descanso con "Guardar y seguir después" (con candado adulto) y "Seguir ahora con el recreo →".
  - **Precarga de videos (`medios.js`, `bienvenida.js`) y fluidez en iOS Safari**: botón "Precargar videos" en `Inicio` que descarga los videos a `Cache API` (`puki-tuki-medios-v131`) con barra de progreso y persistencia en el dispositivo; liberación explícita de decodificadores `<video>` (`liberarVideo`) al cambiar escena/pregunta, `webkit-playsinline` + atributo `muted`, sin cola de decodificadores inactivos en iOS, y corrección de `100dvh`, `safe-area-inset-*`, `background-attachment: scroll` y giro horizontal en iPhone Safari (`estilos/app.css`).
  - **Nuevos videos integrados de Cap. 4 (respaldo en `../historial/2026-12-28b_antes_nuevos_cap4/`)**: `C4-14` real (reemplaza provisional), `C4-02..C4-05` continuos desde toma 1080p, `C4-06` en 1080p, y `2026-12-28_C4-08_puki_solo.mp4` guardado en `lote_flow_2026-12-14/` para unir con la mitad de Tuki de `C4-08`.
