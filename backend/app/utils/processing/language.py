'''Map a filename to a language name. Pure function: text in, text out.'''

from pathlib import PurePath

EXTENSION_TO_LANGUAGE = {
    ".py": "python",
    ".js": "javascript",
    ".jsx": "javascript",
    ".ts": "typescript",
    ".tsx": "typescript",
    ".java": "java",
    ".go": "go",
    ".rs": "rust",
    ".c": "c",
    ".h": "c",
    ".cpp": "cpp",
    ".cs": "csharp",
    ".rb": "ruby",
    ".php": "php",
    ".sh": "shell",
    ".sql": "sql",
    ".html": "html",
    ".css": "css",
    ".json": "json",
    ".yaml": "yaml",
    ".yml": "yaml",
    ".md": "markdown",
    ".txt": "text",
}


def detect_language(filename: str) -> str | None:
    '''Return e.g. "python", or None if we don't support this extension.'''
    return EXTENSION_TO_LANGUAGE.get(PurePath(filename).suffix.lower())
