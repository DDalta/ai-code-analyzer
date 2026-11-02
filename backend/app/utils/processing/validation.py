'''
Check an upload before sending to it to the LLM.
'''

from app.core.exceptions import EmptyFile, FileTooLarge, NotTextFile, UnsupportedFileType
from app.utils.processing.language import detect_language

def validate_upload(filename: str, data: bytes, max_bytes: int) -> str:
    '''Return the file's text, or raise error if file is not valid.'''
    if len(data) > max_bytes:
        raise FileTooLarge(f'File is over the {max_bytes // 1000} KB limit.')
    if not data.strip():
        raise EmptyFile('The file is empty.')
    if detect_language(filename) is None:
        raise UnsupportedFileType('Only text and source-code files are supported.')
    if b"\x00" in data: # NUL bytes almost never appear in real text files.
        raise NotTextFile('This looks like a binary file, not text')

    try:
        return data.decode('utf-8')
    except UnicodeDecodeError:
        raise NotTextFile('The file is not valid UTF-8 text.')