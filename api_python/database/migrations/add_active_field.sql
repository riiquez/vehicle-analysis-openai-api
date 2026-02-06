-- Adicionar campo active na tabela users
ALTER TABLE users 
ADD COLUMN active BOOLEAN DEFAULT FALSE NOT NULL 
AFTER senha;

-- Criar índice para melhorar performance em consultas por status ativo
CREATE INDEX idx_active ON users(active);
