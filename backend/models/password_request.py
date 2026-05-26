from pydantic import BaseModel, Field, validator
from typing import Optional
from config import Config
from utils.exceptions import InvalidInputException

class PasswordGenerationRequest(BaseModel):
    """Request model for password generation"""
    length: int = Field(default=16, ge=Config.MIN_LENGTH, le=Config.MAX_LENGTH)
    use_uppercase: bool = Field(default=True)
    use_lowercase: bool = Field(default=True)
    use_digits: bool = Field(default=True)
    use_symbols: bool = Field(default=False)
    exclude_ambiguous: bool = Field(default=False)
    custom_chars: Optional[str] = Field(default=None)
    
    @validator('custom_chars')
    def validate_custom_chars(cls, v):
        if v and (not isinstance(v, str) or len(v) < 2):
            raise ValueError('Custom characters must be a string with at least 2 characters')
        return v

class PasswordStrengthRequest(BaseModel):
    """Request model for password strength analysis"""
    password: str = Field(..., min_length=1, max_length=500)

class BatchGenerationRequest(BaseModel):
    """Request model for batch password generation"""
    count: int = Field(default=5, ge=1, le=100)
    length: int = Field(default=16, ge=Config.MIN_LENGTH, le=Config.MAX_LENGTH)
    use_uppercase: bool = Field(default=True)
    use_lowercase: bool = Field(default=True)
    use_digits: bool = Field(default=True)
    use_symbols: bool = Field(default=False)
    exclude_ambiguous: bool = Field(default=False)

class PasswordGenerationResponse(BaseModel):
    """Response model for password generation"""
    password: str
    length: int
    strength: str
    entropy: float

class BatchGenerationResponse(BaseModel):
    """Response model for batch generation"""
    count: int
    passwords: list
    timestamp: str

class AnalysisResponse(BaseModel):
    """Response model for strength analysis"""
    password: str
    length: int
    strength: str
    strength_percentage: float
    entropy: float
    has_lowercase: bool
    has_uppercase: bool
    has_digits: bool
    has_symbols: bool
    issues: list
    score: int
