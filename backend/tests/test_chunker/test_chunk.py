import pytest
from tests.test_chunker.conftest import fab_document, fab_document_py
from app.services.chunker import *


# BUILD CHUNKS FROM RANGE TESTS
def test_small_ranges_into_one_chunk():
    """All RangeUnits should merge into one chunk."""
    text, lines = fab_document(8)
    ranges = [RangeUnit(1, 2), RangeUnit(3, 4), RangeUnit(5, 6), RangeUnit(7, 8)]
    chunks = build_chunks(ranges, lines, 1000)
    assert([(c.start_line, c.end_line) for c in chunks] == [(1, 8)])


def test_range_doesnt_fit_creates_new_chunk():
    """Second RangeUnit exceeds character limit. First RangeUnit is flushed then start building new chunk."""
    text, lines = fab_document(12)

def test_oversized_range_split_into_chunks():
    """RangeUnit is too large and should be split into two chunks."""
    pass

def test_oversized_line_split_into_chunks():
    pass

# CHONKIE TESTS
def test_chonkie_successful():
    pass

def test_chonkie_failure_and_falls_back():
    pass

# MISC
def test_empty_file_rejected():
    pass

def test_too_many_chunks_rejected():
    pass