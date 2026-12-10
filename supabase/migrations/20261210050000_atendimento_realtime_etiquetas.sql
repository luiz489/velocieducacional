-- Grupo (c), parte 3: habilita Realtime em atendimento_etiqueta_conversas (as outras 2 tabelas do
-- Atendimento já estavam na publicação desde o grupo a).
ALTER PUBLICATION supabase_realtime ADD TABLE public.atendimento_etiqueta_conversas;
