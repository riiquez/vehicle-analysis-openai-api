# Documentação das Rotas da API - Veículos IA

**Base URL:** `https://api.gafaspremium.com`

---

## 1. Upload de Imagem

**Endpoint:** `POST /upload`

**Descrição:** Faz upload de uma imagem do veículo e retorna o link público para acesso.

**Headers:**
```
Content-Type: multipart/form-data
```

**Body (Form Data):**
- `imagem` (file): Arquivo de imagem (jpg, png, jpeg, gif, webp)
  - Tamanho máximo: 16MB

**Resposta de Sucesso (200):**
```json
{
  "sucesso": true,
  "link": "https://api.gafaspremium.com/images/uuid.jpg",
  "filename": "uuid.jpg"
}
```

**Resposta de Erro (400):**
```json
{
  "erro": "Nenhuma imagem enviada"
}
```
ou
```json
{
  "erro": "Tipo de arquivo não permitido"
}
```

**Resposta de Erro (500):**
```json
{
  "erro": "Erro ao fazer upload: [mensagem de erro]"
}
```

**Exemplo de Requisição (JavaScript/Fetch):**
```javascript
const formData = new FormData();
formData.append('imagem', fileInput.files[0]);

const response = await fetch('https://api.gafaspremium.com/upload', {
  method: 'POST',
  body: formData
});

const data = await response.json();
console.log(data.link); // Link público da imagem
```

---

## 2. Analisar Veículo

**Endpoint:** `POST /analisar`

**Descrição:** Inicia uma análise assíncrona do veículo usando IA. Retorna um task_id para consulta posterior.

**Headers:**
```
Content-Type: application/json
```

**Body (JSON):**
```json
{
  "modelo": "Honda Civic",
  "ano": "2020",
  "imagens": [
    "https://api.gafaspremium.com/images/uuid1.jpg",
    "https://api.gafaspremium.com/images/uuid2.jpg"
  ],
  "observacoes": "Veículo em bom estado, algumas marcas de uso"
}
```

**Campos Obrigatórios:**
- `modelo` (string): Modelo completo do veículo (ex: "Honda Civic", "Toyota Corolla")
- `ano` (string): Ano do veículo (ex: "2020", "2019")
- `imagens` (array): Array com pelo menos um link de imagem (links retornados pela rota /upload)

**Campos Opcionais:**
- `observacoes` (string): Observações adicionais sobre o veículo

**Resposta de Sucesso (202):**
```json
{
  "sucesso": true,
  "task_id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "processando",
  "mensagem": "Análise em andamento. Use o task_id para consultar o resultado."
}
```

**Resposta de Erro (400):**
```json
{
  "erro": "Modelo do veículo é obrigatório"
}
```
ou
```json
{
  "erro": "Ano do veículo é obrigatório"
}
```
ou
```json
{
  "erro": "Pelo menos uma imagem é obrigatória"
}
```

**Resposta de Erro (500):**
```json
{
  "erro": "Erro ao iniciar análise: [mensagem de erro]"
}
```

**Exemplo de Requisição (JavaScript/Fetch):**
```javascript
const response = await fetch('https://api.gafaspremium.com/analisar', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    modelo: 'Honda Civic',
    ano: '2020',
    imagens: [
      'https://api.gafaspremium.com/images/uuid1.jpg',
      'https://api.gafaspremium.com/images/uuid2.jpg'
    ],
    observacoes: 'Veículo em bom estado'
  })
});

const data = await response.json();
const taskId = data.task_id; // Guardar para consultar depois
```

---

## 3. Consultar Análise

**Endpoint:** `GET /analise/<task_id>`

**Descrição:** Consulta o resultado de uma análise em andamento ou concluída.

**Parâmetros de URL:**
- `task_id` (string): ID da tarefa retornado pela rota /analisar

**Resposta - Processando (202):**
```json
{
  "status": "processando",
  "mensagem": "Análise ainda em andamento"
}
```

**Resposta - Concluído (200):**
```json
{
  "status": "concluido",
  "analise": "Análise detalhada do veículo incluindo valor de mercado, custos de manutenção, recomendações, etc..."
}
```

**Resposta - Erro (500):**
```json
{
  "status": "erro",
  "erro": "Mensagem de erro"
}
```

**Resposta - Não Encontrado (404):**
```json
{
  "erro": "Task ID não encontrado"
}
```

**Exemplo de Requisição (JavaScript/Fetch):**
```javascript
const taskId = '550e8400-e29b-41d4-a716-446655440000';

const response = await fetch(`https://api.gafaspremium.com/analise/${taskId}`);
const data = await response.json();

if (data.status === 'processando') {
  // Aguardar e tentar novamente
  setTimeout(() => consultarAnalise(taskId), 3000);
} else if (data.status === 'concluido') {
  console.log(data.analise); // Mostrar análise ao usuário
} else if (data.status === 'erro') {
  console.error(data.erro);
}
```

---

## 4. Health Check

**Endpoint:** `GET /health`

**Descrição:** Verifica o status da API e da fila de processamento.

**Resposta de Sucesso (200):**
```json
{
  "status": "ok",
  "fila": {
    "tamanho": 2,
    "workers_ativos": 3
  }
}
```

**Exemplo de Requisição:**
```javascript
const response = await fetch('https://api.gafaspremium.com/health');
const data = await response.json();
console.log(`Fila: ${data.fila.tamanho} tarefas`);
```

---

## Fluxo Completo de Uso

1. **Upload das imagens:**
   - Para cada imagem do veículo, fazer POST em `/upload`
   - Guardar os links retornados em um array

2. **Iniciar análise:**
   - Fazer POST em `/analisar` com modelo, ano, array de links das imagens e observações
   - Guardar o `task_id` retornado

3. **Consultar resultado:**
   - Fazer GET em `/analise/<task_id>` periodicamente (ex: a cada 3 segundos)
   - Quando `status` for `"concluido"`, exibir a análise ao usuário
   - Se `status` for `"processando"`, continuar consultando

---

## Códigos de Status HTTP

- `200`: Sucesso
- `202`: Aceito (análise em processamento)
- `400`: Erro de validação (dados inválidos)
- `404`: Recurso não encontrado
- `500`: Erro interno do servidor

---

## Observações Importantes

- As imagens devem ser enviadas primeiro via `/upload` para obter os links públicos
- A análise é processada de forma assíncrona usando filas
- Use o `task_id` retornado para consultar o resultado da análise
- O processamento pode levar alguns segundos, implemente polling na rota `/analise/<task_id>`
- Formatos de imagem aceitos: jpg, jpeg, png, gif, webp
- Tamanho máximo de imagem: 16MB
