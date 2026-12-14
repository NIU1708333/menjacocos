export function actualitzarHud(punts, vides) {
  const textPunts = document.getElementById("punts");
  const textVides = document.getElementById("vides");
  textPunts.textContent = `PUNTS: ${punts}`;
  textVides.textContent = `VIDES: ${vides}`;
}
