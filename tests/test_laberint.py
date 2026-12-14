from app.laberint import LABERINT_NIVELL_1, validar_laberint


def test_gs03_laberint_files_longitud_diferent():
    files = ["#####", "#P.#", "#####"]
    errors = validar_laberint(files)
    assert "Les files del laberint han de tenir la mateixa longitud" in errors


def test_gs04_laberint_sense_jugador_i_simbol_desconegut():
    files = ["#####", "#.X.#", "#####"]
    errors = validar_laberint(files)
    assert "El laberint ha de tenir exactament una posició inicial del jugador" in errors
    assert "Símbol desconegut al laberint: X" in errors


def test_laberint_nivell_1_valid():
    assert validar_laberint(LABERINT_NIVELL_1) == []
    assert len(LABERINT_NIVELL_1) == 21
    assert all(len(fila) == 19 for fila in LABERINT_NIVELL_1)
    assert sum(fila.count("F") for fila in LABERINT_NIVELL_1) == 2
    assert sum(fila.count("o") for fila in LABERINT_NIVELL_1) == 0
