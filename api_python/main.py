"""
Arquivo principal para iniciar o serviço Flask
"""
from app import create_app
import os

if __name__ == '__main__':
    app = create_app()
    port = int(os.environ.get('PORT', 7748))
    app.run(host='0.0.0.0', port=port, debug=True)
