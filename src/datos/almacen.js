// Guarda las partidas en la memoria del navegador (localStorage). Ver research.md, sección 8.
import { recuperar } from "./partida.js?v=126";

const PREFIJO = "pukituki.partida.";
const ULTIMA = "pukituki.ultima";

function memoria(alm) {
  return alm ?? (typeof localStorage !== "undefined" ? localStorage : null);
}

// Devuelve true si se guardó. Si falla, no se finge que se guardó.
export function guardar(partida, alm) {
  const m = memoria(alm);
  if (!m) return false;
  try {
    m.setItem(PREFIJO + partida.codigo, JSON.stringify(partida));
    m.setItem(ULTIMA, partida.codigo);
    return true;
  } catch (e) {
    return false;
  }
}

// Actualiza una partida existente sin alterar cuál fue la última jugada.
export function actualizar(partida, alm) {
  const m = memoria(alm);
  if (!m || !partida?.codigo) return false;
  try {
    m.setItem(PREFIJO + partida.codigo, JSON.stringify(partida));
    return true;
  } catch (e) {
    return false;
  }
}

export function leer(codigo, alm) {
  const m = memoria(alm);
  try {
    const t = m?.getItem(PREFIJO + codigo);
    return t ? JSON.parse(t) : null;
  } catch (e) {
    return null;
  }
}

export function listar(alm) {
  const m = memoria(alm);
  if (!m) return [];
  const out = [];
  for (let i = 0; i < m.length; i++) {
    const k = m.key(i);
    if (k && k.startsWith(PREFIJO)) {
      const p = leer(k.slice(PREFIJO.length), m);
      if (p) out.push(p);
    }
  }
  return out.sort((a, b) => (a.inicio < b.inicio ? 1 : -1));
}

export function eliminar(codigo, alm) {
  const m = memoria(alm);
  if (!m || !codigo) return false;
  try {
    m.removeItem?.(PREFIJO + codigo);
    if (m.getItem(ULTIMA) === codigo) {
      const restantes = listar(m);
      if (restantes.length) m.setItem(ULTIMA, restantes[0].codigo);
      else m.removeItem?.(ULTIMA);
    }
    return true;
  } catch (e) {
    return false;
  }
}

export function esPartidaPrueba(p) {
  if (!p) return false;
  if (p.revision) return true;
  if (p.esPrueba) return true;
  return false;
}

export function eliminarPruebas(alm) {
  const m = memoria(alm);
  if (!m) return 0;
  const pruebas = listar(m).filter(esPartidaPrueba);
  for (const p of pruebas) eliminar(p.codigo, m);
  return pruebas.length;
}

export function ultima(alm) {
  const m = memoria(alm);
  const c = m?.getItem(ULTIMA);
  return c ? leer(c, m) : null;
}

// Al abrir la app: una partida que quedó en_curso (se cerró sin pausar) pasa a en_pausa.
export function recuperarAlAbrir(alm) {
  const p = ultima(alm);
  if (p && recuperar(p)) guardar(p, alm);
  return p;
}
