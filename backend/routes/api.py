from flask import Blueprint, request, jsonify
from datetime import datetime
from services.password_generator import PasswordGenerator
from services.strength_checker import PasswordStrengthChecker
from models.password_request import (
    PasswordGenerationRequest, PasswordStrengthRequest,
    BatchGenerationRequest, PasswordGenerationResponse,
    AnalysisResponse
)
from utils.exceptions import PasswordGeneratorException
from utils.logger import setup_logger

api_bp = Blueprint('api', __name__, url_prefix='/api')
logger = setup_logger(__name__)

pwd_gen = PasswordGenerator()
strength_checker = PasswordStrengthChecker()

@api_bp.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'timestamp': datetime.now().isoformat(),
        'version': '1.0.0'
    }), 200

@api_bp.route('/generate', methods=['POST'])
def generate_password():
    """Generate a single password"""
    try:
        data = request.get_json()
        request_model = PasswordGenerationRequest(**data)
        
        # Generate password
        password = pwd_gen.generate(
            length=request_model.length,
            use_uppercase=request_model.use_uppercase,
            use_lowercase=request_model.use_lowercase,
            use_digits=request_model.use_digits,
            use_symbols=request_model.use_symbols,
            exclude_ambiguous=request_model.exclude_ambiguous,
            custom_chars=request_model.custom_chars
        )
        
        # Analyze strength
        analysis = strength_checker.analyze(password)
        
        response = {
            'password': password,
            'length': len(password),
            'strength': analysis['strength'],
            'entropy': analysis['entropy'],
            'score': analysis['score'],
            'timestamp': datetime.now().isoformat()
        }
        
        logger.info(f"Generated password with strength: {analysis['strength']}")
        return jsonify(response), 200
        
    except PasswordGeneratorException as e:
        logger.error(f"Password generation error: {str(e)}")
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        logger.error(f"Unexpected error in generate_password: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@api_bp.route('/batch-generate', methods=['POST'])
def batch_generate():
    """Generate multiple passwords"""
    try:
        data = request.get_json()
        request_model = BatchGenerationRequest(**data)
        
        # Generate passwords
        passwords = pwd_gen.generate_multiple(
            count=request_model.count,
            length=request_model.length,
            use_uppercase=request_model.use_uppercase,
            use_lowercase=request_model.use_lowercase,
            use_digits=request_model.use_digits,
            use_symbols=request_model.use_symbols,
            exclude_ambiguous=request_model.exclude_ambiguous
        )
        
        # Analyze each password
        analyzed_passwords = []
        for pwd in passwords:
            analysis = strength_checker.analyze(pwd)
            analyzed_passwords.append({
                'password': pwd,
                'strength': analysis['strength'],
                'entropy': analysis['entropy'],
                'score': analysis['score']
            })
        
        response = {
            'count': request_model.count,
            'passwords': analyzed_passwords,
            'timestamp': datetime.now().isoformat()
        }
        
        logger.info(f"Generated batch of {request_model.count} passwords")
        return jsonify(response), 200
        
    except PasswordGeneratorException as e:
        logger.error(f"Batch generation error: {str(e)}")
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        logger.error(f"Unexpected error in batch_generate: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

@api_bp.route('/analyze', methods=['POST'])
def analyze_password():
    """Analyze password strength"""
    try:
        data = request.get_json()
        request_model = PasswordStrengthRequest(**data)
        
        # Analyze password
        analysis = strength_checker.analyze(request_model.password)
        
        response = {
            'length': analysis['length'],
            'strength': analysis['strength'],
            'strength_percentage': analysis['strength_percentage'],
            'score': analysis['score'],
            'entropy': analysis['entropy'],
            'has_lowercase': analysis['has_lowercase'],
            'has_uppercase': analysis['has_uppercase'],
            'has_digits': analysis['has_digits'],
            'has_symbols': analysis['has_symbols'],
            'issues': analysis['issues'],
            'recommendations': get_recommendations(analysis)
        }
        
        logger.info(f"Analyzed password strength: {analysis['strength']}")
        return jsonify(response), 200
        
    except PasswordGeneratorException as e:
        logger.error(f"Analysis error: {str(e)}")
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        logger.error(f"Unexpected error in analyze_password: {str(e)}")
        return jsonify({'error': 'Internal server error'}), 500

def get_recommendations(analysis):
    """Get recommendations based on analysis"""
    recommendations = []
    
    if analysis['length'] < 12:
        recommendations.append("Increase password length to at least 12 characters")
    
    if not analysis['has_uppercase']:
        recommendations.append("Add uppercase letters (A-Z)")
    
    if not analysis['has_lowercase']:
        recommendations.append("Add lowercase letters (a-z)")
    
    if not analysis['has_digits']:
        recommendations.append("Add numbers (0-9)")
    
    if not analysis['has_symbols']:
        recommendations.append("Add special characters (!@#$%^&*)")
    
    if analysis['score'] < 3:
        recommendations.append("Create a stronger password with more variety")
    
    return recommendations

@api_bp.route('/config', methods=['GET'])
def get_config():
    """Get password generation configuration"""
    from config import Config
    
    return jsonify({
        'min_length': Config.MIN_LENGTH,
        'max_length': Config.MAX_LENGTH,
        'default_length': Config.DEFAULT_LENGTH,
        'available_character_sets': {
            'lowercase': Config.LOWERCASE,
            'uppercase': Config.UPPERCASE,
            'digits': Config.DIGITS,
            'symbols': Config.SYMBOLS
        }
    }), 200

# Routes package
