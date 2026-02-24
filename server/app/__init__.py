"""
Flask Application Factory
"""
from flask import Flask
from flask_cors import CORS

from .config import get_config


def create_app(config_class=None):
    """Application factory pattern for Flask."""
    app = Flask(__name__)

    if config_class is None:
        config_class = get_config()
    app.config.from_object(config_class)

    CORS(app, origins=app.config.get('CORS_ORIGINS', ['*']))

    register_routes(app)

    return app


def register_routes(app):
    """Register HTTP routes (health check, etc.)"""

    @app.route('/')
    def index():
        return {
            'status': 'ok',
            'version': app.config.get('VERSION', '0.1.0'),
            'environment': app.config.get('ENVIRONMENT', 'development'),
        }

    @app.route('/health')
    def health():
        return {'status': 'healthy'}
