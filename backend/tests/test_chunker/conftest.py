import os
import pytest
import random
from unittest import mock

from app.services.chunker import normalize, ChunkingError

# FIXTURES
@pytest.fixture(scope="session")
def session_env():
    with pytest.MonkeyPatch.context() as mp:
        mp.setenv("CHUNKING__MAX_CHUNK_CHARS", 40)
        yield

# HELPERS
def fab_document(n_lines: int, width:int=9) -> tuple[str, list[str]]:
    return normalize("".join([f"{'x' * width}\n" for _ in range(n_lines)]))

def fab_document_py(n_funcs: int, width:int=9) -> tuple[str, list[str]]:
    func_total = 1
    out = ""
    for _ in range(n_funcs):
        func_cont = "".join([f"    {'y'*width}\n" for _ in range(width)])
        func_def = f"def {'x' * func_total}():\n    '''\n{func_cont}    '''\n    pass\n"
        out += func_def
        func_total += 1
    return normalize(out)

def bad_chunker(text, language):
    raise ChunkingError