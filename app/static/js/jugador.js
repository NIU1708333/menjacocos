import { MIDA_CASELLA } from "./laberint.js";

const DIRECCIONS = {
  ArrowUp: { fila: -1, columna: 0, angle: -Math.PI / 2 },
  ArrowDown: { fila: 1, columna: 0, angle: Math.PI / 2 },
  ArrowLeft: { fila: 0, columna: -1, angle: Math.PI },
  ArrowRight: { fila: 0, columna: 1, angle: 0 },
};

export function crearJugador(fila, columna, velocitat) {
  return {
    fila,
    columna,
    x: columna * MIDA_CASELLA + MIDA_CASELLA / 2,
    y: fila * MIDA_CASELLA + MIDA_CASELLA / 2,
    direccio: null,
    direccioSeguent: null,
    velocitat,
    radi: MIDA_CASELLA * 0.4,
  };
}

export function establirDireccio(jugador, tecla) {
  if (DIRECCIONS[tecla]) {
    jugador.direccioSeguent = tecla;
  }
}

function esBlocada(mapa, fila, columna) {
  if (fila < 0 || fila >= mapa.length || columna < 0 || columna >= mapa[0].length) {
    return true;
  }
  const simbol = mapa[fila][columna];
  return simbol === "#" || simbol === "-";
}

function alCentre(jugador) {
  const centreX = jugador.columna * MIDA_CASELLA + MIDA_CASELLA / 2;
  const centreY = jugador.fila * MIDA_CASELLA + MIDA_CASELLA / 2;
  return Math.abs(jugador.x - centreX) < 1 && Math.abs(jugador.y - centreY) < 1;
}

function centrar(jugador) {
  jugador.x = jugador.columna * MIDA_CASELLA + MIDA_CASELLA / 2;
  jugador.y = jugador.fila * MIDA_CASELLA + MIDA_CASELLA / 2;
}

export function moureJugador(jugador, mapa, delta) {
  if (!jugador.direccio && !jugador.direccioSeguent) {
    return;
  }

  if (alCentre(jugador)) {
    centrar(jugador);
    if (jugador.direccioSeguent) {
      const seg = DIRECCIONS[jugador.direccioSeguent];
      const nf = jugador.fila + seg.fila;
      const nc = jugador.columna + seg.columna;
      if (!esBlocada(mapa, nf, nc)) {
        jugador.direccio = jugador.direccioSeguent;
      }
    }
    if (jugador.direccio) {
      const dir = DIRECCIONS[jugador.direccio];
      const nf = jugador.fila + dir.fila;
      const nc = jugador.columna + dir.columna;
      if (esBlocada(mapa, nf, nc)) {
        jugador.direccio = null;
        return;
      }
    } else {
      return;
    }
  }

  const dir = DIRECCIONS[jugador.direccio];
  if (!dir) {
    return;
  }
  const pas = jugador.velocitat * MIDA_CASELLA * delta;
  jugador.x += dir.columna * pas;
  jugador.y += dir.fila * pas;

  const centreX = jugador.columna * MIDA_CASELLA + MIDA_CASELLA / 2;
  const centreY = jugador.fila * MIDA_CASELLA + MIDA_CASELLA / 2;

  if (dir.columna !== 0) {
    const objectiuX = centreX + dir.columna * MIDA_CASELLA;
    if ((dir.columna > 0 && jugador.x >= objectiuX) || (dir.columna < 0 && jugador.x <= objectiuX)) {
      jugador.columna += dir.columna;
      centrar(jugador);
    }
  }
  if (dir.fila !== 0) {
    const objectiuY = centreY + dir.fila * MIDA_CASELLA;
    if ((dir.fila > 0 && jugador.y >= objectiuY) || (dir.fila < 0 && jugador.y <= objectiuY)) {
      jugador.fila += dir.fila;
      centrar(jugador);
    }
  }
}

export function dibuixarJugador(ctx, jugador) {
  const angle = jugador.direccio ? DIRECCIONS[jugador.direccio].angle : 0;
  const obertura = 0.25;
  ctx.fillStyle = "#ffd60a";
  ctx.beginPath();
  ctx.moveTo(jugador.x, jugador.y);
  ctx.arc(jugador.x, jugador.y, jugador.radi, angle + obertura, angle + Math.PI * 2 - obertura);
  ctx.closePath();
  ctx.fill();
}
