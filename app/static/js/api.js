export async function obtenirLaberint() {
  const resposta = await fetch("/api/laberint");
  return resposta.json();
}

export async function obtenirConfig() {
  const resposta = await fetch("/api/config");
  return resposta.json();
}
