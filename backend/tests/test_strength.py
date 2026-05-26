import pytest
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.strength_checker import PasswordStrengthChecker
from utils.exceptions import InvalidInputException

@pytest.fixture
def checker():
    return PasswordStrengthChecker()

def test_analyze_weak_password(checker):
    """Test analysis of weak password"""
    analysis = checker.analyze('123456')
    assert analysis['strength'] in checker.STRENGTH_NAMES.values()
    assert analysis['score'] <= 1

def test_analyze_strong_password(checker):
    """Test analysis of strong password"""
    analysis = checker.analyze('MyP@ssw0rd2024!')
    assert 'Upper' in analysis['strength'] or analysis['score'] >= 3

def test_entropy_calculation(checker):
    """Test entropy calculation"""
    entropy1 = checker.calculate_entropy('password')
    entropy2 = checker.calculate_entropy('MyP@ssw0rd2024!')
    assert entropy2 > entropy1

def test_pattern_detection(checker):
    """Test pattern detection"""
    analysis = checker.analyze('qwerty123')
    assert len(analysis['issues']) > 0

def test_character_detection(checker):
    """Test character type detection"""
    analysis = checker.analyze('MyPassword123!')
    assert analysis['has_lowercase']
    assert analysis['has_uppercase']
    assert analysis['has_digits']
    assert analysis['has_symbols']

def test_invalid_input(checker):
    """Test that invalid input raises exception"""
    with pytest.raises((InvalidInputException, Exception)):
        checker.analyze('')
    
    with pytest.raises((InvalidInputException, Exception)):
        checker.analyze(None)
