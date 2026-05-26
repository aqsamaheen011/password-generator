import pytest
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from services.password_generator import PasswordGenerator
from utils.exceptions import InvalidLengthException, NoCharacterTypeException

@pytest.fixture
def generator():
    return PasswordGenerator()

def test_generate_default(generator):
    """Test default password generation"""
    password = generator.generate()
    assert len(password) == 16
    assert password.isalnum()

def test_generate_custom_length(generator):
    """Test password generation with custom length"""
    password = generator.generate(length=20)
    assert len(password) == 20

def test_generate_with_symbols(generator):
    """Test password generation with symbols"""
    password = generator.generate(length=20, use_symbols=True)
    assert len(password) == 20

def test_invalid_length(generator):
    """Test invalid length raises exception"""
    with pytest.raises(InvalidLengthException):
        generator.generate(length=5)
    
    with pytest.raises(InvalidLengthException):
        generator.generate(length=200)

def test_no_character_type(generator):
    """Test that selecting no character types raises exception"""
    with pytest.raises(NoCharacterTypeException):
        generator.generate(
            use_uppercase=False,
            use_lowercase=False,
            use_digits=False,
            use_symbols=False
        )

def test_exclude_ambiguous(generator):
    """Test ambiguous character exclusion"""
    password = generator.generate(
        length=100,
        exclude_ambiguous=True,
        use_lowercase=True
    )
    ambiguous = 'il1Lo0O'
    for char in ambiguous:
        assert char not in password

def test_generate_multiple(generator):
    """Test batch password generation"""
    passwords = generator.generate_multiple(count=5)
    assert len(passwords) == 5
    assert all(len(p) == 16 for p in passwords)
    assert len(set(passwords)) == 5  # All unique
