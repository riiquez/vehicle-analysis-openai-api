# API de Análise de Veículos

API REST desenvolvida em Python e Flask para análise de veículos usando inteligência artificial.

## Funcionalidades

1. **Upload de Imagens**: Recebe imagens de veículos e retorna links públicos para acesso
2. **Análise de Veículos**: Analisa veículos usando OpenAI API com base em imagens e informações fornecidas

## Instalação

1. Instale as dependências:
```bash
pip install -r requirements.txt
```

2. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env` e adicione sua chave da OpenAI:
```
OPENAI_API_KEY=sua_chave_aqui
BASE_URL=http://localhost:7584
```

## Execução

Execute o servidor:
```bash
python main.py
```

O servidor estará disponível em `http://localhost:7584`

## Rotas da API

### 1. Upload de Imagem
**POST** `/upload`

Envia uma imagem do veículo.

**Formato**: `multipart/form-data`

**Parâmetros**:
- `imagem`: Arquivo de imagem (jpg, png, jpeg, gif, webp)

**Resposta de sucesso**:
```json
{
  "sucesso": true,
  "link": "http://localhost:7584/images/uuid.jpg",
  "filename": "uuid.jpg"
}
```

### 2. Analisar Veículo
**POST** `/analisar`

Inicia uma análise do veículo.

**Formato**: `application/json`

**Body**:
```json
{
  "modelo": "Honda Civic",
  "ano": "2020",
  "imagens": [
    "http://localhost:7584/images/uuid1.jpg",
    "http://localhost:7584/images/uuid2.jpg"
  ],
  "observacoes": "Veículo em bom estado, algumas marcas de uso"
}
```

**Resposta**:
```json
{
  "sucesso": true,
  "task_id": "uuid-da-tarefa",
  "status": "processando",
  "mensagem": "Análise em andamento. Use o task_id para consultar o resultado."
}
```

### 3. Consultar Análise
**GET** `/analise/<task_id>`

Consulta o resultado de uma análise.

**Resposta (processando)**:
```json
{
  "status": "processando",
  "mensagem": "Análise ainda em andamento"
}
```

**Resposta (concluído)**:
```json
{
  "status": "concluido",
  "analise": "Análise detalhada do veículo..."
}
```

### 4. Health Check
**GET** `/health`

Verifica o status da API e da fila de processamento.

## Sistema de Filas

A API utiliza um sistema de filas com múltiplos workers para processar análises de forma assíncrona, evitando sobrecarga do servidor. Por padrão, 3 workers estão ativos simultaneamente.

## Estrutura de Pastas

```
.
├── main.py              # Ponto de entrada do serviço
├── api.py               # Controller com as rotas
├── requirements.txt     # Dependências Python
├── .env                 # Variáveis de ambiente (não versionado)
├── .env.example         # Exemplo de variáveis de ambiente
├── images/              # Pasta onde as imagens são armazenadas
└── README.md            # Este arquivo
```
