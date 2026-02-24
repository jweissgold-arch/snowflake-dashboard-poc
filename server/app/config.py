"""
Flask Application Configuration
"""
import os


class Config:
    """Base configuration"""
    SECRET_KEY = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')

    SOCKETIO_MESSAGE_QUEUE = os.environ.get('SOCKETIO_MESSAGE_QUEUE')

    CORS_ORIGINS = '*' if os.environ.get('ENV') == 'nonprod' else [
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'http://localhost:5173',
        'http://127.0.0.1:5173',
    ]

    VERSION = '0.1.0'
    ENVIRONMENT = os.environ.get('FLASK_ENV', 'development')

    IS_SNOWFLAKE_DEPLOYMENT = os.environ.get('IS_SNOWFLAKE_DEPLOYMENT', 'false').lower() == 'true'
    SNOWFLAKE_USER_HEADER = 'Sf-Context-Current-User'
    LOCAL_USER_PLACEHOLDER = os.environ.get('LOCAL_USER_PLACEHOLDER', 'Local Developer')

    USE_MOCK_DATA = os.environ.get('USE_MOCK_DATA', 'false').lower() == 'true'

    SNOWFLAKE_ACCOUNT = os.environ.get('SNOWFLAKE_ACCOUNT')
    SNOWFLAKE_HOST = os.environ.get('SNOWFLAKE_HOST')
    SNOWFLAKE_DATABASE = os.environ.get('SNOWFLAKE_DATABASE')
    SNOWFLAKE_SCHEMA = os.environ.get('SNOWFLAKE_SCHEMA')
    SNOWFLAKE_USER = os.environ.get('SNOWFLAKE_USER')
    SNOWFLAKE_PASSWORD = os.environ.get('SNOWFLAKE_PASSWORD')
    SNOWFLAKE_ROLE = os.environ.get('SNOWFLAKE_ROLE')
    SNOWFLAKE_WAREHOUSE = os.environ.get('SNOWFLAKE_WAREHOUSE')


class DevelopmentConfig(Config):
    DEBUG = True
    ENVIRONMENT = 'development'


class ProductionConfig(Config):
    DEBUG = False
    ENVIRONMENT = 'production'
    SECRET_KEY = os.environ.get('SECRET_KEY')


class TestingConfig(Config):
    TESTING = True
    ENVIRONMENT = 'testing'


config = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'testing': TestingConfig,
    'default': DevelopmentConfig
}


def get_config():
    env = os.environ.get('FLASK_ENV', 'development')
    return config.get(env, config['default'])
