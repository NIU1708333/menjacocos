# AGENTS.md — Directives per a OpenCode (MenjaCocos)

## Entorn i Stack Tècnic
- Backend: Python 3.11 + Flask (patró *application factory* `create_app()` a `app/__init__.py`).
- Frontend: una sola pàgina HTML (`app/templates/index.html`) + HTML5 Canvas + JavaScript vanilla amb mòduls ES (`type="module"`).
- Persistència del rànquing: SQLite amb el mòdul estàndard `sqlite3` (fitxer `instance/menjacocos.db`).
- Tests: `pytest` + `pytest-flask`.

## Estructura del projecte
```
app/__init__.py        create_app() i registre de rutes
app/rutes.py           rutes HTML i API JSON
app/laberint.py        definició dels laberints i validar_laberint()
app/config_joc.py      paràmetres del joc per nivell
app/db.py              connexió i inicialització SQLite
app/templates/index.html
app/static/css/estil.css
app/static/js/         joc.js, api.js, laberint.js, jugador.js, fantasma.js, hud.js
tests/                 conftest.py i test_*.py
```

## Comandes de Desenvolupament
- Executar l'aplicació: `flask --app app run --host 0.0.0.0 --port 5000 --debug`
- URL al navegador: `http://localhost:5000`
- Executar tots els tests: `python3 -m pytest tests -v`
- Executar un fitxer de tests: `python3 -m pytest tests/test_api_laberint.py -v`

## Convencions de Codi
- Python: PEP8. JavaScript: `const`/`let`, mai `var`; un mòdul per responsabilitat.
- Idioma de noms, comentaris i missatges: català (`punts`, `vides`, `fantasma`, `estat`).
- Els textos visibles i els missatges d'error de l'API han de coincidir EXACTAMENT amb `SPECIFICATIONS.md`.
- Els estats dels fantasmes s'anomenen exactament com al diagrama d'estats: `A_CASA`, `DISPERSIO`, `PERSECUCIO`, `ESPANTAT`, `TORNANT_A_CASA`.
- Tots els paràmetres numèrics del joc (punts, durades, velocitats) surten de `GET /api/config`; mai valors fixos repetits al JavaScript.
- El moviment s'actualitza amb `requestAnimationFrame` i el temps transcorregut (delta), mai per fotogrames.

## Tests
- Cada funcionalitat del backend té els seus tests a `tests/`, amb el codi d'escenari al nom: `test_gs19_desar_puntuacio_valida`.
- Els tests utilitzen `create_app({"TESTING": True, "DATABASE": <fitxer temporal>})`; mai la base de dades real.
- Els escenaris marcats `[Manual]` no tenen test pytest: en acabar la tasca, explica a l'usuari com comprovar-los al navegador, pas a pas.

## Regles de Gestió de Tasques (`TASKS.md`)
1. Llegeix `TASKS.md` i identifica la primera tasca amb estat `[ ]`.
2. Canvia-la a `[/]` abans de començar a programar.
3. Executa ÚNICAMENT aquesta tasca. No avancis feina de tasques posteriors.
4. Verifica-la amb els requisits i escenaris Gherkin indicats a la tasca i executa `python3 -m pytest tests`.
5. Si tots els tests passen, canvia-la a `[x]`. Si falla després de 3 intents de correcció, atura't i explica l'error.
6. Quan una tasca estigui a [x] i tots els tests passin, fes-ne el commit amb `git add .` i `git commit -m "feat: Tasca X.Y completada"` i continua amb la següent tasca del lot indicat per l'usuari. Atura't en acabar el lot o si un test falla.

## Restriccions de Desenvolupament
- No instal·lis cap dependència que no sigui a `requirements.txt`. Cap llibreria ni framework al frontend (ni jQuery, ni Phaser, ni React) i cap CDN.
- No utilitzis imatges ni fitxers de so: tot es dibuixa amb l'API de Canvas.
- No utilitzis cap ORM (SQLAlchemy, etc.): només `sqlite3`.
- Només pots crear o modificar fitxers a `app/`, `tests/` i `instance/`, i l'estat de les tasques a `TASKS.md`.
- No modifiquis mai `SPECIFICATIONS.md`, `AGENTS.md`, `requirements.txt` ni `.devcontainer/`.
 - Només pots utilitzar `git add` i `git commit`. Mai `git push`, `git reset`, `git checkout` ni cap altra comanda git.
 - No modifiquis mai la configuració de git (`git config`): fes els commits amb l'usuari ja configurat.
