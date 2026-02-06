"""
Controller principal com as rotas da API
"""
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from werkzeug.utils import secure_filename
import os
import uuid
import re
from datetime import datetime
from queue import Queue
import threading
from openai import OpenAI
from dotenv import load_dotenv
import base64
from PIL import Image
import io
import bcrypt
import json
from datetime import datetime, timedelta
# Import PyJWT - precisa estar instalado: pip install PyJWT==2.8.0
try:
    import jwt
    # Verificar se tem o método encode (PyJWT)
    if not hasattr(jwt, 'encode'):
        raise AttributeError("PyJWT não está instalado. Execute: pip install PyJWT==2.8.0")
except ImportError:
    raise ImportError("PyJWT não está instalado. Execute: pip install PyJWT==2.8.0")
from database.database import check_email_exists, check_cpf_exists, create_user, get_user_by_email, update_user_active

# Carregar variáveis de ambiente
load_dotenv()

# Configurações
UPLOAD_FOLDER = 'images'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
MAX_FILE_SIZE = 16 * 1024 * 1024  # 16MB

# Criar pasta de imagens se não existir
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# Fila para processamento assíncrono
analysis_queue = Queue()
processing_threads = []
max_workers = 3  # Número máximo de threads de processamento

# Cliente OpenAI
openai_client = None

def init_openai():
    """Inicializa o cliente OpenAI"""
    global openai_client
    api_key = os.getenv('OPENAI_API_KEY')
    if not api_key:
        raise ValueError("OPENAI_API_KEY não encontrada nas variáveis de ambiente")
    openai_client = OpenAI(api_key=api_key)

def allowed_file(filename):
    """Verifica se o arquivo tem extensão permitida"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def get_public_url(filename):
    """Retorna a URL pública da imagem (use a variável BASE_URL no .env)"""
    base_url = os.getenv('BASE_URL')
    if not base_url:
        raise ValueError("Configure BASE_URL no .env com a URL base da sua API (ex: https://api.seudominio.com.br)")
    return f"{base_url.rstrip('/')}/images/{filename}"

def worker():
    """Worker thread para processar análises da fila"""
    while True:
        try:
            task = analysis_queue.get()
            if task is None:  # Sinal para parar
                break
            
            task_id, data, callback = task
            try:
                result = analyze_vehicle(data)
                callback(task_id, result, None)
            except Exception as e:
                callback(task_id, None, str(e))
            finally:
                analysis_queue.task_done()
        except Exception as e:
            print(f"Erro no worker: {e}")

def start_workers():
    """Inicia as threads worker"""
    for _ in range(max_workers):
        thread = threading.Thread(target=worker, daemon=True)
        thread.start()
        processing_threads.append(thread)

def structure_analysis_to_json(analysis_text):
    """Estrutura a análise de texto em JSON usando OpenAI"""
    try:
        structure_prompt = f"""Você recebeu uma análise de veículo em texto livre. Sua tarefa é extrair as informações e estruturar em um JSON válido seguindo EXATAMENTE este formato:

{{
    "preco_mercado": {{
        "min": 0,
        "max": 0,
        "moeda": "BRL",
        "observacoes": ""
    }},
    "preco_pagar": {{
        "min": 0,
        "max": 0,
        "moeda": "BRL",
        "observacoes": ""
    }},
    "problemas": [
        {{
            "tipo": "",
            "descricao": "",
            "severidade": "leve|moderado|grave|critico",
            "custo_estimado": 0
        }}
    ],
    "custos_manutencao": [
        {{
            "item": "",
            "descricao": "",
            "custo_estimado": 0,
            "prioridade": "baixa|media|alta|urgente"
        }}
    ],
    "condicoes_gerais": {{
        "estado_geral": "excelente|bom|regular|ruim|pessimo",
        "descricao": "",
        "quilometragem_estimada": "",
        "conservacao": "excelente|boa|regular|ruim"
    }},
    "recomendacoes": [
        ""
    ],
    "resumo": ""
}}

REGRAS IMPORTANTES PARA EXTRAÇÃO:

1. PREÇO DE MERCADO (preco_mercado):
   - Extraia o valor FIPE ou valor de mercado mencionado na análise
   - Se houver range, use min e max. Se for valor único, coloque em ambos.
   - Este é o valor de referência baseado na tabela FIPE

2. PREÇO A PAGAR (preco_pagar) - VALIDAÇÃO CRÍTICA:
   - Extraia o valor recomendado a pagar mencionado na análise
   - VALIDE se o valor é REALISTA comparado ao preco_mercado
   - O preco_pagar deve ser aproximadamente: preco_mercado - custos_totais - (10% a 20% de desconto)
   - Se o valor extraído estiver muito abaixo (menos de 50% do preco_mercado), ajuste para um valor mais realista
   - Exemplo: Se preco_mercado é R$ 100.000 e custos são R$ 32.000, preco_pagar deve estar entre R$ 40.000 e R$ 55.000 (NÃO R$ 10.000 ou R$ 20.000)

3. PROBLEMAS E CUSTOS:
   - Extraia TODOS os problemas identificados com seus custos estimados
   - Some todos os custos para validar se o preco_pagar faz sentido
   - Severidade deve refletir a gravidade real do problema

4. VALIDAÇÃO FINAL:
   - Verifique se preco_pagar + custos_totais + desconto está próximo de preco_mercado
   - Se não estiver, ajuste o preco_pagar para um valor mais realista
   - Valores muito baixos só são aceitáveis em casos extremos de danos críticos

5. FORMATAÇÃO:
   - Se algum valor não for encontrado, use valores padrão (0 para números, "" para strings, [] para arrays)
   - Para preços, extraia valores numéricos SEM pontos ou vírgulas (ex: 50000, não 50.000)
   - Retorne APENAS o JSON válido, sem markdown, sem explicações, sem texto adicional
   - O JSON deve ser válido e parseável

Análise recebida:
{analysis_text}

JSON estruturado:"""

        structure_messages = [
            {
                "role": "system",
                "content": """Você é um especialista em extrair informações estruturadas de análises de veículos e converter para JSON válido. 

IMPORTANTE - VALIDAÇÃO DE VALORES:
- Sempre valide se o preco_pagar é REALISTA comparado ao preco_mercado
- O preco_pagar deve considerar: preco_mercado - custos_totais - desconto (10-20%)
- Se valores estiverem muito abaixo, ajuste para valores mais realistas
- Valores muito baixos (menos de 50% da FIPE) só são aceitáveis em casos extremos

Sempre retorne apenas JSON válido, sem markdown ou texto adicional."""
            },
            {
                "role": "user",
                "content": structure_prompt
            }
        ]
        
        # Chamar OpenAI para estruturar
        structure_response = openai_client.chat.completions.create(
            model="gpt-4o",
            messages=structure_messages,
            response_format={"type": "json_object"},
            temperature=0.3,
            max_tokens=2000
        )
        
        structured_text = structure_response.choices[0].message.content
        
        # Remover markdown se houver
        structured_text = structured_text.strip()
        if structured_text.startswith("```json"):
            structured_text = structured_text[7:]
        if structured_text.startswith("```"):
            structured_text = structured_text[3:]
        if structured_text.endswith("```"):
            structured_text = structured_text[:-3]
        structured_text = structured_text.strip()
        
        # Parsear JSON
        structured_data = json.loads(structured_text)
        
        # Validar estrutura obrigatória
        required_fields = ['preco_mercado', 'preco_pagar', 'problemas', 'custos_manutencao', 'condicoes_gerais', 'recomendacoes', 'resumo']
        for field in required_fields:
            if field not in structured_data:
                raise ValueError(f"Campo obrigatório '{field}' não encontrado no JSON estruturado")
        
        # Validar tipos
        if not isinstance(structured_data['problemas'], list):
            structured_data['problemas'] = []
        if not isinstance(structured_data['custos_manutencao'], list):
            structured_data['custos_manutencao'] = []
        if not isinstance(structured_data['recomendacoes'], list):
            structured_data['recomendacoes'] = []
        
        return structured_data
        
    except json.JSONDecodeError as e:
        print(f"Erro ao parsear JSON estruturado: {e}")
        try:
            print(f"Resposta recebida: {structured_text[:500]}")
        except:
            print("Resposta não disponível")
        raise ValueError(f"Erro ao estruturar análise em JSON: {str(e)}")
    except Exception as e:
        print(f"Erro ao estruturar análise: {e}")
        raise ValueError(f"Erro ao estruturar análise: {str(e)}")

def analyze_vehicle(data):
    """Analisa o veículo usando OpenAI"""
    modelo = data.get('modelo', '')
    ano = data.get('ano', '')
    observacoes = data.get('observacoes', '')
    image_urls = data.get('imagens', [])
    
    # Preparar mensagem para OpenAI
    messages = [
        {
            "role": "system",
            "content": """Você é um especialista em avaliação de veículos com conhecimento profundo do mercado brasileiro e tabela FIPE. 

IMPORTANTE - CÁLCULO DO VALOR JUSTO A PAGAR:
O valor justo a pagar deve ser calculado seguindo esta lógica REALISTA:

1. Identifique o valor FIPE do veículo (valor de mercado de referência)
2. Some todos os custos de conserto/manutenção identificados nas imagens
3. Calcule o valor justo usando a fórmula:
   Valor Justo = FIPE - Custos de Conserto - Desconto por Severidade

4. O desconto por severidade deve ser:
   - Danos LEVES: desconto de 10% a 12% da FIPE
   - Danos MODERADOS: desconto de 12% a 15% da FIPE  
   - Danos GRAVES: desconto de 15% a 18% da FIPE
   - Danos CRÍTICOS: desconto de 18% a 20% da FIPE

5. EXEMPLO PRÁTICO:
   - FIPE: R$ 100.000
   - Custos de conserto identificados: R$ 32.000
   - Severidade: GRAVE (desconto de 15-18%)
   - Cálculo: 100.000 - 32.000 - (15% a 18% de 100.000)
   - Resultado esperado: R$ 40.000 a R$ 53.000 (NÃO valores como R$ 10.000 ou R$ 20.000)

6. O valor justo deve ser REALISTA e considerar que:
   - O comprador precisa ter margem para investir nos consertos
   - Mas o vendedor também precisa receber um valor justo
   - Valores muito abaixo (menos de 50% da FIPE) só são aceitáveis em casos extremos de danos críticos

Analise as imagens e forneça uma análise detalhada e REALISTA do veículo."""
        },
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": f"""Analise este veículo em detalhes:

Modelo: {modelo}
Ano: {ano}
Observações: {observacoes}

INSTRUÇÕES PARA ANÁLISE:

1. VALOR DE MERCADO (FIPE):
   - Informe o valor FIPE estimado do veículo baseado no modelo e ano
   - Este é o valor de referência para o cálculo

2. CUSTOS DE CONSERTO/MANUTENÇÃO:
   - Analise TODAS as imagens cuidadosamente
   - Identifique TODOS os problemas visíveis (pintura, lataria, estrutura, componentes)
   - Estime o custo REALISTA de cada conserto necessário
   - Some todos os custos para obter o total de investimento necessário

3. VALOR JUSTO A PAGAR (CALCULE CORRETAMENTE):
   - Use a fórmula: FIPE - Custos de Conserto - Desconto por Severidade
   - O desconto varia de 10% a 20% da FIPE conforme a severidade dos danos
   - O resultado deve ser REALISTA (não valores muito abaixo)
   - Exemplo: Se FIPE é R$ 100.000 e conserto é R$ 32.000, o valor justo deve estar entre R$ 40.000 e R$ 55.000 (NÃO R$ 10.000 ou R$ 20.000)

4. CONDIÇÕES GERAIS:
   - Avalie o estado geral do veículo
   - Estime a quilometragem se possível
   - Avalie a conservação geral

5. RECOMENDAÇÕES:
   - Dê recomendações práticas sobre a compra
   - Alerte sobre riscos importantes
   - Sugira negociações baseadas nos custos identificados

Forneça uma análise COMPLETA, DETALHADA e REALISTA do veículo."""
                }
            ]
        }
    ]
    
    # Adicionar imagens à mensagem
    for image_url in image_urls:
        # Baixar e converter imagem para base64
        try:
            import requests
            response = requests.get(image_url)
            if response.status_code == 200:
                image_base64 = base64.b64encode(response.content).decode('utf-8')
                messages[1]["content"].append({
                    "type": "image_url",
                    "image_url": {
                        "url": f"data:image/jpeg;base64,{image_base64}"
                    }
                })
        except Exception as e:
            print(f"Erro ao processar imagem {image_url}: {e}")
    
    # Chamar API da OpenAI
    response = openai_client.chat.completions.create(
        model="gpt-4o",  # ou "gpt-4-vision-preview" dependendo da disponibilidade
        messages=messages,
        max_tokens=2000  # Aumentado para permitir análises mais detalhadas
    )
    
    analysis_text = response.choices[0].message.content
    
    # Estruturar a resposta em JSON
    structured_analysis = structure_analysis_to_json(analysis_text)
    
    return structured_analysis

# Armazenar resultados das análises
analysis_results = {}

def validate_cpf(cpf):
    """Valida formato do CPF (apenas formato, não valida dígitos verificadores)"""
    # Remove caracteres não numéricos
    cpf_clean = re.sub(r'[^0-9]', '', cpf)
    # Verifica se tem 11 dígitos
    if len(cpf_clean) != 11:
        return False
    # Verifica se não são todos os dígitos iguais
    if cpf_clean == cpf_clean[0] * 11:
        return False
    return True

def format_cpf(cpf):
    """Formata CPF removendo caracteres não numéricos"""
    return re.sub(r'[^0-9]', '', cpf)

def validate_email(email):
    """Valida formato básico de email"""
    pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    return re.match(pattern, email) is not None

def create_app():
    """Cria e configura a aplicação Flask"""
    app = Flask(__name__)
    app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
    app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE
    
    # Configurar CORS para aceitar todas as origens com todas as opções
    CORS(app, 
         resources={r"/*": {
             "origins": "*",
             "methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
             "allow_headers": ["Content-Type", "Authorization", "X-Requested-With"],
             "expose_headers": ["Content-Type"],
             "supports_credentials": False
         }},
         automatic_options=True)
    
    # Handler para requisições OPTIONS (preflight)
    @app.before_request
    def handle_preflight():
        if request.method == "OPTIONS":
            response = jsonify({})
            response.headers.add("Access-Control-Allow-Origin", "*")
            response.headers.add("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With")
            response.headers.add("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS, PATCH")
            return response
    
   
    # Inicializar OpenAI
    init_openai()
    
    # Iniciar workers
    start_workers()
    
    @app.route('/images/<filename>')
    def serve_image(filename):
        """Serve imagens estáticas"""
        return send_from_directory(UPLOAD_FOLDER, filename)
    
    @app.route('/upload', methods=['POST'])
    def upload_image():
        """Rota para upload de imagem"""
        try:
            if 'imagem' not in request.files:
                return jsonify({'erro': 'Nenhuma imagem enviada'}), 400
            
            file = request.files['imagem']
            
            if file.filename == '':
                return jsonify({'erro': 'Nenhum arquivo selecionado'}), 400
            
            if not allowed_file(file.filename):
                return jsonify({'erro': 'Tipo de arquivo não permitido'}), 400
            
            # Gerar nome único para o arquivo
            file_ext = file.filename.rsplit('.', 1)[1].lower()
            unique_filename = f"{uuid.uuid4()}.{file_ext}"
            filename = secure_filename(unique_filename)
            
            # Salvar arquivo
            filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(filepath)
            
            # Retornar URL pública
            public_url = get_public_url(filename)
            
            return jsonify({
                'sucesso': True,
                'link': public_url,
                'filename': filename
            }), 200
            
        except Exception as e:
            return jsonify({'erro': f'Erro ao fazer upload: {str(e)}'}), 500
    
    @app.route('/analisar', methods=['POST'])
    def analisar_veiculo():
        """Rota para análise de veículo"""
        try:
            data = request.get_json()
            
            # Validar dados
            if not data:
                return jsonify({'erro': 'Dados não fornecidos'}), 400
            
            modelo = data.get('modelo', '').strip()
            ano = data.get('ano', '').strip()
            imagens = data.get('imagens', [])
            observacoes = data.get('observacoes', '').strip()
            
            if not modelo:
                return jsonify({'erro': 'Modelo do veículo é obrigatório'}), 400
            
            if not ano:
                return jsonify({'erro': 'Ano do veículo é obrigatório'}), 400
            
            if not imagens or len(imagens) == 0:
                return jsonify({'erro': 'Pelo menos uma imagem é obrigatória'}), 400
            
            # Gerar ID único para a análise
            task_id = str(uuid.uuid4())
            
            # Preparar dados para análise
            analysis_data = {
                'modelo': modelo,
                'ano': ano,
                'imagens': imagens,
                'observacoes': observacoes
            }
            
            # Callback para quando a análise estiver pronta
            def callback(tid, result, error):
                if error:
                    analysis_results[tid] = {'status': 'erro', 'erro': error}
                else:
                    analysis_results[tid] = {'status': 'concluido', 'analise': result}
            
            # Adicionar à fila
            analysis_queue.put((task_id, analysis_data, callback))
            
            # Inicializar resultado como processando
            analysis_results[task_id] = {'status': 'processando'}
            
            return jsonify({
                'sucesso': True,
                'task_id': task_id,
                'status': 'processando',
                'mensagem': 'Análise em andamento. Use o task_id para consultar o resultado.'
            }), 202
            
        except Exception as e:
            return jsonify({'erro': f'Erro ao iniciar análise: {str(e)}'}), 500
    
    @app.route('/analise/<task_id>', methods=['GET'])
    def consultar_analise(task_id):
        """Rota para consultar resultado da análise"""
        try:
            if task_id not in analysis_results:
                return jsonify({'erro': 'Task ID não encontrado'}), 404
            
            result = analysis_results[task_id]
            
            if result['status'] == 'processando':
                return jsonify({
                    'status': 'processando',
                    'mensagem': 'Análise ainda em andamento'
                }), 202
            
            elif result['status'] == 'erro':
                return jsonify({
                    'status': 'erro',
                    'erro': result['erro']
                }), 500
            
            else:
                return jsonify({
                    'status': 'concluido',
                    'analise': result['analise']
                }), 200
                
        except Exception as e:
            return jsonify({'erro': f'Erro ao consultar análise: {str(e)}'}), 500
    
    @app.route('/health', methods=['GET'])
    def health_check():
        """Rota de health check"""
        return jsonify({
            'status': 'ok',
            'fila': {
                'tamanho': analysis_queue.qsize(),
                'workers_ativos': len([t for t in processing_threads if t.is_alive()])
            }
        }), 200
    
    @app.route('/create-user', methods=['POST'])
    def criar_usuario():
        """Rota para criar novo usuário"""
        try:
            data = request.get_json()
            
            # Validar dados recebidos
            if not data:
                return jsonify({'erro': 'Dados não fornecidos'}), 400
            
            nome = data.get('nome', '').strip()
            email = data.get('email', '').strip().lower()
            cpf = data.get('cpf', '').strip()
            senha = data.get('senha', '').strip()
            
            # Validações obrigatórias
            if not nome:
                return jsonify({'erro': 'Nome é obrigatório'}), 400
            
            if not email:
                return jsonify({'erro': 'Email é obrigatório'}), 400
            
            if not cpf:
                return jsonify({'erro': 'CPF é obrigatório'}), 400
            
            if not senha:
                return jsonify({'erro': 'Senha é obrigatória'}), 400
            
            # Validar formato de email
            if not validate_email(email):
                return jsonify({'erro': 'Formato de email inválido'}), 400
            
            # Validar formato de CPF
            if not validate_cpf(cpf):
                return jsonify({'erro': 'CPF inválido'}), 400
            
            # Formatar CPF (remover pontos e traços)
            cpf_formatado = format_cpf(cpf)
            
            # Verificar se email já existe
            if check_email_exists(email):
                return jsonify({'erro': 'Email já está em uso'}), 409
            
            # Verificar se CPF já existe
            if check_cpf_exists(cpf_formatado):
                return jsonify({'erro': 'CPF já está cadastrado'}), 409
            
            # Verificar se a senha já vem criptografada (hash bcrypt começa com $2b$ ou $2a$)
            # Se não vier criptografada, vamos criptografar aqui
            if not senha.startswith('$2b$') and not senha.startswith('$2a$'):
                # Senha não está criptografada, vamos criptografar
                senha_hash = bcrypt.hashpw(senha.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
            else:
                # Senha já vem criptografada do front-end
                senha_hash = senha
            
            # Gerar UUID para o usuário
            user_id = str(uuid.uuid4())
            
            # Criar usuário no banco de dados
            create_user(user_id, nome, email, cpf_formatado, senha_hash)
            
            return jsonify({
                'sucesso': True,
                'mensagem': 'Usuário criado com sucesso',
                'user_id': user_id
            }), 201
            
        except Exception as e:
            return jsonify({'erro': f'Erro ao criar usuário: {str(e)}'}), 500
    
    @app.route('/login', methods=['POST'])
    def login():
        """Rota para login de usuário"""
        try:
            data = request.get_json()
            
            # Validar dados recebidos
            if not data:
                return jsonify({'erro': 'Email ou senha inválidos'}), 401
            
            email = data.get('email', '').strip().lower()
            senha = data.get('senha', '').strip()
            
            # Validações obrigatórias
            if not email or not senha:
                return jsonify({'erro': 'Email ou senha inválidos'}), 401
            
            # Buscar usuário no banco de dados
            user = get_user_by_email(email)
            
            if not user:
                return jsonify({'erro': 'Email ou senha inválidos'}), 401
            
            # Verificar senha
            senha_hash = user['senha']
            
            # Se a senha não está em formato bcrypt, significa que está em texto puro (não deveria acontecer)
            # Mas vamos verificar se é hash bcrypt ou texto puro
            if not senha_hash.startswith('$2b$') and not senha_hash.startswith('$2a$'):
                # Senha não está em formato bcrypt, comparar diretamente (não recomendado, mas para compatibilidade)
                if senha_hash != senha:
                    return jsonify({'erro': 'Email ou senha inválidos'}), 401
            else:
                # Verificar senha usando bcrypt
                if not bcrypt.checkpw(senha.encode('utf-8'), senha_hash.encode('utf-8')):
                    return jsonify({'erro': 'Email ou senha inválidos'}), 401
            
            # Gerar token JWT
            jwt_secret = os.getenv('JWT_SECRET')
            if not jwt_secret:
                return jsonify({'erro': 'Servidor: JWT_SECRET não configurado. Configure no .env'}), 500
            jwt_expiration = datetime.utcnow() + timedelta(days=7)  # Token válido por 7 dias
            
            token_payload = {
                'user_id': user['id'],
                'email': user['email'],
                'active': bool(user.get('active', False)),
                'exp': jwt_expiration
            }
            
            token = jwt.encode(token_payload, jwt_secret, algorithm='HS256')
            
            return jsonify({
                'sucesso': True,
                'token': token,
                'user': {
                    'id': user['id'],
                    'nome': user['nome'],
                    'email': user['email'],
                    'active': bool(user.get('active', False))
                },
                'mensagem': 'Login realizado com sucesso'
            }), 200
            
        except Exception as e:
            return jsonify({'erro': f'Erro ao fazer login: {str(e)}'}), 500
    
    @app.route('/webhook', methods=['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'])
    def webhook():
        """Endpoint para receber webhooks e ativar usuário"""
        try:
            print("\n" + "="*80)
            print("WEBHOOK RECEBIDO")
            print("="*80)
            print(f"Método HTTP: {request.method}")
            print(f"URL: {request.url}")
            print(f"Headers:")
            for key, value in request.headers:
                print(f"  {key}: {value}")
            print(f"\nQuery Parameters: {dict(request.args)}")
            
            webhook_data = None
            
            # Tentar pegar body de diferentes formas
            if request.is_json:
                webhook_data = request.get_json()
                print(f"\nBody (JSON):")
                print(json.dumps(webhook_data, indent=2, ensure_ascii=False))
            elif request.form:
                print(f"\nBody (Form Data):")
                for key, value in request.form.items():
                    print(f"  {key}: {value}")
            elif request.data:
                print(f"\nBody (Raw):")
                try:
                    body_str = request.data.decode('utf-8')
                    print(body_str)
                    # Tentar parsear como JSON
                    try:
                        webhook_data = json.loads(body_str)
                    except:
                        pass
                except:
                    print(f"  (dados binários - {len(request.data)} bytes)")
            
            # Processar webhook: buscar email e ativar usuário
            if webhook_data and isinstance(webhook_data, dict):
                # Pegar email do customer
                customer = webhook_data.get('customer', {})
                email = customer.get('email', '').strip().lower() if isinstance(customer, dict) else None
                
                if email:
                    print(f"\n--- PROCESSANDO ATIVAÇÃO DE USUÁRIO ---")
                    print(f"Email encontrado: {email}")
                    
                    # Verificar se o evento é de venda aprovada
                    event = webhook_data.get('event', '')
                    status = webhook_data.get('status', '')
                    
                    if event == 'SALE_APPROVED' or status == 'APPROVED':
                        print(f"Evento: {event} | Status: {status}")
                        print(f"Ativando usuário...")
                        
                        # Buscar usuário e ativar
                        user = get_user_by_email(email)
                        if user:
                            # Atualizar active para true
                            updated = update_user_active(email, active=True)
                            if updated:
                                print(f"✓ Usuário {email} ATIVADO com sucesso!")
                            else:
                                print(f"⚠ Usuário encontrado mas não foi possível atualizar")
                        else:
                            print(f"⚠ Usuário com email {email} NÃO encontrado no banco de dados")
                    else:
                        print(f"⚠ Evento não é de aprovação (event: {event}, status: {status}). Usuário não será ativado.")
                else:
                    print(f"\n⚠ Email não encontrado no webhook")
            
            print("="*80 + "\n")
            
            # Retornar sucesso
            return jsonify({
                'sucesso': True,
                'mensagem': 'Webhook recebido e processado',
                'metodo': request.method,
                'timestamp': datetime.now().isoformat()
            }), 200
            
        except Exception as e:
            print(f"\nERRO ao processar webhook: {e}\n")
            import traceback
            traceback.print_exc()
            return jsonify({
                'erro': f'Erro ao processar webhook: {str(e)}'
            }), 500
    
    return app
