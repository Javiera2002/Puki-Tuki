// Arranque y navegación entre pantallas.
import { historia } from "../contenido/historia.js?v=137";
import es from "../contenido/subtitulos/es.js?v=137";
import { config } from "../config.js?v=137";
import { textosRevision } from "../contenido/textos_revision.js?v=137";
import * as M from "./motor/medios.js?v=137";
import * as A from "./datos/almacen.js?v=137";
import * as P from "./datos/partida.js?v=137";
import { descargar } from "./datos/exportar.js?v=137";
import { aplanar, preguntasDe, correr, indiceContinuar, indiceCapitulo } from "./motor/recorrido.js?v=137";
import { mostrarBienvenida, mostrarGuardadas } from "./pantallas/bienvenida.js?v=137";
import { mostrarInicio } from "./pantallas/inicio.js?v=137";
import { abrirPausa, cerrarPausa } from "./pantallas/pausa.js?v=137";
import { mostrarDespedida } from "./pantallas/despedida.js?v=137";
import { aviso, mostrar } from "./pantallas/ui.js?v=137";
import { mostrarMenuProfesional, tramoDePregunta, mostrarFicha } from "./pantallas/profesional.js?v=137";

const CLAVE_IDIOMA = "puki-tuki-idioma";
const IDIOMAS_VALIDOS = new Set(["es", "en", "pt", "de", "sv"]);

function detectarIdiomaNavegador() {
  if (typeof navigator === "undefined") return null;
  const lista = Array.isArray(navigator.languages) && navigator.languages.length
    ? navigator.languages
    : (navigator.language ? [navigator.language] : []);
  for (const tag of lista) {
    const base = String(tag || "").trim().toLowerCase().split(/[-_]/)[0];
    if (IDIOMAS_VALIDOS.has(base)) return base === "es" ? null : base;
  }
  return null;
}

function leerIdiomaInicial() {
  const params = new URLSearchParams(location.search);
  const deUrl = (params.get("idioma") || params.get("lang") || "").trim().toLowerCase();
  if (IDIOMAS_VALIDOS.has(deUrl)) {
    try { localStorage.setItem(CLAVE_IDIOMA, deUrl); } catch (e) {}
    return deUrl === "es" ? null : deUrl;
  }
  try {
    const guardado = (localStorage.getItem(CLAVE_IDIOMA) || "").trim().toLowerCase();
    if (IDIOMAS_VALIDOS.has(guardado)) return guardado === "es" ? null : guardado;
  } catch (e) {}
  return detectarIdiomaNavegador();
}

const idiomaInicial = leerIdiomaInicial();

const app = {
  historia,
  pasos: aplanar(historia),
  textosEs: es,
  textosIdioma: null,
  idioma: idiomaInicial,
  idiomaRevision: idiomaInicial,
  generoNino: "m",
  partida: null,
  sesion: null,
  velocidad: 1,
  enCuento: false,
  enPausa: false,
  esperas: new Set(),
  relojes: new Set(),
  voz: null,
  avisoGuardado: false,
  // modo profesional: solo con ?modo=profesional y si está encendido en config.js
  profesional: !!config.modoProfesional && new URLSearchParams(location.search).get("modo") === "profesional",

  idiomaActual() {
    return this.idioma || this.idiomaRevision || "es";
  },

  logoTitulo() {
    const id = this.idiomaActual();
    return config.logoTituloPorIdioma?.[id] || "media/bienvenida/titulo.png";
  },

  aplicarIdiomaDocumento() {
    const id = this.idiomaActual();
    M.fijarIdiomaAudio(id);
    M.fijarGeneroAudio(this.generoNino);
    const textos = textosRevision(id);
    document.documentElement.lang = id;
    document.title = textos.app.tituloPagina;
    const btnPausa = document.getElementById("boton-pausa");
    if (btnPausa) btnPausa.setAttribute("aria-label", textos.pausa.titulo);
    const avisoOri = document.querySelector(".aviso-orientacion");
    if (avisoOri) {
      avisoOri.replaceChildren();
      const wrap = document.createElement("div");
      wrap.className = "aviso-ori-wrap";
      wrap.innerHTML = `<div class="aviso-ori-cabecera" aria-hidden="true"><img class="aviso-ori-puki" src="media/pausa/puki.png" alt=""><img class="aviso-ori-tuki" src="media/pausa/tuki.png" alt=""></div><div class="aviso-ori-card"><svg class="aviso-ori-svg" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#6f42b5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="3" width="10" height="18" rx="2.5" fill="#e9dbfa" stroke="#6f42b5"/><circle cx="12" cy="17.8" r="0.8" fill="#6f42b5" stroke="none"/></svg><p class="aviso-ori-txt"></p></div>`;
      const card = wrap.querySelector(".aviso-ori-card");
      card.querySelector(".aviso-ori-txt").textContent = textos.app.girarTablet;
      const btnSeguir = document.createElement("button");
      btnSeguir.type = "button";
      btnSeguir.className = "aviso-ori-btn";
      btnSeguir.textContent = textos.app.continuar;
      btnSeguir.addEventListener("click", () => document.body.classList.add("permitir-vertical"));
      card.append(btnSeguir);
      avisoOri.append(wrap);
    }
  },

  cambiarGenero(genero) {
    this.generoNino = genero === "f" ? "f" : "m";
    M.fijarGeneroAudio(this.generoNino);
  },

  async cambiarIdioma(idioma) {
    this.idioma = idioma || null;
    this.idiomaRevision = this.idioma;
    try { localStorage.setItem(CLAVE_IDIOMA, this.idioma || "es"); } catch (e) {}
    this.aplicarIdiomaDocumento();
    this.actualizarBotonEvaluarAhora();
    await this.cargarIdioma(this.idioma);
  },

  actualizarBotonEvaluarAhora() {
    const btn = document.getElementById("boton-evaluar-ahora");
    if (!btn) return;
    const visible = Boolean(this.enCuento && this.profesional && this.preguntaRevision != null);
    btn.hidden = !visible;
    if (visible) {
      btn.textContent = textosRevision(this.idiomaActual()).irDirectoEvaluarCorto;
    }
  },

  saltarAFichaRevision() {
    if (!this.profesional || this.preguntaRevision == null) return;
    const preg = this.preguntaRevision;
    this.sesion?.abortar();
    M.cortarVoz();
    M.cortarEfectosEscena();
    M.reanudarTodo();
    this.enPausa = false;
    this.enCuento = false;
    this.actualizarBotonEvaluarAhora();
    cerrarPausa();
    this.velocidad = 1;
    M.fijarVelocidad(1);
    mostrarFicha(this, preg);
  },

  guardar() {
    if (!this.partida || this.profesional) return;   // el modo profesional no guarda nada
    if (A.guardar(this.partida)) return;
    if (this.avisoGuardado) return;
    this.avisoGuardado = true;
    P.evento(this.partida, "guardado_fallido");
    const tApp = textosRevision(this.idiomaActual()).app;
    aviso(tApp.avisoGuardadoFallido,
      { boton: tApp.descargarJson, alTocar: () => descargar(this.partida), ms: 0, cerrarLabel: tApp.cerrarAviso });
  },
  registrarEspera(e) { this.esperas.add(e); if (this.enPausa) e.pausar(); },
  agregarReloj(r) { this.relojes.add(r); },
  quitarReloj(r) { this.relojes.delete(r); },
  mostrarTituloCapitulo(id) { document.body.dataset.capitulo = id; },

  nuevaSesion() {
    let fin;
    const s = { abortada: false };
    s.promesaAborto = new Promise((r) => (fin = r));
    s.abortar = () => { if (!s.abortada) { s.abortada = true; fin(); } };
    this.sesion = s;
    this.esperas.clear();
    this.relojes.clear();
  },

  pausar(automatica = false) {
    if (!this.enCuento || this.enPausa) return;
    this.enPausa = true;
    P.pausar(this.partida, automatica);
    this.guardar();
    M.pausarTodo();
    this.esperas.forEach((e) => e.pausar());
    this.relojes.forEach((r) => r.pausar());
    abrirPausa(this);
  },

  reanudar() {
    if (!this.enPausa) return;
    this.enPausa = false;
    P.reanudarSinSalir(this.partida);
    this.guardar();
    cerrarPausa();
    M.reanudarTodo();
    this.esperas.forEach((e) => e.reanudar());
    this.relojes.forEach((r) => r.reanudar());
  },

  salirAlInicio() {          // la partida queda en pausa para continuarla después
    this.sesion?.abortar();
    M.cortarVoz();
    M.cortarEfectosEscena();
    M.reanudarTodo();
    this.enPausa = false;
    this.enCuento = false;
    this.actualizarBotonEvaluarAhora();
    cerrarPausa();
    this.guardar();
    this.irBienvenida();
  },

  terminarPartida() {
    this.sesion?.abortar();
    M.cortarVoz();
    M.cortarEfectosEscena();
    M.reanudarTodo();
    this.enPausa = false;
    this.enCuento = false;
    this.actualizarBotonEvaluarAhora();
    cerrarPausa();
    if (this.profesional) return this.irBienvenida();
    P.terminarAntes(this.partida);
    this.guardar();
    mostrarDespedida(this);
  },

  mostrarSubtitulos(idioma = this.idiomaActual()) {
    return Boolean(this.textosIdioma && (config.idiomasConSubtitulos || []).includes(idioma));
  },

  async cargarIdioma(idioma) {
    M.fijarIdiomaAudio(idioma || "es");
    this.textosIdioma = null;
    if (idioma) {
      try {
        this.textosIdioma = (await import(`../contenido/subtitulos/${idioma}.js?v=137`)).default;
      } catch (e) {
        this.textosIdioma = null;
      }
    }
    const conSub = this.mostrarSubtitulos(idioma || "es");
    // con subtítulos se reserva su franja arriba, para que no tapen la escena
    document.body.classList.toggle("con-subtitulos", conSub);
    if (!conSub) {
      const franja = document.getElementById("subtitulo");
      if (franja) {
        franja.textContent = "";
        franja.classList.remove("visible");
      }
    }
  },

  async empezarNueva({ quienPrueba, edad, edadMeses = null, curso = "", esPrueba = false, dosPartes = false, genero, idiomaSubtitulos, revision }) {
    this.cambiarGenero(genero || this.generoNino);
    this.partida = P.crearPartida({
      preguntas: preguntasDe(historia),
      quienPrueba, edad, edadMeses, curso, esPrueba, dosPartes,
      genero: this.generoNino, idiomaSubtitulos, revision,
      versiones: { app: config.versionApp, guion: historia.version },
      medios: "provisional",
      dispositivo: { ancho: innerWidth, alto: innerHeight, orientacion: innerWidth >= innerHeight ? "horizontal" : "vertical", navegador: navigator.userAgent },
    });
    this.avisoGuardado = false;
    this.guardar();
    await this.cambiarIdioma(idiomaSubtitulos);
    this.velocidad = revision ? revision.velocidad : 1;
    M.fijarVelocidad(this.velocidad);
    let desde = 0;
    let hasta = Infinity;
    if (revision) {
      desde = indiceCapitulo(this.pasos, revision.capitulo);
      const sig = this.pasos.findIndex((p, i) => i > desde && p.capitulo !== revision.capitulo);
      hasta = sig < 0 ? Infinity : sig;
    }
    mostrarInicio(this, () => this.iniciarCuento(desde, hasta));
  },

  async continuarPartida(codigo) {
    const p = codigo ? A.leer(codigo) : A.ultima();
    if (!p || p.estado !== "en_pausa") return;
    this.profesional = false;
    this.partida = p;
    this.cambiarGenero(p.genero || "m");
    P.continuar(p);
    this.avisoGuardado = false;
    this.guardar();
    await this.cambiarIdioma(p.idiomaSubtitulos);
    this.velocidad = p.revision ? p.revision.velocidad : 1;
    M.fijarVelocidad(this.velocidad);
    const desde = indiceContinuar(this.pasos, p);
    let hasta = Infinity;
    if (p.revision) {
      const sig = this.pasos.findIndex((x, i) => i > desde && x.capitulo !== p.revision.capitulo);
      hasta = sig < 0 ? Infinity : sig;
    }
    mostrarInicio(this, () => this.iniciarCuento(desde, hasta));
  },

  async continuarUltima() {
    return this.continuarPartida(null);
  },

  async iniciarCuento(desde, hasta) {
    this.nuevaSesion();
    this.enCuento = true;
    this.enPausa = false;
    this.actualizarBotonEvaluarAhora();
    mostrar("cuento");
    const r = await correr(this, desde, hasta);
    if (r !== "terminada") return;
    this.enCuento = false;
    this.actualizarBotonEvaluarAhora();
    if (this.profesional) {
      if (this.preguntaRevision != null) return mostrarFicha(this, this.preguntaRevision);   // la vio hasta el final: evalúa
      return this.irBienvenida();
    }
    P.terminar(this.partida);
    this.guardar();
    mostrarDespedida(this);
  },

  // Modo profesional: muestra las escenas que llevan a la pregunta n y la pregunta; al terminar vuelve al menú.
  verPregunta(n, velocidad = 1) {   // n: número de pregunta o "intro"
    try { new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=").play().catch(() => {}); } catch (e) {}
    const tramo = tramoDePregunta(this.pasos, n);
    if (!tramo) return;
    const idiomaSub = this.idioma || this.idiomaRevision || null;
    this.preguntaRevision = n;
    this.velocidadRevision = velocidad;
    this.partida = P.crearPartida({
      preguntas: preguntasDe(historia),
      genero: this.generoNino,
      idiomaSubtitulos: idiomaSub,
      revision: { profesional: true, pregunta: n, velocidad },
      versiones: { app: config.versionApp, guion: historia.version },
      medios: "provisional",
      dispositivo: { ancho: innerWidth, alto: innerHeight, orientacion: innerWidth >= innerHeight ? "horizontal" : "vertical", navegador: navigator.userAgent },
    });
    this.velocidad = velocidad;
    M.fijarVelocidad(velocidad);
    M.fijarGeneroAudio(this.generoNino);
    this.cargarIdioma(idiomaSub).then(() => this.iniciarCuento(tramo.desde, tramo.hasta));
  },

  // Desde la bienvenida: abre y cierra el menú del modo profesional.
  entrarProfesional() { if (config.modoProfesional) { this.profesional = true; this.irBienvenida(); } },
  verCapitulo(capitulo, velocidad = 1) {
    try { new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=").play().catch(() => {}); } catch (e) {}
    const idiomaSub = this.idioma || this.idiomaRevision || null;
    this.profesional = true;
    this.preguntaRevision = null;
    this.velocidadRevision = velocidad;
    this.partida = P.crearPartida({
      preguntas: preguntasDe(historia),
      genero: this.generoNino,
      idiomaSubtitulos: idiomaSub,
      revision: { profesional: true, capitulo, velocidad },
      versiones: { app: config.versionApp, guion: historia.version },
      medios: "provisional",
      dispositivo: { ancho: innerWidth, alto: innerHeight, orientacion: innerWidth >= innerHeight ? "horizontal" : "vertical", navegador: navigator.userAgent },
    });
    this.velocidad = velocidad;
    M.fijarVelocidad(velocidad);
    M.fijarGeneroAudio(this.generoNino);
    const desde = indiceCapitulo(this.pasos, capitulo);
    const sig = this.pasos.findIndex((p, i) => i > desde && p.capitulo !== capitulo);
    const hasta = sig < 0 ? Infinity : sig;
    this.cargarIdioma(idiomaSub).then(() => this.iniciarCuento(desde, hasta));
  },
  salirProfesional() { this.profesional = false; this.irBienvenida(); },

  irGuardadas() {
    this.velocidad = 1;
    M.fijarVelocidad(1);
    this.profesional = false;
    mostrarGuardadas(this);
  },

  irBienvenida() {
    this.velocidad = 1;
    M.fijarVelocidad(1);
    if (this.profesional) return mostrarMenuProfesional(this);
    mostrarBienvenida(this);
  },
};

// Quién dice cada frase, para pintar el subtítulo con el color del personaje.
const quienDice = {};
for (const p of app.pasos) for (const v of [...(p.voces || []), ...(p.pregunta || [])]) quienDice[v.clave] = v.quien;

// Subtítulo traducido arriba de la escena (solo para idiomas listados en config.idiomasConSubtitulos).
M.alSubtitulo((clave) => {
  app.voz?.(clave);
  const franja = document.getElementById("subtitulo");
  franja.dataset.quien = (clave && quienDice[clave]) || "narradora";
  const t = clave && app.mostrarSubtitulos() ? app.textosIdioma[clave] : null;
  franja.textContent = t || "";
  franja.classList.toggle("visible", !!t);
});

// Si el navegador bloquea el sonido, el adulto lo reanuda con un toque.
M.alBloqueo(() => new Promise((res) => {
  const tApp = textosRevision(app.idiomaActual()).app;
  aviso(tApp.avisoSonidoBloqueado, { boton: tApp.reanudarSonido, alTocar: res, ms: 0, cerrarLabel: tApp.cerrarAviso });
}));

// Pausa automática al bloquear la tablet, cambiar de aplicación o de pestaña.
document.addEventListener("visibilitychange", () => { if (document.hidden) app.pausar(true); });
addEventListener("pagehide", () => { app.pausar(true); app.guardar(); });

document.getElementById("boton-pausa").addEventListener("click", () => app.pausar(false));
document.getElementById("boton-evaluar-ahora")?.addEventListener("click", () => app.saltarAFichaRevision());

A.recuperarAlAbrir();
app.aplicarIdiomaDocumento();
if (app.idioma) {
  app.cargarIdioma(app.idioma).then(() => app.irBienvenida());
} else {
  app.irBienvenida();
}
window.__app = app;   // para revisar en la consola del navegador
