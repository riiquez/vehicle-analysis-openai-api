# Estrutura da Resposta da Análise de Veículo

## Endpoint: GET /analise/<task_id>

### Resposta de Sucesso (200 OK)

```json
{
    "status": "concluido",
    "analise": {
        "preco_mercado": {
            "min": 30000,
            "max": 40000,
            "moeda": "BRL",
            "observacoes": "Valor baseado em tabela FIPE e condições do veículo"
        },
        "preco_pagar": {
            "min": 28000,
            "max": 35000,
            "moeda": "BRL",
            "observacoes": "Considerando possíveis custos de manutenção"
        },
        "problemas": [
            {
                "tipo": "Pintura",
                "descricao": "Riscos leves na lateral direita",
                "severidade": "leve",
                "custo_estimado": 500
            },
            {
                "tipo": "Suspensão",
                "descricao": "Amortecedores com sinais de desgaste",
                "severidade": "moderado",
                "custo_estimado": 1200
            },
            {
                "tipo": "Motor",
                "descricao": "Vazamento de óleo no cárter",
                "severidade": "grave",
                "custo_estimado": 2500
            }
        ],
        "custos_manutencao": [
            {
                "item": "Troca de óleo e filtros",
                "descricao": "Manutenção preventiva recomendada",
                "custo_estimado": 300,
                "prioridade": "media"
            },
            {
                "item": "Revisão completa",
                "descricao": "Verificação de todos os sistemas",
                "custo_estimado": 800,
                "prioridade": "alta"
            },
            {
                "item": "Reparo de vazamento",
                "descricao": "Correção do vazamento de óleo",
                "custo_estimado": 2500,
                "prioridade": "urgente"
            }
        ],
        "condicoes_gerais": {
            "estado_geral": "regular",
            "descricao": "Veículo em bom estado geral, mas com alguns problemas que precisam de atenção",
            "quilometragem_estimada": "Entre 80.000 e 100.000 km",
            "conservacao": "boa"
        },
        "recomendacoes": [
            "Negociar desconto considerando os custos de manutenção necessários",
            "Realizar revisão completa antes da compra",
            "Verificar histórico de manutenção do veículo",
            "Considerar custos adicionais de reparos na negociação"
        ],
        "resumo": "Veículo em condições regulares com alguns problemas que requerem atenção. Valor de mercado entre R$ 30.000 e R$ 40.000, mas recomendado pagar até R$ 35.000 considerando os custos de manutenção necessários."
    }
}
```

## Estrutura Detalhada dos Campos

### `preco_mercado`
- **min** (number): Valor mínimo estimado de mercado em BRL
- **max** (number): Valor máximo estimado de mercado em BRL
- **moeda** (string): Sempre "BRL"
- **observacoes** (string): Observações sobre o preço de mercado

### `preco_pagar`
- **min** (number): Valor mínimo recomendado a pagar em BRL
- **max** (number): Valor máximo recomendado a pagar em BRL
- **moeda** (string): Sempre "BRL"
- **observacoes** (string): Observações sobre o preço recomendado

### `problemas` (array)
Array de objetos com problemas identificados:
- **tipo** (string): Tipo do problema (ex: "Pintura", "Motor", "Suspensão", etc.)
- **descricao** (string): Descrição detalhada do problema
- **severidade** (string): Nível de severidade - valores possíveis: `"leve"`, `"moderado"`, `"grave"`, `"critico"`
- **custo_estimado** (number): Custo estimado para reparo em BRL

### `custos_manutencao` (array)
Array de objetos com custos de manutenção:
- **item** (string): Nome do item de manutenção
- **descricao** (string): Descrição detalhada
- **custo_estimado** (number): Custo estimado em BRL
- **prioridade** (string): Prioridade - valores possíveis: `"baixa"`, `"media"`, `"alta"`, `"urgente"`

### `condicoes_gerais`
- **estado_geral** (string): Estado geral - valores possíveis: `"excelente"`, `"bom"`, `"regular"`, `"ruim"`, `"pessimo"`
- **descricao** (string): Descrição geral das condições
- **quilometragem_estimada** (string): Estimativa de quilometragem (pode ser vazio se não identificado)
- **conservacao** (string): Nível de conservação - valores possíveis: `"excelente"`, `"boa"`, `"regular"`, `"ruim"`

### `recomendacoes` (array)
Array de strings com recomendações sobre o veículo

### `resumo` (string)
Resumo geral da análise em texto livre

## Resposta de Erro (500)

Se houver erro ao estruturar a análise em JSON:

```json
{
    "status": "erro",
    "erro": "Erro ao estruturar análise em JSON: [detalhes do erro]"
}
```

## Resposta de Processamento (202)

Se a análise ainda estiver em andamento:

```json
{
    "status": "processando",
    "mensagem": "Análise ainda em andamento"
}
```

## Notas Importantes

1. **Todos os valores monetários estão em BRL (Reais)**
2. **Arrays podem estar vazios** se não houver problemas ou custos identificados
3. **Valores numéricos podem ser 0** se não for possível estimar
4. **Strings podem estar vazias** se a informação não estiver disponível
5. **O sistema valida automaticamente** se o JSON está no formato correto antes de retornar
6. **Se houver erro na estruturação**, a API retornará erro 500 com detalhes
