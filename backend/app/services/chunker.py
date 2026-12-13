import logging
from dataclasses import dataclass, field
from bisect import bisect_right
from uuid import uuid4

from chonkie import CodeChunker
from chonkie.types import Chunk as ChonkieChunk

from app.config import settings

logger = logging.getLogger(__name__)

class ChunkingError(Exception):
    pass
class ChunkValidationError(Exception):
    pass

# Types
@dataclass(frozen=True)
class RangeUnit:
    """Represents a document slice defined by line ranges."""
    start_line: int
    end_line: int

@dataclass
class Chunk:
    index: int
    text: str = field(repr=False)
    start_line: int
    end_line: int
    split: bool = field(default=False) # True if a RangeUnit exceeded the character limit and split as a result.
    id: str = field(default_factory=lambda: f"jobchnk_{uuid4().hex}")

    def __repr__(self):
        return f"Chunk {self.index}:\n   Lines: {self.start_line}->{self.end_line}\n    {len(self.text)} chars\n    Split: {self.split}"


# Segmenters
def _chunk_chonkie(text: str, language: str) -> list[ChonkieChunk]:
    chunker = CodeChunker(
        language=language,
        tokenizer = "character",
        chunk_size = settings.chunking.max_chunk_chars,
        min_characters_per_chunk=settings.chunking.min_chunk_chars
    )
    raw_chunks = chunker.chunk(text)

    if not raw_chunks:
        raise ChunkingError("Chonkie returned no chunks")
    
    # for chunk in raw_chunks:
    #     if text[chunk.start_index:chunk.end_index] != chunk.text:
    #         raise ChunkingError("Chonkie offsets don't match text")

    return raw_chunks

def _chunk_by_lines(lines: list[str], max_size: int) -> list[int]:
    start_line_offsets: list[int] = [1]
    
    s = 1
    for i in range(1, len(lines) + 1):
        if not len("".join(lines[s - 1:i])) <= max_size:
            start_line_offsets.append(s)
            s = i
    return start_line_offsets

# Services
def normalize(text: str) -> tuple[str, list[str]]:
    """Returns the normalization and lines from the text content."""
    norm = text.replace("\r\n", "\n").replace("\r", "\n")
    split = norm.split("\n")

    # dont want last line to have a newline char
    lines = [l + "\n" for l in split[:-1]]
    if split[-1]: lines += [split[-1]]
    return norm, lines

def get_line_offsets(text: str) -> list[int]:
    """Returns the starting character offset of each line in the text."""
    offsets = [0]
    for i, char in enumerate(text):
        if char == "\n":
            offsets.append(i + 1)
    return offsets

def get_line_ranges(start_line_offsets: list[int], n_lines: int) -> list[RangeUnit]:
    """Returns a list of RangeUnits from a list of offsets of first line from each chunk slice."""
    if not start_line_offsets: return []
    end_lines = [s - 1 for s in start_line_offsets[1:]] + [n_lines]
    
    return [RangeUnit(s, e) for s, e in zip(start_line_offsets, end_lines)]

def build_chunks(ranges: list[RangeUnit], content_lines: list[str], max_size: int) -> list[Chunk]:
    """Builds chunks from a list of line ranges. Merges ranges that fit within the chunk character limit and splits if they exceed it."""
    curr_range: RangeUnit | None = None
    chunks_out: list[Chunk] = []
    chunk_index = 0

    def get_text(start, end) -> str:
        """Gets full content from line range"""
        return "".join(content_lines[start-1:end])

    def build_chunk(range: RangeUnit, content: str, split: bool = False) -> None:
        """Builds a chunk."""
        nonlocal chunk_index
        chunk = Chunk(
            index = chunk_index,
            text = content,
            start_line = range.start_line,
            end_line = range.end_line,
            split = split
        )
        chunks_out.append(chunk)
        chunk_index += 1

    def flush_range() -> None:
        """Builds a chunk from the current line range and resets current range."""
        nonlocal curr_range
        if not curr_range: return
        build_chunk(curr_range, get_text(curr_range.start_line, curr_range.end_line))
        curr_range = None

    def split_range(start: int, end: int) -> None:
        """Splits a line range."""
        nonlocal curr_range
        s: int = start
        content: str = ""
        for l in range(start, end + 1):
            line: str = get_text(l, l)

            # check if line itself can fit in a chunk
            if len(line) <= max_size:
                # if line + accumulated content fits in a chunk
                if len(content + line) <= max_size:
                    content += line
                else:
                    # merging would go over limit, flush accumulated content into new chunk and reset
                    build_chunk(RangeUnit(s, l - 1), content, split=True)
                    content = line
                    s = l
            else:
                # line itself is bigger than max_size, split the line.
                for c in range(0, len(line), max_size):
                    build_chunk(RangeUnit(l, l), line[c:c + max_size], split=True)
                s = l + 1

        # remaining lines fit in a chunk. Add them to the current range.
        if s <= end:
            curr_range = RangeUnit(s, end)

    for r in ranges:
        start = r.start_line
        end = r.end_line

        # if range of lines is under the max size
        if len(get_text(start, end)) <= max_size:
            # if range of lines + accumulated range of lines fits under max size
            if curr_range and len(get_text(curr_range.start_line, end)) <= max_size:
                curr_range = RangeUnit(curr_range.start_line, end)
            else:
                flush_range()
                curr_range = RangeUnit(start, end)
        else:
            # range of lines is too big, flush current accumulated range then split new range
            flush_range()
            split_range(start, end)

    flush_range()

    return chunks_out

def run_chunker(text: str, lines: list[str], language: str, max_size: int, chunker=_chunk_chonkie) -> list[Chunk]:
    """Attempts to run the Chonkie method. Runs fallback chunker if fails."""
    line_offsets = get_line_offsets(text)

    def attempt_chunker() -> list[ChonkieChunk]:
        """Attempts chunking through Chonkie."""
        try:
            return chunker(text, language)
        except Exception as e:
            logger.warning(f"Chonkie failed: {e}")
            raise ChunkingError(f"Chonkie failed: {e}") from e

    try:
        raw_chunks = attempt_chunker()
        start_line_offsets = sorted({bisect_right(line_offsets, c.start_index) for c in raw_chunks}) # get the starting line for each chunk
    except Exception as e:
        logger.warning(f"Error occured while attempting Chonkie procedure: {e}. Running fallback chunker...")
        start_line_offsets = _chunk_by_lines(lines, max_size)

    line_ranges = get_line_ranges(start_line_offsets, len(lines))
    return build_chunks(line_ranges, lines, max_size)

def chunk_document(text: str, filename: str, language: str) -> list[Chunk]:
    """Chunks text."""
    content, content_lines = normalize(text)
    if not content.strip():
        raise ValueError("File is empty.")

    try:
        chunks = run_chunker(content, content_lines, language, settings.max_chunk_chars)
        return chunks
    except Exception as e:
        logger.exception(f"Unexpected error while chunking file: {filename}: {e}")
        raise ChunkingError(f"Chunking failed for file: {filename}: {e}") from e