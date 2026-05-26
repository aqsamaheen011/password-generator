import math
import re
from utils.exceptions import InvalidInputException
from utils.logger import setup_logger

logger = setup_logger(__name__)

class PasswordStrengthChecker:
    """Analyze and score password strength"""
    
    # Strength levels
    VERY_WEAK = 0
    WEAK = 1
    FAIR = 2
    GOOD = 3
    STRONG = 4
    VERY_STRONG = 5
    
    STRENGTH_NAMES = {
        0: "Very Weak",
        1: "Weak",
        2: "Fair",
        3: "Good",
        4: "Strong",
        5: "Very Strong"
    }
    
    def __init__(self):
        # Common patterns to check
        self.common_passwords = {
            'password', '123456', 'password123', '12345678', 'qwerty',
            'abc123', 'letmein', 'welcome', 'monkey', 'dragon'
        }
        
        # Common words
        self.common_words = {
            'admin', 'user', 'root', 'test', 'demo', 'login', 'pass'
        }
    
    def calculate_entropy(self, password):
        """Calculate password entropy in bits"""
        if not password:
            return 0
        
        char_set_size = 0
        
        if re.search(r'[a-z]', password):
            char_set_size += 26
        if re.search(r'[A-Z]', password):
            char_set_size += 26
        if re.search(r'[0-9]', password):
            char_set_size += 10
        if re.search(r'[^a-zA-Z0-9]', password):
            char_set_size += 32
        
        entropy = len(password) * math.log2(char_set_size) if char_set_size > 0 else 0
        return round(entropy, 2)
    
    def check_patterns(self, password):
        """Check for common patterns and weaknesses"""
        issues = []
        
        # Check length
        if len(password) < 8:
            issues.append("Password is too short (less than 8 characters)")
        
        # Check for sequential patterns
        if re.search(r'(012|123|234|345|456|567|678|789|890|abc|bcd|cde)', password.lower()):
            issues.append("Contains sequential patterns")
        
        # Check for repeated characters
        if re.search(r'(.)\1{2,}', password):
            issues.append("Contains repeated characters")
        
        # Check if it's a common password
        if password.lower() in self.common_passwords:
            issues.append("This is a commonly used password")
        
        # Check for common words
        for word in self.common_words:
            if word in password.lower():
                issues.append(f"Contains common word: '{word}'")
        
        # Check for keyboard patterns
        keyboard_patterns = ['qwerty', 'asdfgh', 'zxcvbn', 'qazwsx', 'qweasd']
        for pattern in keyboard_patterns:
            if pattern in password.lower():
                issues.append("Contains keyboard pattern")
                break
        
        return issues
    
    def analyze(self, password):
        """Comprehensive password strength analysis"""
        if not password or not isinstance(password, str):
            raise InvalidInputException("Password must be a non-empty string")
        
        analysis = {
            'password': password[:3] + '*' * (len(password) - 3) if len(password) > 3 else '***',
            'length': len(password),
            'entropy': self.calculate_entropy(password),
            'has_lowercase': bool(re.search(r'[a-z]', password)),
            'has_uppercase': bool(re.search(r'[A-Z]', password)),
            'has_digits': bool(re.search(r'[0-9]', password)),
            'has_symbols': bool(re.search(r'[^a-zA-Z0-9]', password)),
            'issues': self.check_patterns(password),
        }
        
        # Calculate strength score
        score = self.calculate_score(analysis)
        analysis['score'] = score
        analysis['strength'] = self.STRENGTH_NAMES[score]
        analysis['strength_percentage'] = (score / 5) * 100
        
        logger.info(f"Password analysis completed: {analysis['strength']}")
        
        return analysis
    
    def calculate_score(self, analysis):
        """Calculate strength score based on analysis"""
        score = 0
        
        # Length points
        if analysis['length'] >= 8:
            score += 1
        if analysis['length'] >= 12:
            score += 0.5
        if analysis['length'] >= 16:
            score += 0.5
        
        # Character variety points
        if analysis['has_lowercase']:
            score += 0.5
        if analysis['has_uppercase']:
            score += 0.5
        if analysis['has_digits']:
            score += 0.5
        if analysis['has_symbols']:
            score += 0.5
        
        # Deduct for issues
        score -= len(analysis['issues']) * 0.5
        
        # Normalize to 0-5 scale
        final_score = min(5, max(0, score))
        return int(round(final_score))
