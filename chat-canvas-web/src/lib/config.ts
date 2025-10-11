// Server configuration
export const getServerUrl = (): string => {
  const serverUrl = import.meta.env.VITE_SERVER_URL;
  
  if (!serverUrl) {
    console.warn('VITE_SERVER_URL is not defined, using fallback: http://localhost:8080');
    return 'http://localhost:8080';
  }
  
  return serverUrl;
};

// API endpoints
export const API_ENDPOINTS = {
  // Chat endpoints
  CHAT: (chatId: string) => `${getServerUrl()}/langGPT/${chatId}`,
  CHAT_LIST: () => `${getServerUrl()}/langGPT/titles/list`,
  CHAT_TOOLS: () => `${getServerUrl()}/langGPT/tools`,
  CHAT_MESSAGE: () => `${getServerUrl()}/langGPT/chat`,
  EDIT_TITLE: (chatId: string) => `${getServerUrl()}/langGPT/edit/${chatId}/title`,
  DELETE_CHAT: (chatId: string) => `${getServerUrl()}/langGPT/delete/${chatId}`,
  UPLOAD_DOCUMENT: () => `${getServerUrl()}/langGPT/RAG/uploadDocument`,
  
  // Authentication endpoints
  AUTH_LOGIN: () => `${getServerUrl()}/langGPT/auth/login`,
  AUTH_SIGNUP: () => `${getServerUrl()}/langGPT/auth/signup`,
  AUTH_FORGOT_PASSWORD: () => `${getServerUrl()}/langGPT/auth/forgot-password`,
  AUTH_RESET_PASSWORD: () => `${getServerUrl()}/langGPT/auth/reset-password`,
  VERIFY_RESET_TOKEN: () => `${getServerUrl()}/langGPT/auth/verify-token`,
  AUTH_CHECK: () => `${getServerUrl()}/protectedRoutes/authCheck`,
  AUTH_GOOGLE: () => `${getServerUrl()}/auth/google`,
  AUTH_GITHUB: () => `${getServerUrl()}/github/auth`,
} as const;
