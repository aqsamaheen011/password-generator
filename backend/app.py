from flask import Flask, render_template, send_from_directory
from flask_cors import CORS
import os
from config import config
from routes.api import api_bp
from utils.logger import setup_logger

logger = setup_logger(__name__)

def create_app(config_name='development'):
    """Application factory"""
    app = Flask(__name__, 
                template_folder='../frontend',
                static_folder='../frontend/assets',
                static_url_path='/assets')
    
    # Load configuration
    app.config.from_object(config[config_name])
    
    # Enable CORS
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    
    # Register blueprints
    app.register_blueprint(api_bp)
    
    # Serve static files
    @app.route('/')
    def index():
        return send_from_directory('../frontend', 'index.html')
    
    @app.route('/<path:filename>')
    def serve_files(filename):
        """Serve HTML files from frontend"""
        if filename.endswith('.html'):
            return send_from_directory('../frontend', filename)
        return send_from_directory('../frontend/assets', filename)
    
    # Error handlers
    @app.errorhandler(404)
    def not_found(error):
        logger.warning(f"404 error: {error}")
        return {'error': 'Resource not found'}, 404
    
    @app.errorhandler(500)
    def server_error(error):
        logger.error(f"500 error: {error}")
        return {'error': 'Internal server error'}, 500
    
    logger.info(f"Application created with config: {config_name}")
    
    return app

if __name__ == '__main__':
    app = create_app('development')
    logger.info("Starting Password Generator Application")
    app.run(debug=True, host='0.0.0.0', port=5000)
