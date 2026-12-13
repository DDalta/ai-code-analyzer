import pytest
from tests.test_chunker.conftest import fab_document, fab_document_py, bad_chunker
from app.services.chunker import *


# BUILD CHUNKS FROM RANGE TESTS
def test_small_ranges_into_one_chunk():
    """All RangeUnits should merge into one chunk."""
    _, lines = fab_document(8) # 80 chars
    ranges = [RangeUnit(1, 2), RangeUnit(3, 4), RangeUnit(5, 6), RangeUnit(7, 8)]
    chunks = build_chunks(ranges, lines, 1000)
    assert([(c.start_line, c.end_line) for c in chunks] == [(1, 8)])

def test_range_doesnt_fit_starts_new_chunk():
    """Second RangeUnit exceeds character limit. First RangeUnit is flushed then start building new chunk."""
    _, lines = fab_document(6) # 60 chars
    ranges = [RangeUnit(1, 4), RangeUnit(5, 6)]
    chunks = build_chunks(ranges, lines, 40)
    assert([(c.start_line, c.end_line) for c in chunks] == [(1, 4), (5, 6)])
    assert(not any(c.split for c in chunks))

def test_oversized_range_split_into_chunks():
    """RangeUnit is too large and should be split into two chunks."""
    _, lines = fab_document(10) # 100 chars
    chunks = build_chunks([RangeUnit(1, 10)], lines, 50)
    assert(len(chunks) == 2)
    assert(chunks[0].split == True)
    assert(all(len(c.text) == 50 for c in chunks))

def test_oversized_line_split_into_chunks():
    """Single line exceeds char limit and should be split into new chunks"""
    _, lines = normalize(f"xxxxx\nxxxxx\nxxxxx\nxxxxx\n{'x'*49}\nxxxxx\nxxxxx")
    chunks = build_chunks([RangeUnit(1, 4), RangeUnit(5, 7)], lines, 25)
    assert(len(chunks) == 4)
    assert([c.split for c in chunks] == [False, True, True, False])
    assert(all(len(c.text) == 25 for c in chunks[1:3]))

# FALLBACK TEST

def test_chonkie_failure_and_falls_back(caplog):
    """When Chonkie fails, the fallback should run so the text is still chunked."""
    text, lines = fab_document(10)
    chunks = run_chunker(text, lines, "python", 20, bad_chunker)
    assert("Running fallback chunker..." in caplog.text)
    assert(len(chunks) == 5)
    assert(all(len(c.text) == 20 for c in chunks))