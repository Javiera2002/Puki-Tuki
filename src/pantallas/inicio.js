// Inicio infantil: video de Puki y Tuki saludando en la sala, que se repite (sin texto), y botón de play en el centro.
// El toque habilita el sonido.
import { el, mostrar, limpiar } from "./ui.js?v=135";
import { textosRevision } from "../../contenido/textos_revision.js?v=135";

export function mostrarInicio(app, alTocarPlay) {
  const c = limpiar("inicio");
  const idiomaId = app.idiomaActual ? app.idiomaActual() : (app.idioma || "es");
  const t = textosRevision(idiomaId).app;
  const play = el("button", { class: "play", "aria-label": t.comenzar },
    el("img", { class: "play-boton-img", src: "media/inicio/boton-play.png", alt: "" }));
  play.addEventListener("click", () => {
    // un audio vacío dentro del toque desbloquea el sonido en Safari
    try { new Audio("data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=").play().catch(() => {}); } catch (e) {}
    // se suelta el video para no ocupar memoria durante el cuento (iPad)
    saludo.pause?.();
    saludo.removeAttribute("src");
    saludo.load?.();
    alTocarPlay();
  }, { once: true });
  const saludo = el("video", {
    class: "fondo-inicio", src: "media/inicio/saludan.mp4?v=135", poster: "media/inicio/saludan.webp?v=135",
    autoplay: "", loop: "", muted: "", playsinline: "", "webkit-playsinline": "", preload: "auto", "aria-hidden": "true",
  });
  saludo.muted = true;
  const marco = el("div", { class: "escena-marco-full" },
    saludo,
    play);
  c.append(
    el("img", { class: "fondo-difuso", src: "media/inicio/aula-inicio.png", alt: "", "aria-hidden": "true" }),
    marco);
  mostrar("inicio");
  // si el dispositivo no deja partir el video solo, queda la imagen
  saludo.play?.()?.catch(() => {});
}
