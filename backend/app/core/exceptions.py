'''
Custom exceptions.
'''

'''AppError subclasses happen while handling an HTTP request.'''
class AppError(Exception):
    status_code = 400
    code = 'bad_request'

    def __init__(self, message: str):
        self.message = message

class EmptyFile(AppError):
    status_code = 400
    code = 'empty_file'

class NotTextFile(AppError):
    status_code = 400
    code = 'not_text'

class FileTooLarge(AppError):
    status_code = 413
    code = 'file_too_large'

class UnsupportedFileType(AppError):
    status_code = 415
    code = 'unsupported_type'

class JobNotFound(AppError):
    status_code = 404
    code = 'job_not_found'


class LLMError(Exception):
    '''Anything that goes wrong talking to the AI provider.'''