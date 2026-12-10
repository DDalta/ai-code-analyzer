import os
import pytest
import random
from unittest import mock

from app.services.chunker import normalize

# FIXTURES
@pytest.fixture(scope="session")
def session_env():
    with pytest.MonkeyPatch.context() as mp:
        mp.setenv("CHUNKING__MAX_CHUNK_CHARS", 40)
        yield

# HELPERS
def fab_document(n_lines: int, seed: int = 42) -> tuple[str, list[str]]:
    random.seed(seed)
    return normalize("".join([f"{'x' * random.randint(1, 9)}\n" for _ in range(n_lines)]))

def fab_document_py(n_funcs: int, seed: int = 42) -> tuple[str, list[str]]:
    random.seed(seed)
    func_total = 1
    out = ""
    for _ in range(n_funcs):
        func_cont = "".join([f"    {'y'*random.randint(1, 9)}\n" for _ in range(random.randint(1, 5))])
        func_def = f"def {'x' * func_total}():\n    '''\n{func_cont}    '''\n    pass\n"
        out += func_def
        func_total += 1
    return normalize(out)
