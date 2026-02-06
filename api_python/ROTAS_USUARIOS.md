# Rotas de Usuários - API Gafas Premium

## Rota: POST /create-user

Cria um novo usuário no sistema.

### Parâmetros (JSON Body)

| Campo | Tipo | Obrigatório | Descrição |
|-------|------|-------------|-----------|
| `nome` | string | Sim | Nome completo do usuário |
| `email` | string | Sim | Email do usuário (será convertido para lowercase) |
| `cpf` | string | Sim | CPF do usuário (aceita com ou sem formatação: 123.456.789-00 ou 12345678900) |
| `senha` | string | Sim | Senha do usuário (pode vir criptografada ou não) |

### Comportamento da Senha

A API aceita senha de duas formas:

1. **Senha não criptografada (texto puro)**: Se a senha não começar com `$2b$` ou `$2a$`, a API irá criptografá-la automaticamente usando bcrypt antes de salvar no banco.

2. **Senha já criptografada (hash bcrypt)**: Se a senha já vier criptografada do front-end (começando com `$2b$` ou `$2a$`), a API salvará diretamente sem criptografar novamente.

**Recomendação**: Para maior segurança, é recomendado que o front-end envie a senha já criptografada usando bcrypt.

### Validações Realizadas

- ✅ Nome não pode estar vazio
- ✅ Email não pode estar vazio e deve ter formato válido
- ✅ CPF não pode estar vazio e deve ter formato válido (11 dígitos)
- ✅ Senha não pode estar vazia
- ✅ Email não pode estar duplicado (verificação no banco)
- ✅ CPF não pode estar duplicado (verificação no banco)

### Respostas

#### Sucesso (201 Created)
```json
{
    "sucesso": true,
    "mensagem": "Usuário criado com sucesso",
    "user_id": "uuid-do-usuario"
}
```

#### Erro - Dados não fornecidos (400 Bad Request)
```json
{
    "erro": "Dados não fornecidos"
}
```

#### Erro - Campo obrigatório faltando (400 Bad Request)
```json
{
    "erro": "Nome é obrigatório"
}
// ou
{
    "erro": "Email é obrigatório"
}
// ou
{
    "erro": "CPF é obrigatório"
}
// ou
{
    "erro": "Senha é obrigatória"
}
```

#### Erro - Formato inválido (400 Bad Request)
```json
{
    "erro": "Formato de email inválido"
}
// ou
{
    "erro": "CPF inválido"
}
```

#### Erro - Email já em uso (409 Conflict)
```json
{
    "erro": "Email já está em uso"
}
```

#### Erro - CPF já cadastrado (409 Conflict)
```json
{
    "erro": "CPF já está cadastrado"
}
```

#### Erro - Erro interno (500 Internal Server Error)
```json
{
    "erro": "Erro ao criar usuário: [detalhes do erro]"
}
```

### Exemplo de Requisição

```bash
curl -X POST https://api.gafaspremium.com/create-user \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "João Silva",
    "email": "joao.silva@example.com",
    "cpf": "123.456.789-00",
    "senha": "senha123"
  }'
```

### Exemplo com Senha Já Criptografada

```bash
curl -X POST https://api.gafaspremium.com/create-user \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "João Silva",
    "email": "joao.silva@example.com",
    "cpf": "12345678900",
    "senha": "$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyY5Y5Y5Y5Yu"
  }'
```

### Estrutura da Tabela `users`

A tabela `users` possui a seguinte estrutura:

- `id` (CHAR(36), PRIMARY KEY): UUID do usuário
- `nome` (VARCHAR(255), NOT NULL): Nome completo
- `email` (VARCHAR(255), NOT NULL, UNIQUE): Email único
- `cpf` (VARCHAR(14), NOT NULL, UNIQUE): CPF único (armazenado sem formatação)
- `senha` (VARCHAR(255), NOT NULL): Hash da senha (bcrypt)
- `created_at` (TIMESTAMP): Data de criação (automático)
- `updated_at` (TIMESTAMP): Data de atualização (automático)

### Comando SQL para Criar a Tabela

Execute o arquivo `create_users_table.sql` ou o seguinte comando SQL:

```sql
CREATE TABLE IF NOT EXISTS users (
    id CHAR(36) PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    cpf VARCHAR(14) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_cpf (cpf)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```
