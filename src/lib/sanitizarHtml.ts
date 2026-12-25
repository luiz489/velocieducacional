import DOMPurify from "dompurify";

/**
 * Limpa HTML montado com texto de usuário (modelos de documento, dados de aluno, contratos) antes de
 * exibir ou imprimir: remove scripts, atributos de evento (onerror, onclick...) e links "javascript:".
 * Mantém a formatação. FORCE_BODY preserva um <style> no começo do modelo.
 */
export const sanitizarHtml = (html: string): string => DOMPurify.sanitize(html, { FORCE_BODY: true });
