/**
 * Serviço de autenticação e gerenciamento de sessão
 */

const AUTH_COOKIE_NAME = "auth_token";
const USER_COOKIE_NAME = "user_data";

export interface UserData {
  id: string;
  nome: string;
  email: string;
  active: boolean;
}

/**
 * Define um cookie
 */
function setCookie(name: string, value: string, days: number = 7) {
  const expires = new Date();
  expires.setTime(expires.getTime() + days * 24 * 60 * 60 * 1000);
  document.cookie = `${name}=${value};expires=${expires.toUTCString()};path=/;SameSite=Lax`;
}

/**
 * Obtém um cookie
 */
function getCookie(name: string): string | null {
  const nameEQ = name + "=";
  const ca = document.cookie.split(";");
  for (let i = 0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === " ") c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) {
      return decodeURIComponent(c.substring(nameEQ.length, c.length));
    }
  }
  return null;
}

/**
 * Remove um cookie
 */
function deleteCookie(name: string) {
  document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/;`;
}

/**
 * Verifica se o usuário está autenticado
 */
export function isAuthenticated(): boolean {
  const token = getCookie(AUTH_COOKIE_NAME);
  return token !== null && token !== "";
}

/**
 * Obtém os dados do usuário logado
 */
export function getUserData(): UserData | null {
  const userDataStr = getCookie(USER_COOKIE_NAME);
  if (!userDataStr) return null;

  try {
    return JSON.parse(userDataStr) as UserData;
  } catch {
    return null;
  }
}

/**
 * Obtém o token de autenticação
 */
export function getAuthToken(): string | null {
  return getCookie(AUTH_COOKIE_NAME);
}

/**
 * Salva a sessão do usuário nos cookies
 */
export function setSession(token: string, userData: UserData) {
  setCookie(AUTH_COOKIE_NAME, token, 7); // 7 dias
  setCookie(USER_COOKIE_NAME, JSON.stringify(userData), 7);
}

/**
 * Remove a sessão do usuário (logout)
 */
export function clearSession() {
  deleteCookie(AUTH_COOKIE_NAME);
  deleteCookie(USER_COOKIE_NAME);
}

/**
 * Verifica se o usuário está ativo
 */
export function isUserActive(): boolean {
  const userData = getUserData();
  return userData?.active === true;
}
