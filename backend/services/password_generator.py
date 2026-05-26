import random
import string
from config import Config
from utils.exceptions import InvalidLengthException, NoCharacterTypeException
from utils.logger import setup_logger

logger = setup_logger(__name__)

class PasswordGenerator:
    """Core password generation service"""
    
    def __init__(self):
        self.config = Config()
    
    def generate(self, length=16, use_uppercase=True, use_lowercase=True, 
                use_digits=True, use_symbols=False, exclude_ambiguous=False,
                custom_chars=None):
        """
        Generate a secure random password.
        
        Args:
            length: Password length (8-128)
            use_uppercase: Include A-Z
            use_lowercase: Include a-z
            use_digits: Include 0-9
            use_symbols: Include special characters
            exclude_ambiguous: Exclude i, l, 1, L, o, 0, O
            custom_chars: Custom character set to use
        
        Returns:
            Generated password string
        """
        
        # Validate inputs
        if not (Config.MIN_LENGTH <= length <= Config.MAX_LENGTH):
            raise InvalidLengthException(
                f"Length must be between {Config.MIN_LENGTH} and {Config.MAX_LENGTH}"
            )
        
        # Build character set
        if custom_chars:
            char_set = custom_chars
        else:
            char_set = ''
            
            if use_lowercase:
                char_set += Config.LOWERCASE
            if use_uppercase:
                char_set += Config.UPPERCASE
            if use_digits:
                char_set += Config.DIGITS
            if use_symbols:
                char_set += Config.SYMBOLS
        
        if not char_set:
            raise NoCharacterTypeException("At least one character type must be selected")
        
        # Exclude ambiguous characters if requested
        if exclude_ambiguous:
            char_set = ''.join(c for c in char_set if c not in Config.AMBIGUOUS)
        
        if not char_set:
            raise NoCharacterTypeException(
                "No characters available after excluding ambiguous characters"
            )
        
        # Generate password
        password = ''.join(random.choice(char_set) for _ in range(length))
        
        logger.info(f"Password generated successfully (length: {length})")
        
        return password
    
    def generate_multiple(self, count=5, **kwargs):
        """Generate multiple passwords with same settings"""
        if count < 1 or count > 100:
            raise InvalidLengthException("Count must be between 1 and 100")
        
        passwords = [self.generate(**kwargs) for _ in range(count)]
        logger.info(f"Generated {count} passwords")
        return passwords
