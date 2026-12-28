// Voces y videos. Una sola voz a la vez; cada reproducción se comprueba; un archivo final que no
// carga se reintenta una vez y luego se informa como falla técnica (research.md 4, 5, 13).
// Si el idioma activo es "en" o "pt", busca primero en media/audio/<idioma>/ y usa español como respaldo.
import { config } from "../../config.js?v=132";

const IDIOMAS_SOPORTADOS = new Set(["es", "en", "pt", "de", "sv"]);
const idiomaValido = (id) => (IDIOMAS_SOPORTADOS.has(id) ? id : "es");

let velocidad = 1;
let silencio = false;
let actual = null;        // voz en curso: { cortar, pausar, reanudar }
let enPausa = false;
let idiomaAudio = "es";
let generoAudio = "m";    // "m" = niño (por defecto), "f" = niña (solo aplica en es y pt)
const audiosFaltantes = new Set();
// Audios en español y portugués que tienen versión femenina (evita 404 en el resto).
const AUDIOS_GENERO_ES = new Set([
  "media/audio/vo_R01.mp3",
  "media/audio/vo_R03.mp3",
  "media/audio/vo_R04.mp3",
  "media/audio/vo_R07.mp3",
]);
const AUDIOS_GENERO_PT = new Set([
  "media/audio/vo_R01.mp3",
  "media/audio/vo_R03.mp3",
]);
const oyentes = { subtitulo: () => {}, bloqueo: async () => {} };

export function fijarVelocidad(v) { velocidad = v; }
export function velocidadBaseVoz(idioma = idiomaAudio) {
  const lang = idiomaValido(idioma);
  const porIdioma = config.velocidadVocesPorIdioma;
  if (porIdioma && typeof porIdioma[lang] === "number") return porIdioma[lang];
  return config.velocidadVoces || 1;
}
export function fijarIdiomaAudio(idioma) {
  idiomaAudio = idiomaValido(idioma);
}
export function idiomaAudioActual() { return idiomaAudio; }
export function fijarGeneroAudio(genero) {
  generoAudio = genero === "f" ? "f" : "m";
}
export function generoAudioActual() { return generoAudio; }

export function rutasAudio(src, idioma = idiomaAudio, genero = generoAudio) {
  if (!src || !src.startsWith("media/audio/") || src.startsWith("media/audio/sfx/")) return src ? [src] : [];
  const lang = idiomaValido(idioma);
  const esNina = genero === "f";
  const rutas = [];
  if (lang === "es") {
    if (esNina && AUDIOS_GENERO_ES.has(src)) {
      rutas.push(src.replace(/^media\/audio\//, "media/audio/es_f/"));
    }
    rutas.push(src);
    return rutas;
  }
  if (lang === "pt") {
    if (esNina && AUDIOS_GENERO_PT.has(src)) {
      rutas.push(src.replace(/^media\/audio\//, "media/audio/pt_f/"));
    }
    if (!src.startsWith("media/audio/pt/")) rutas.push(src.replace(/^media\/audio\//, "media/audio/pt/"));
    rutas.push(src);
    return [...new Set(rutas)];
  }
  // Inglés, alemán y sueco son neutros en género
  const prefijo = `media/audio/${lang}/`;
  if (!src.startsWith(prefijo)) rutas.push(src.replace(/^media\/audio\//, prefijo));
  rutas.push(src);
  return [...new Set(rutas)];
}

export function rutaAudioParaIdioma(src, idioma = idiomaAudio, genero = generoAudio) {
  return rutasAudio(src, idioma, genero)[0] || src;
}
export function alternarSonido() {
  silencio = !silencio;
  efectosActivos.forEach((ef) => ef.silenciar(silencio));
  return silencio;
}
export function sonidoSilenciado() { return silencio; }
export function hayPausa() { return enPausa; }
export function alSubtitulo(fn) { oyentes.subtitulo = fn; }
// fn() debe devolver una promesa que se resuelve cuando el adulto toca «reanudar sonido».
export function alBloqueo(fn) { oyentes.bloqueo = fn; }

let vozNavegador = null;
function elegirVoz() {
  if (vozNavegador || typeof speechSynthesis === "undefined") return vozNavegador;
  const vs = speechSynthesis.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith("es"));
  const natural = (v) => /natural|online|google/i.test(v.name) ? 0 : 1;
  const orden = (v) => {
    const l = v.lang.toLowerCase();
    if (l === "es-cl") return 0;
    if (["es-419", "es-mx", "es-us", "es-ar", "es-co", "es-pe"].includes(l)) return 1;
    return 2;
  };
  vs.sort((a, b) => orden(a) - orden(b) || natural(a) - natural(b));
  vozNavegador = vs[0] || null;
  return vozNavegador;
}
if (typeof speechSynthesis !== "undefined") speechSynthesis.onvoiceschanged = () => { vozNavegador = null; elegirVoz(); };

const efectosActivos = new Set();

export function cortarEfectosEscena() {
  efectosActivos.forEach((ef) => ef.cortar());
  efectosActivos.clear();
}

export function cortarVoz() {
  if (actual) actual.cortar();
  actual = null;
}

export function pausarTodo() {
  enPausa = true;
  if (actual) actual.pausar();
  efectosActivos.forEach((ef) => ef.pausar());
  document.querySelectorAll("video").forEach((v) => v.pause());
}

export function reanudarTodo() {
  enPausa = false;
  if (actual) actual.reanudar();
  efectosActivos.forEach((ef) => ef.reanudar());
  document.querySelectorAll("video[data-activo]").forEach((v) => v.play().catch(() => {}));
}

function esperarMs(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

// Reproduce un archivo de audio. Devuelve "ok", "cortada" o "falla".
function audioArchivo(src, { reintentos = 1 } = {}) {
  return new Promise((resolver) => {
    let intentos = 0;
    let a = null;
    let fin = false;
    const terminar = (r) => { if (!fin) { fin = true; if (a) { a.onended = a.onerror = null; a.pause(); } resolver(r); } };
    const control = {
      cortar: () => terminar("cortada"),
      pausar: () => a && a.pause(),
      reanudar: () => a && !fin && intentarPlay(),
    };
    actual = control;
    function intentarPlay() {
      a.playbackRate = velocidad * velocidadBaseVoz(idiomaAudio);   // velocidad según idioma y modo de revisión
      a.muted = silencio;
      a.play().catch(async (e) => {
        if (fin) return;
        if (e && e.name === "NotAllowedError") {
          await oyentes.bloqueo();      // el adulto toca «reanudar sonido»
          if (!fin && !enPausa) intentarPlay();
        } else {
          error();
        }
      });
    }
    function error() {
      if (fin) return;
      intentos += 1;
      if (intentos <= reintentos) cargar(); else terminar("falla");
    }
    function cargar() {
      if (a) { a.onended = a.onerror = null; a.pause(); }
      a = new Audio(src);
      a.onended = () => terminar("ok");
      a.onerror = error;
      if (!enPausa) intentarPlay();
    }
    cargar();
  });
}

// Intenta las rutas en orden de prioridad (ej. es_f -> es, o pt_f -> pt -> es); si falta una, cae a la siguiente sin error.
async function audioConRespaldo(src) {
  const candidatas = rutasAudio(src, idiomaAudio, generoAudio);
  for (let i = 0; i < candidatas.length - 1; i++) {
    const ruta = candidatas[i];
    if (audiosFaltantes.has(ruta)) continue;
    const r = await audioArchivo(ruta, { reintentos: 0 });
    if (r !== "falla") return r;
    audiosFaltantes.add(ruta);
  }
  return audioArchivo(candidatas[candidatas.length - 1] || src, { reintentos: 1 });
}

// Voz provisional: la lee la voz del navegador. Si no hay, espera lo que duraría.
function audioNavegador(texto) {
  return new Promise((resolver) => {
    let fin = false;
    let u = null;
    let espera = null;
    const terminar = (r) => {
      if (fin) return;
      fin = true;
      clearTimeout(espera);
      if (u) { u.onend = u.onerror = null; try { speechSynthesis.cancel(); } catch (e) {} }
      resolver(r);
    };
    const durMs = Math.max(1200, (texto.length / config.caracteresPorSegundo) * 1000) / velocidad;
    function hablar() {
      if (fin || enPausa) return;
      if (typeof speechSynthesis === "undefined" || silencio) {
        espera = setTimeout(() => terminar("ok"), durMs);
        return;
      }
      speechSynthesis.cancel();
      u = new SpeechSynthesisUtterance(texto);
      u.lang = "es-CL";
      const v = elegirVoz();
      if (v) u.voice = v;
      u.rate = velocidad;
      u.onend = () => terminar("ok");
      u.onerror = (e) => { if (e.error !== "interrupted" && e.error !== "canceled") terminar("ok"); };
      speechSynthesis.speak(u);
      // red de seguridad si el navegador no avisa el final
      espera = setTimeout(() => terminar("ok"), durMs * 2.5 + 3000);
    }
    actual = {
      cortar: () => terminar("cortada"),
      pausar: () => { clearTimeout(espera); if (u) { u.onend = u.onerror = null; try { speechSynthesis.cancel(); } catch (e) {} } },
      reanudar: () => hablar(),   // al reanudar, la frase provisional se repite desde el inicio
    };
    hablar();
  });
}

// voz: { clave, audio?, provisional? }, texto: el texto en español (para la voz del navegador)
export async function reproducirVoz(voz, texto) {
  cortarVoz();
  oyentes.subtitulo(voz.clave);
  const r = voz.audio ? await audioConRespaldo(voz.audio) : await audioNavegador(texto || "");
  if (r !== "cortada") { actual = null; oyentes.subtitulo(null); }
  return r;
}

export async function reproducirVoces(voces, textos) {
  for (const v of voces) {
    const r = await reproducirVoz(v, textos[v.clave]);
    if (r === "cortada") return "cortada";
    if (r === "falla") return { falla: v.audio || v.clave };
    while (enPausa) await esperarMs(200);
  }
  return "ok";
}

// Precarga ligera en segundo plano para que las próximas escenas, audios y videos fluyan sin tirones.
const precargados = new Set();
const videosPrecargados = new Map();

export function precargarImagen(src) {
  if (!src || precargados.has(src) || typeof Image === "undefined") return;
  precargados.add(src);
  const img = new Image();
  img.decoding = "async";
  img.src = src;
}

export function precargarAudio(src) {
  if (!src || typeof Audio === "undefined") return;
  const candidatas = rutasAudio(src, idiomaAudio, generoAudio);
  const destino = candidatas.find((r) => !audiosFaltantes.has(r)) || src;
  if (precargados.has(destino)) return;
  precargados.add(destino);
  try {
    const a = new Audio();
    a.preload = "auto";
    if (destino !== src) {
      a.onerror = () => {
        audiosFaltantes.add(destino);
        precargarAudio(src);
      };
    }
    a.src = destino;
  } catch (e) {}
}

const VERSION_MEDIOS = "132";
const NOMBRE_CACHE_VIDEOS = `puki-tuki-medios-v${VERSION_MEDIOS}`;

function esIOS() {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function urlVideo(src) {
  if (!src || src.includes("?")) return src;
  return `${src}?v=${VERSION_MEDIOS}`;
}

async function abrirCacheVideos() {
  if (typeof caches === "undefined") return null;
  try { return await caches.open(NOMBRE_CACHE_VIDEOS); } catch (e) { return null; }
}

async function calentarCacheVideo(src) {
  const url = urlVideo(src);
  if (!url || typeof fetch === "undefined") return false;
  const cache = await abrirCacheVideos();
  if (!cache) return false;
  try {
    const ya = await cache.match(url);
    if (ya) return true;
    const resp = await fetch(url);
    if (!resp.ok) return false;
    await cache.put(url, resp);
    return true;
  } catch (e) {
    return false;
  }
}

async function obtenerUrlDesdeCache(src) {
  const url = urlVideo(src);
  const cache = await abrirCacheVideos();
  if (!cache) return { url, esBlob: false };
  try {
    const resp = await cache.match(url);
    if (!resp) return { url, esBlob: false };
    const blob = await resp.blob();
    return { url: URL.createObjectURL(blob), esBlob: true };
  } catch (e) {
    return { url, esBlob: false };
  }
}

// Libera el decodificador de video (fundamental en iOS Safari para que no se quede pegado).
export function liberarVideo(v) {
  if (!v) return;
  try {
    v.pause();
    v.onended = null;
    v.onerror = null;
    if (v.dataset?.blobUrl) {
      URL.revokeObjectURL(v.dataset.blobUrl);
      delete v.dataset.blobUrl;
    }
    v.removeAttribute("src");
    v.load();
  } catch (e) {}
}

export function precargarVideo(src) {
  if (!src || typeof document === "undefined") return;
  // En iOS Safari mantener múltiples <video> precargados agota los decodificadores de hardware:
  // en su lugar calentamos la Cache API en disco sin abrir elementos <video>.
  if (esIOS()) {
    calentarCacheVideo(src);
    return;
  }
  if (videosPrecargados.has(src)) return;
  if (videosPrecargados.size >= 2) {
    const primero = videosPrecargados.keys().next().value;
    const viejo = videosPrecargados.get(primero);
    videosPrecargados.delete(primero);
    liberarVideo(viejo);
  }
  const v = document.createElement("video");
  v.playsInline = true;
  v.setAttribute("playsinline", "");
  v.setAttribute("webkit-playsinline", "");
  v.muted = true;
  v.setAttribute("muted", "");
  v.preload = "auto";
  v.src = urlVideo(src);
  try { v.load(); } catch (e) {}
  videosPrecargados.set(src, v);
}

// Video de una escena o un clip. Devuelve el elemento ya andando, o null si falló dos veces.
export async function cargarVideo(src, { bucle = false, conSonido = false } = {}) {
  const precargado = !esIOS() ? videosPrecargados.get(src) : null;
  if (precargado) videosPrecargados.delete(src);
  const desdeCache = precargado ? null : await obtenerUrlDesdeCache(src);

  return new Promise((resolver) => {
    let intentos = 0;
    let resuelto = false;
    const terminar = (val) => {
      if (resuelto) return;
      resuelto = true;
      clearTimeout(tLimite);
      resolver(val);
    };
    const v = precargado || document.createElement("video");
    v.playsInline = true;
    v.setAttribute("playsinline", "");
    v.setAttribute("webkit-playsinline", "");
    const silenciado = !conSonido || silencio;
    v.muted = silenciado;
    if (silenciado) v.setAttribute("muted", ""); else v.removeAttribute("muted");
    v.loop = bucle;
    v.preload = "auto";
    v.dataset.activo = "1";
    let tLimite = null;

    const reintentar = () => {
      if (resuelto) return;
      clearTimeout(tLimite);
      intentos += 1;
      if (intentos <= 1) probar(); else { liberarVideo(v); terminar(null); }
    };
    const probar = () => {
      if (resuelto) return;
      if (!precargado || intentos > 0) {
        if (desdeCache?.esBlob && intentos === 0) {
          v.dataset.blobUrl = desdeCache.url;
          v.src = desdeCache.url;
        } else {
          if (v.dataset.blobUrl) { URL.revokeObjectURL(v.dataset.blobUrl); delete v.dataset.blobUrl; }
          v.src = urlVideo(src);
        }
      }
      v.playbackRate = velocidad;
      clearTimeout(tLimite);
      tLimite = setTimeout(reintentar, 7000);
      const pr = enPausa ? Promise.resolve() : v.play();
      pr.then(() => terminar(v)).catch(reintentar);
    };
    v.onerror = reintentar;
    probar();
  });
}

// Reúne todas las rutas de videos activos del cuento para precarga manual.
export function rutasVideosCuento(historia, videosListos, escenasOmitidas = []) {
  const set = new Set();
  const omit = new Set(escenasOmitidas || []);
  for (const cap of historia?.capitulos || []) {
    for (const paso of cap.pasos || []) {
      if (paso.tipo === "escena") {
        if (omit.has(paso.id)) continue;
        if ((!paso.provisional || videosListos?.has(paso.id)) && paso.video) set.add(paso.video);
      } else {
        for (const k of ["clipPuki", "clipTuki"]) {
          const clip = paso[k];
          if (!clip?.video) continue;
          const id = clip.video.split("/").pop().replace(/\.mp4$/i, "");
          if (!clip.provisional || videosListos?.has(id)) set.add(clip.video);
        }
      }
    }
  }
  return [...set];
}

export async function estadoPrecargaVideos(rutas) {
  const total = rutas.length;
  const cache = await abrirCacheVideos();
  if (!cache || !total) return { disponible: Boolean(cache), listos: 0, total, porcentaje: 0 };
  let listos = 0;
  for (const src of rutas) {
    try {
      if (await cache.match(urlVideo(src))) listos += 1;
    } catch (e) {}
  }
  return { disponible: true, listos, total, porcentaje: Math.round((listos / total) * 100) };
}

export async function precargarTodosLosVideos(rutas, { alProgreso } = {}) {
  const total = rutas.length;
  const cache = await abrirCacheVideos();
  if (!cache || !total) return { listos: 0, total, fallas: total };
  let listos = 0;
  let fallas = 0;
  const pendientes = [];
  for (const src of rutas) {
    try {
      if (await cache.match(urlVideo(src))) listos += 1;
      else pendientes.push(src);
    } catch (e) {
      pendientes.push(src);
    }
  }
  alProgreso?.({ listos, total, porcentaje: Math.round((listos / total) * 100) });

  const CONCURRENCIA = esIOS() ? 3 : 4;
  let idx = 0;
  const trabajador = async () => {
    while (idx < pendientes.length) {
      const src = pendientes[idx++];
      const ok = await calentarCacheVideo(src);
      if (ok) listos += 1; else fallas += 1;
      alProgreso?.({ listos, total, porcentaje: Math.round((listos / total) * 100) });
    }
  };
  await Promise.all(Array.from({ length: Math.min(CONCURRENCIA, pendientes.length) }, trabajador));
  return { listos, total, fallas };
}

// Efecto de sonido breve (ej. confirmar con la flecha). Independiente de la voz; no bloquea si falla.
export function reproducirEfecto(src) {
  if (!src || silencio || typeof Audio === "undefined") return;
  try {
    const a = new Audio(src);
    a.play().catch(() => {});
  } catch (e) {}
}

// Efecto de sonido puntual de una escena (respeta silencio, pausa y se corta al salir de la escena; nunca bloquea si falla).
export function reproducirEfectoEscena(src, { volumen = 0.5, esperar = false } = {}) {
  if (!src || typeof Audio === "undefined") return Promise.resolve("ok");
  return new Promise((resolver) => {
    let fin = false;
    let a = null;
    const terminar = (r) => {
      if (fin) return;
      fin = true;
      efectosActivos.delete(ctrl);
      if (a) { a.onended = a.onerror = null; a.pause(); }
      resolver(r);
    };
    const intentarPlay = () => {
      if (!a || fin || enPausa) return;
      a.volume = Math.max(0, Math.min(1, volumen));
      a.muted = silencio;
      a.playbackRate = Math.min(1.5, Math.max(0.5, velocidad));
      a.play().catch(() => terminar("ok"));
    };
    const ctrl = {
      cortar: () => terminar("cortada"),
      pausar: () => a && a.pause(),
      reanudar: () => a && !fin && intentarPlay(),
      silenciar: (s) => { if (a) a.muted = s; },
    };
    efectosActivos.add(ctrl);
    try {
      a = new Audio(src);
      a.onended = () => terminar("ok");
      a.onerror = () => terminar("ok");
      if (!enPausa) intentarPlay();
      if (!esperar) resolver("ok");
    } catch (e) {
      terminar("ok");
    }
  });
}
