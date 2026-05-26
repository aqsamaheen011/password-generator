class PasswordGeneratorException(Exception):
    """Base exception for password generator"""
    pass

class InvalidLengthException(PasswordGeneratorException):
    """Raised when password length is invalid"""
    pass

class NoCharacterTypeException(PasswordGeneratorException):
    """Raised when no character types are selected"""
    pass

class InvalidInputException(PasswordGeneratorException):
    """Raised when input validation fails"""
    pass

class StrengthAnalysisException(PasswordGeneratorException):
    """Raised when strength analysis fails"""
    pass
