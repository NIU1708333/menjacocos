def obtenir_config(nivell=1):
    velocitat_jugador = min(6.0 * (1 + 0.1 * (nivell - 1)), 9.0)
    velocitat_fantasma = min(5.0 * (1 + 0.1 * (nivell - 1)), 7.5)
    durada_espantat = max(6 - (nivell - 1), 2)
    return {
        "vides_inicials": 3,
        "punts_punt": 10,
        "durada_dispersio": 7,
        "durada_persecucio": 20,
        "velocitat_jugador": round(velocitat_jugador, 1),
        "velocitat_fantasma": round(velocitat_fantasma, 1),
        "durada_espantat": durada_espantat,
        "punts_pindola": 50,
    }
