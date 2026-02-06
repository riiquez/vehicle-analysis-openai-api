# Leilao Hack

Aplicação de análise de veículos com IA para leilões. Front-end em React (Vite + TypeScript) e API em Python (Flask).

**Link de teste (demo):** [https://www.leilaohack.com.br/](https://www.leilaohack.com.br/)

![Print do sistema](public/print.png)

## Requisitos

- **Front-end:** Node.js 18+, npm ou bun
- **API:** Python 3.10+, MySQL

## Configuração local

### 1. Variáveis de ambiente do front-end

Na raiz do projeto:

```bash
cp .env.example .env
```

Edite `.env` e defina a URL da sua API:

```env
VITE_API_URL=http://localhost:7748
```

(Em produção use a URL pública da API, ex: `https://api.seudominio.com.br`.)

### 2. Variáveis de ambiente da API

Na pasta `api_python`:

```bash
cd api_python
cp .env.example .env
```

Edite `.env` e preencha:

- `OPENAI_API_KEY` – chave da API OpenAI
- `JWT_SECRET` – chave secreta para tokens de login (string longa e aleatória)
- `BASE_URL` – URL base da API (ex: `http://localhost:7748` em dev ou `https://api.seudominio.com.br` em produção)
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` – conexão MySQL

Crie o banco e execute as migrations em `api_python/database/migrations/` (por exemplo `create_users_table.sql` e `add_active_field.sql`).

### 3. Rodar em desenvolvimento

**Terminal 1 – API:**

```bash
cd api_python
pip install -r requirements.txt
python main.py
```

A API sobe em `http://localhost:7748` (ou na porta definida em `PORT` no `.env`).

**Terminal 2 – Front-end:**

```bash
npm install
npm run dev
```

Acesse o site na porta indicada (ex: `http://localhost:8080`).

---

## Deploy em produção (VPS)

### 1. Deploy do front-end (site com reverse proxy)

1. **Build da aplicação**

   Na raiz do projeto:

   ```bash
   npm ci
   cp .env.example .env
   # Edite .env com a URL da API em produção, ex: VITE_API_URL=https://api.seudominio.com.br
   npm run build
   ```

2. **Docker**

   A imagem serve o build com Nginx. Ajuste a porta no `docker-compose.yml` se quiser expor em outra porta (ex: `"80:80"` para site na porta 80):

   ```yaml
   services:
     leilaohack:
       ...
       ports:
         - "80:80"   # Altere aqui (ex: 7333:80 se usar proxy na 7333)
   ```

   Suba o container:

   ```bash
   docker-compose up -d
   ```

3. **Reverse proxy na VPS**

   No seu servidor web (Nginx, Caddy, etc.), crie um *site* que faz reverse proxy para o container:

   - Se o container expõe a porta 80: proxy para `http://127.0.0.1:80` (ou a porta que você mapeou).
   - Exemplo Nginx (site na porta 7333):

   ```nginx
   server {
       listen 80;
       server_name seudominio.com.br;
       location / {
           proxy_pass http://127.0.0.1:7333;
           proxy_http_version 1.1;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

   Ajuste `server_name` e a porta do `proxy_pass` conforme seu `docker-compose.yml`.

### 2. Deploy da API Python (site em Python e `main.py` como serviço)

1. **Na VPS**, clone o repositório (ou copie a pasta `api_python`).

2. **Ambiente e dependências**

   ```bash
   cd api_python
   python3 -m venv venv
   source venv/bin/activate   # Linux/macOS
   # ou: venv\Scripts\activate  no Windows
   pip install -r requirements.txt
   ```

3. **Variáveis de ambiente**

   ```bash
   cp .env.example .env
   # Edite .env com OPENAI_API_KEY, JWT_SECRET, BASE_URL (URL pública da API), DB_*
   ```

4. **Rodar como serviço (systemd no Linux)**

   Crie um serviço para manter o `main.py` rodando (ex: `/etc/systemd/system/leilao-api.service`):

   ```ini
   [Unit]
   Description=Leilao Hack API
   After=network.target mysql.service

   [Service]
   Type=simple
   User=www-data
   WorkingDirectory=/caminho/para/LEILAO IA/api_python
   Environment="PATH=/caminho/para/LEILAO IA/api_python/venv/bin"
   ExecStart=/caminho/para/LEILAO IA/api_python/venv/bin/python main.py
   Restart=always
   RestartSec=5

   [Install]
   WantedBy=multi-user.target
   ```

   Ajuste `User`, `WorkingDirectory`, `PATH` e `ExecStart` para o usuário e o caminho reais do projeto. Depois:

   ```bash
   sudo systemctl daemon-reload
   sudo systemctl enable leilao-api
   sudo systemctl start leilao-api
   sudo systemctl status leilao-api
   ```

5. **Reverse proxy para a API**

   No mesmo Nginx (ou outro proxy), crie um site para a API (ex: `api.seudominio.com.br`) apontando para a porta em que o `main.py` sobe (padrão 7748):

   ```nginx
   server {
       listen 80;
       server_name api.seudominio.com.br;
       location / {
           proxy_pass http://127.0.0.1:7748;
           proxy_http_version 1.1;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

   Use HTTPS (ex: Let’s Encrypt) em produção e defina no `.env` da API `BASE_URL=https://api.seudominio.com.br`.

---

## Resumo

| Parte      | O que fazer |
|-----------|-------------|
| Front-end | Criar site reverse-proxy na VPS; build + Docker; ajustar porta no `docker-compose.yml` se necessário. |
| API       | Criar site em Python na VPS; configurar `.env` (OpenAI, JWT, BASE_URL, DB); rodar `main.py` como serviço (ex: systemd). |

Nunca commite `.env` (já está no `.gitignore`). Use sempre `.env.example` como referência para quem for clonar o repositório.
