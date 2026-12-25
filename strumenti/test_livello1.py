"""Gioca il livello 1 intero, dal prologo alla festa finale, e fallisce se si blocca o compare un errore.

Usa il giocatore simulato «attento» di prove/telefono/simula_giocatori.py, che segue la mano guida:
così il test resta valido anche quando un minigioco cambia. Dura circa un minuto.

Uso:  python3 strumenti/test_livello1.py [tipo di giocatore]
"""
import os
import subprocess
import sys

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
tipo = sys.argv[1] if len(sys.argv) > 1 else "attento"
sys.exit(subprocess.call([sys.executable, os.path.join(RADICE, "prove", "telefono", "simula_giocatori.py"), "--tappe", "1:tutto", "--tipi", tipo]))
