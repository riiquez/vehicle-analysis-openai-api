const API_BASE_URL = import.meta.env.VITE_API_URL ?? "";

export interface UploadResponse {
  sucesso: boolean;
  link: string;
  filename: string;
}

export interface AnalisarResponse {
  sucesso: boolean;
  task_id: string;
  status: string;
  mensagem: string;
}

export interface PrecoInfo {
  min: number;
  max: number;
  moeda: string;
  observacoes?: string;
}

export interface Problema {
  tipo: string;
  descricao: string;
  severidade: "leve" | "media" | "grave";
  custo_estimado: number;
}

export interface CustoManutencao {
  item: string;
  descricao: string;
  custo_estimado: number;
  prioridade: "baixa" | "media" | "alta";
}

export interface CondicoesGerais {
  estado_geral: string;
  descricao: string;
  quilometragem_estimada?: string;
  conservacao: string;
}

export interface AnaliseEstruturada {
  preco_mercado: PrecoInfo;
  preco_pagar: PrecoInfo;
  problemas: Problema[];
  custos_manutencao: CustoManutencao[];
  condicoes_gerais: CondicoesGerais;
  recomendacoes: string[];
  resumo: string;
}

export interface AnaliseStatusResponse {
  status: "processando" | "concluido" | "erro";
  mensagem?: string;
  analise?: AnaliseEstruturada | string; // Aceita tanto string (legado) quanto objeto estruturado
  erro?: string;
}

export interface AnalisarRequest {
  modelo: string;
  ano: string;
  imagens: string[];
  observacoes?: string;
}

export interface CreateUserRequest {
  nome: string;
  email: string;
  cpf: string;
  senha: string;
}

export interface CreateUserResponse {
  sucesso: boolean;
  mensagem: string;
  user_id: string;
}

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  sucesso: boolean;
  token: string;
  user: {
    id: string;
    nome: string;
    email: string;
    active: boolean;
  };
  mensagem?: string;
}

/**
 * Faz upload de uma imagem para o servidor
 */
export async function uploadImage(file: File): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append("imagem", file);

  const response = await fetch(`${API_BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.erro || `Erro ao fazer upload: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Inicia a análise do veículo
 */
export async function analisarVeiculo(
  dados: AnalisarRequest
): Promise<AnalisarResponse> {
  const response = await fetch(`${API_BASE_URL}/analisar`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dados),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.erro || `Erro ao iniciar análise: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Consulta o status da análise
 */
export async function consultarAnalise(
  taskId: string
): Promise<AnaliseStatusResponse> {
  const response = await fetch(`${API_BASE_URL}/analise/${taskId}`);

  if (response.status === 404) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.erro || "Task ID não encontrado");
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.erro || `Erro ao consultar análise: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Faz polling da análise até que esteja concluída
 */
export async function aguardarAnalise(
  taskId: string,
  onProgress?: (status: AnaliseStatusResponse) => void,
  intervalo: number = 3000
): Promise<AnaliseEstruturada | string> {
  return new Promise((resolve, reject) => {
    const consultar = async () => {
      try {
        const resultado = await consultarAnalise(taskId);
        
        if (onProgress) {
          onProgress(resultado);
        }

        if (resultado.status === "concluido") {
          if (!resultado.analise) {
            reject(new Error("Análise concluída mas sem conteúdo"));
            return;
          }
          // Retorna a análise (pode ser string ou objeto estruturado)
          resolve(resultado.analise);
        } else if (resultado.status === "erro") {
          reject(new Error(resultado.erro || "Erro ao processar análise"));
        } else {
          // Continua processando, aguarda e tenta novamente
          setTimeout(consultar, intervalo);
        }
      } catch (error) {
        reject(error);
      }
    };

    consultar();
  });
}

/**
 * Cria um novo usuário no sistema
 */
export async function createUser(
  dados: CreateUserRequest
): Promise<CreateUserResponse> {
  const response = await fetch(`${API_BASE_URL}/create-user`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(dados),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.erro || `Erro ao criar usuário: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Faz login do usuário
 */
export async function login(
  dados: LoginRequest
): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: dados.email.toLowerCase(),
      senha: dados.senha,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.erro || `Erro ao fazer login: ${response.statusText}`);
  }

  return response.json();
}
