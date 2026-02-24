"""
Flask Backend Entry Point
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '.env'))

from app.logger import setup_logging, get_logger
setup_logging(
    verbose=os.environ.get('FLASK_DEBUG', 'true').lower() == 'true'
)

logger = get_logger(__name__)

from app import create_app
from app.socket import socketio, init_socketio

app = create_app()
init_socketio(app)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', 'true').lower() == 'true'

    logger.info("Starting server on port %d (debug=%s)", port, debug)

    socketio.run(
        app,
        host='0.0.0.0',
        port=port,
        debug=debug,
        use_reloader=debug,
        allow_unsafe_werkzeug=True
    )
