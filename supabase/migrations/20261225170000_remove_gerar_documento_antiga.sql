-- Sobrecarga antiga (3 parâmetros), sem a conferência de aluno x escola. Era inalcançável pela API
-- (PGRST203, ambígua com a de 4 parâmetros); o front usa a de 4.
drop function if exists public.gerar_documento(uuid, uuid, jsonb);
