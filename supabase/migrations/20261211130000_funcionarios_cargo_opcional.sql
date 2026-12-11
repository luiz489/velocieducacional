-- O cadastro de funcionário é feito em etapas por pessoas diferentes: a secretária cria o registro
-- básico, e o escritório de contabilidade completa depois cargo/função/salário/dados trabalhistas.
-- `cargo` era obrigatório (NOT NULL sem default) e travava o "Salvar" pra quem só tem os dados
-- básicos - vira opcional, igual `funcao` já era.
ALTER TABLE public.funcionarios ALTER COLUMN cargo DROP NOT NULL;
