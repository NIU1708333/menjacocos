export const MIDA_CASELLA = 24;

export function crearMapa(files) {
  return files.map((fila) => fila.split(""));
}

export function comptarPunts(mapa) {
  let total = 0;
  for (const fila of mapa) {
    for (const casella of fila) {
      if (casella === "." || casella === "o") {
        total += 1;
      }
    }
  }
  return total;
}

export function dibuixarLaberint(ctx, mapa) {
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, mapa[0].length * MIDA_CASELLA, mapa.length * MIDA_CASELLA);

  for (let fila = 0; fila < mapa.length; fila += 1) {
    for (let columna = 0; columna < mapa[fila].length; columna += 1) {
      const simbol = mapa[fila][columna];
      const x = columna * MIDA_CASELLA;
      const y = fila * MIDA_CASELLA;

      if (simbol === "#") {
        ctx.fillStyle = "#1d4ed8";
        ctx.fillRect(x + 1, y + 1, MIDA_CASELLA - 2, MIDA_CASELLA - 2);
      } else if (simbol === ".") {
        ctx.fillStyle = "#f5d76e";
        ctx.beginPath();
        ctx.arc(x + MIDA_CASELLA / 2, y + MIDA_CASELLA / 2, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (simbol === "o") {
        ctx.fillStyle = "#f5d76e";
        ctx.beginPath();
        ctx.arc(x + MIDA_CASELLA / 2, y + MIDA_CASELLA / 2, 7, 0, Math.PI * 2);
        ctx.fill();
      } else if (simbol === "-") {
        ctx.strokeStyle = "#f5a6d3";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + 2, y + MIDA_CASELLA / 2);
        ctx.lineTo(x + MIDA_CASELLA - 2, y + MIDA_CASELLA / 2);
        ctx.stroke();
      }
    }
  }
}
