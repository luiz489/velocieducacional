// Base de conhecimento do painel interno, usada como contexto para a IA de suporte responder
// "como eu faço para...". Mantida separada do index.ts para ficar fácil de atualizar o conteúdo
// sem tocar na lógica da função. Atualizar sempre que uma tela mudar de forma relevante para o
// fluxo do usuário (novo botão, novo passo, nova regra de negócio visível na tela).
export const BASE_CONHECIMENTO = `
# Base de conhecimento — Suporte Veloci Educacional

Este documento descreve, do ponto de vista de quem usa o sistema (secretaria, financeiro, RH,
direção, professores), como realizar as ações principais em cada tela do painel interno.

---

## Secretaria

### Alunos (/alunos)
Pra que serve: cadastro central de alunos (dados pessoais, responsável financeiro, endereço).
Como cadastrar um aluno novo: clique em "Novo Aluno" (canto superior direito) → preencha o formulário
(Nome, CPF, Data de Nascimento, Endereço, dados do responsável financeiro, telefone, e-mail, etc.) →
"Salvar". O botão fica desabilitado se o usuário não tiver nenhuma escola/filial vinculada.
Como editar um aluno: na lista, clique nos "⋯" (três pontinhos) ao lado do aluno → "Editar".
Como matricular um aluno já cadastrado: "⋯" → "Matrícula" → escolher a turma → "Matricular". (Esse é
um atalho rápido sem as opções financeiras completas; para desconto, bolsa, divisão de responsável
etc., use a tela Matrículas.)
Como gerar a Ficha do Aluno (PDF): "⋯" → "Gerar Ficha (PDF)" — traz dados cadastrais e as parcelas
financeiras da matrícula mais recente.
Como ver o Histórico Escolar: "⋯" → "Histórico Escolar".
Como inativar um aluno: "⋯" → "Inativar" (só aparece se o aluno estiver "Ativo") → confirmar no
diálogo. Aluno inativado some da lista padrão de "Ativos" e não conta mais como matriculado nos
indicadores de Turmas/Matrículas.
Buscar/filtrar: campo de busca (nome, CPF ou responsável) + filtro de status (Todos/Ativos/Inativos).
Observações: não existe "excluir aluno" nesta tela — o fluxo correto para desligamento é inativar.

### Turmas (/turmas)
Pra que serve: cadastro de turmas, vagas e ocupação.
Como criar uma turma: "Nova Turma" → Nome, Ano Letivo, Turno (Manhã/Tarde/Noite/Integral), Sala,
Vagas Totais, e opcionalmente Categoria/Segmento, Professor Regente e Matriz Curricular → "Salvar".
Como editar: "⋯" → "Editar".
Como excluir uma turma: "⋯" → "Excluir" — só funciona se não houver nenhum aluno matriculado nela.
Como ver quem está matriculado: "⋯" → "Ver Alunos" (mostra nome, CPF e status de pagamento de cada um).
Como exportar contatos de uma turma (PDF): "⋯" → "Exportar Contatos (PDF)"; para todas as turmas de
uma vez, use o botão "Contatos de Todas as Turmas (PDF)" no topo da tela (considera só alunos Ativos).
Indicadores no topo: Total de Turmas, Alunos Matriculados, Vagas Disponíveis.
Ocupação: barra de progresso + selo (Disponível/Parcial/Quase lotada ≥90%/Lotada =100%).

### Matrículas (/matriculas)
Pra que serve: tela principal de matrícula com todas as regras financeiras (desconto, bolsa, taxa
de matrícula, divisão entre 2 responsáveis, carnê, contrato).
Como fazer uma nova matrícula: botão "Nova Matrícula" → escolher a aba "Aluno existente" (seleciona
na lista) ou "Novo aluno" (preenche o cadastro na hora) → selecionar Categoria/Segmento (se houver) e
a Turma (turmas sem vaga aparecem desabilitadas com "— sem vagas") → se a turma tiver Modalidades
financeiras cadastradas, escolher a modalidade → marcar Valores Opcionais (ex.: Almoço) se aplicável
→ Data de Ingresso → ajustar Valor da Matrícula (taxa), parcelas da taxa (1 = à vista) e vencimentos
→ opcionalmente Dia de vencimento da mensalidade negociado → Desconto (%) OU "Bolsa 100%" OU valor
negociado fixo da mensalidade (digitar o valor direto também recalcula o % de desconto equivalente)
→ se a mensalidade for dividida entre dois responsáveis, marcar "Dividir mensalidade com um segundo
responsável" e preencher nome/CPF/telefone/e-mail/percentual do 2º responsável (pode incluir a taxa
de matrícula na divisão também) → "Matricular". As parcelas de mensalidade são geradas automaticamente
se a turma já tiver um Plano Financeiro configurado (ver Planos por Turma); se não tiver, nenhuma
parcela é criada sozinha.
Como editar uma matrícula: "⋯" → "Editar" — mesmos campos da criação. Ao salvar, se algum dado que
afeta o financeiro mudou (turma, modalidade, desconto, valor negociado, opcionais, datas, divisão de
responsável etc.), o sistema recalcula automaticamente as parcelas que ainda estão Pendente/Atrasado
(parcelas já pagas ou já registradas no banco não são tocadas).
Como excluir uma matrícula: "⋯" → "Excluir". Bloqueado se já existir parcela paga ("Não é possível
excluir: já existem parcelas pagas"). Se houver parcelas pendentes, elas são removidas junto (e, se
algum boleto já estiver registrado no banco, ele é cancelado automaticamente).
Como ver/gerar o carnê de mensalidades: "⋯" → "Ver Carnê" (lista as parcelas da matrícula com valor,
vencimento e status). Para gerar o PDF do carnê, use o botão de carnê na tela Financeiro (mesma lógica,
busca as parcelas pendentes/atrasadas do aluno).
Como gerar/enviar o contrato para assinatura: "⋯" → "Contrato" → escolher o modelo de contrato →
o sistema gera o link de assinatura. Se o usuário tiver permissão para assinar pela escola (ex.
direção), primeiro abre a tela para a escola assinar e só depois o link do responsável é liberado;
senão, o link já sai para enviar direto ao responsável (copiar / WhatsApp).
Indicadores no topo (podem ser ocultados pelo próprio usuário, fica salvo no navegador): Total de
Matrículas, Em dia, Atrasados.
Filtros: busca por aluno/turma, status de pagamento, e filtro "alunos Ativos/Inativos/todos" (padrão
é só Ativos).

### (Re)matrícula (/rematricula)
Pra que serve: acompanhar o processo de renovação de matrícula para o ano letivo seguinte, em formato
kanban (colunas: Aberta, Em andamento, Concluída, Cancelada).
Como abrir uma rematrícula: "Nova rematrícula" → escolher o Aluno, Ano letivo destino, Turma destino
(opcional), Desconto (%) ou "Bolsa 100%", Observações → "Salvar". O sistema mostra uma prévia do
valor da mensalidade com desconto, se a turma destino já tiver plano financeiro.
Como mudar o status: dentro do card do aluno, usar o seletor de status (ex. mover de "Aberta" para
"Em andamento" ou "Concluída" — ao marcar Concluída, grava a data de conclusão).
Observação: esta tela só registra a intenção/processo de rematrícula; ela não cria a matrícula em si
— isso é feito depois na tela Matrículas.

### Carteirinhas (/carteirinhas)
Pra que serve: emitir carteirinha estudantil digital com foto e QR Code de verificação.
Como emitir/reemitir: na lista de alunos, clique em "Gerar" (ou "Reemitir" se já existir) — a validade
é contada a partir de hoje, conforme o número de meses configurado em Configurações (padrão 12 meses).
Como ver/imprimir uma carteirinha: ícone de olho (👁) ao lado do aluno (só aparece se ele já tiver
carteirinha) → abre o preview com QR Code → botão "Imprimir".
Como trocar a foto do aluno: dentro do preview da carteirinha, "Trocar foto do aluno" → escolher
arquivo (PNG/JPEG/WEBP).

### Quem pode buscar (/autorizados-buscar)
Pra que serve: consulta das pessoas que o responsável autorizou, pelo app da família, a buscar o
aluno na saída (além de pai/mãe/responsável já cadastrados). Tela somente de consulta — quem
cadastra é o próprio responsável no app, a escola não edita aqui. Busca por nome do aluno ou da
pessoa autorizada.

### Categorias/Segmentos (/categorias)
Pra que serve: agrupar turmas por segmento (ex: Ensino Fundamental, Infantil) — usado em filtros e
em declarações/documentos.
Como criar: "Nova categoria" → Nome, texto que aparece em declarações (ex: "do Ensino Fundamental"),
cargo do diretor responsável por esse segmento → "Salvar".
Como remover: bloqueado se existir turma vinculada à categoria ("Não é possível remover: existem
turmas vinculadas a essa categoria").

### Disciplinas (/disciplinas)
Pra que serve: cadastro de disciplinas usadas nas Matrizes Curriculares, Notas e Histórico Escolar.
Como criar/editar: "Nova Disciplina" (ou editar uma existente) → Nome e, opcionalmente, categoria →
"Salvar".

### Horário Escolar (/horarios)
Pra que serve: montar a grade de aulas (dia/horário/disciplina/professor) de uma turma.
Como usar: selecione a Turma no topo → "Adicionar aula" → escolher dia, horário, disciplina e
professor → "Salvar". Para remover uma aula, use a opção de excluir no item da grade.

### Calendários (/calendario)
Pra que serve: duas agendas em abas — "Calendário Anual" (eventos gerais, feriados, reuniões) e
"Calendário Acadêmico" (datas como início/fim de bimestre, provas).
Como criar um evento: dentro da aba desejada, "Novo evento" → Título, data, e demais campos →
"Salvar". Editar/excluir usam os ícones de lápis/lixeira no próprio item da lista.

---

## Financeiro

### Contas a Receber (/financeiro)
Pra que serve: lista de todos os lançamentos (parcelas) a receber dos alunos, com ações de cobrança
e baixa.
Indicadores no topo: Recebido, A Receber, Em Atraso, Taxa de Inadimplência.
Abas: "Lançamentos" (lista geral) e "Inadimplentes" (resumo agrupado por aluno: total devido,
parcelas atrasadas, dias de atraso).
Como confirmar um pagamento manualmente: menu "⋯" do lançamento → "Confirmar Pagamento" → informar
Data do pagamento e Forma de pagamento (Boleto/Pix/Dinheiro/Cartão/Transferência/Outro). Se o
pagamento for depois do vencimento e NÃO for por boleto, e a parcela tiver desconto de pontualidade,
o sistema pergunta se mantém o desconto ou cobra o valor integral.
Como desfazer uma confirmação de pagamento (baixa errada): "⋯" → "Desfazer Confirmação" — usar
quando a baixa foi feita com título, valor ou data errados. O título volta para Pendente/Atrasado,
e o valor volta ao original (recalculando o desconto de pontualidade se for o caso).
Como registrar um boleto no banco: "⋯" → "Registrar boleto" (só aparece em parcelas Pendente/Atrasado
que ainda não têm boleto registrado). Se der erro no registro, aparece o selo "Boleto com erro"
(passe o mouse para ver o motivo); há um botão "Reprocessar" no topo da lista para tentar de novo
todos os boletos com erro de uma vez.
Como baixar o PDF do boleto: "⋯" → "Baixar boleto (PDF)" (só disponível quando o boleto já está
registrado no banco).
Como enviar o boleto por e-mail ao responsável: "⋯" → "Enviar boleto por e-mail" (ou "Reenviar..."
se já foi enviado antes). Aparece um selo "E-mail enviado" com data/hora e quantas vezes foi aberto.
Como copiar o Pix ou a linha digitável: "⋯" → "Copiar Pix" / "Copiar linha digitável".
Como gerar o carnê de um aluno (PDF com todas as parcelas em aberto): "⋯" → "Gerar carnê do aluno".
Avisa se alguma parcela do carnê ainda não tem boleto emitido.
Como exportar o relatório financeiro: botão "Exportar Relatório" no topo (respeita os filtros
aplicados — busca, status, tipo).
Filtros: busca por aluno/responsável/descrição, status (Pago/Pendente/Atrasado), tipo (Mensalidade/
Taxa Extra/Material/Outros).
Observação: existe também uma seção "Pagamentos para conferir" no topo da aba Lançamentos — pagamentos
captados automaticamente (ex. Pix/boleto) que precisam de confirmação manual de conciliação.

### Central de Faturamento (/faturamento)
Pra que serve: mensalidades e parcelas de cursos extracurriculares nascem como "pendentes de
faturamento" e só aparecem em Contas a Receber depois de faturadas — essa tela controla essa etapa.
Como faturar: escolher Mês/Ano no filtro → aba "Pendentes" → marcar os títulos desejados (checkbox) e
clicar "Faturar Selecionados", ou usar "Faturar todo o mês" para faturar tudo de uma vez.
Como estornar um faturamento: aba "Faturados" → marcar os títulos (só os que ainda não foram pagos —
os pagos mostram um cadeado e não podem ser estornados) → "Estornar Selecionados". O título volta
para pendente de faturamento.
Automatizar: é possível configurar um dia do mês para isso acontecer sozinho, em Configurações →
Parâmetros → Faturamento Automático.

### Parametrizações Financeiras (/parametrizacoes-financeiras)
Pra que serve: tudo relacionado a regras de cobrança e integração bancária.
Inclui: configuração da regra de pontualidade/desconto (dias de tolerância), configuração da
Integração Bancária Sicredi (Agência, Posto, Conta Corrente, Código do Beneficiário/Convênio, Código
de Acesso, X-API-KEY, Chave Pix, ambiente homologação/produção, conta bancária que recebe, tipo de
boleto, espécie do documento, multa e juros por atraso, opções de e-mail de cobrança, baixa manual de
boletos) e cadastro de Valores Opcionais (ex.: Almoço) que podem ser somados na mensalidade na hora
da matrícula.
Como testar a integração bancária: dentro do diálogo de configuração, há um botão de testar a conexão
com o banco antes de salvar/usar de verdade.
Como ativar o recebimento automático (baixa por código de barras): existe uma ação específica para
isso dentro da mesma tela — ative só depois de validar a conexão.
Observação: qualquer erro ao salvar mostra exatamente qual parte falhou (ex.: "Integração salva, mas
as opções de e-mail não: ...") — a integração principal pode ter sido salva mesmo que uma parte
auxiliar tenha falhado.

### Contas a Pagar (/contas-a-pagar)
Pra que serve: despesas da escola (fornecedores) a pagar.
Como lançar uma conta: "Nova Conta a Pagar" → Fornecedor, Descrição, Valor, Categoria, Data de
Vencimento (1ª parcela), Quantidade de Parcelas → "Salvar".
Como marcar como paga: "⋯" → "Marcar como Pago" (só aparece se ainda não estiver pago).
Indicadores no topo: Pendente, Vencido, Pago. Filtros: busca por fornecedor/descrição e por categoria.

### Remessa de Pagamentos (/remessa-pagamentos)
Pra que serve: agrupar vários pagamentos (funcionários, professores PJ, fornecedores) numa única
remessa para repassar ao banco.
Como criar uma remessa: "Nova remessa" → escolher a Conta de débito, Data do pagamento, Observação
opcional → nas abas Todos/Funcionários/Professores PJ/Fornecedores, marcar os pagamentos que entram
na remessa → "Criar remessa".
Como acompanhar: na lista de remessas, botão "Detalhes" abre o status e permite: "Exportar
conferência (CSV)", "Cancelar remessa" (os pagamentos voltam a ficar livres para outra remessa),
"Marcar como enviada ao banco" e depois "Marcar como concluída" (confirma que o banco processou).
Observação: a geração de arquivo CNAB 240 ainda não está disponível — depende do layout do Sicredi,
que a escola ainda não recebeu; por ora o fluxo é via exportação CSV de conferência.

### Contas Bancárias (/contas-bancarias)
Pra que serve: cadastro das contas bancárias da escola e conciliação do extrato.
Como cadastrar uma conta: "Nova conta" → Nome/apelido, Banco, Agência, Conta, Chave Pix, Saldo
inicial e Data do saldo (conforme o extrato real do banco) → "Salvar".
Como importar extrato: dentro do card da conta, "Importar Extrato" → selecionar arquivo OFX ou CSV.
O sistema identifica linhas já importadas antes para evitar duplicidade.
Como lançar manualmente: "Lançamento manual" → Data, Valor, Descrição, Natureza (entrada/saída).
Como classificar um movimento do extrato ("A classificar"): clicar em "Resolver" no movimento →
escolher "Vincular a título existente" (busca um título a receber/pagar pendente e baixa ele) ou
"Criar receita avulsa"/"Criar conta a pagar" (quando o movimento não corresponde a nenhum título
já cadastrado).

### Planos por Turma (/planos-financeiros)
Pra que serve: definir o valor da mensalidade e da matrícula de cada turma — é o que a tela de
Matrículas usa para calcular automaticamente o valor a cobrar.
Como configurar o plano de uma turma: abrir a turma → "Plano Financeiro" → Valor da Mensalidade,
Valor da Matrícula (opcional — se vazio, usa o valor de uma mensalidade), Número de Parcelas, Dia de
Vencimento → "Salvar".
Como cadastrar Modalidades (ex.: planos diferentes dentro da mesma turma, como "Mensal" e
"Trimestral"): abrir "Modalidades" da turma → escolher o Regime e o Valor → adicionar. Essas
modalidades aparecem como opção na hora de matricular.
Como alterar o Ano Letivo vinculado ao plano: opção "Ano Letivo" na turma.

### Cursos Extracurriculares (/cursos-extras)
Pra que serve: cursos pagos separados da mensalidade (ex.: Futebol, Ballet, Violão), com horários e
lista de inscritos próprios.
Como criar um curso: "Novo curso" → Nome, Categoria, Ano letivo, Valor da parcela, Periodicidade,
Nº de parcelas, Dia de vencimento, Sala, Vagas, Professor, Fornecedor (se o curso for terceirizado,
vincula a um contrato de fornecedor) → "Salvar".
Como adicionar horários ao curso: dentro do card do curso, seção "Horários" → preencher início/fim e
"Adicionar".
Como inscrever um aluno: dentro do card do curso, seção "Inscritos" → "Inscrever" → escolher o Aluno,
Início da cobrança e, se quiser, um Valor diferente do padrão → confirmar. As parcelas são geradas
automaticamente no financeiro ao inscrever.

### Contratos (Fornecedores) (/contratos)
Pra que serve: contratos recorrentes com fornecedores (aluguel, limpeza, terceirizados etc.), com
faturamento mensal (manual ou automático).
Como cadastrar um contrato: "Cadastrar Contrato" → Fornecedor, Categoria, Descrição, Valor Mensal,
Dia de Vencimento, Início, Número do Contrato (opcional), Dia de Faturamento Automático (deixe em
branco para faturar manualmente), Fim (opcional), Observações → "Salvar".
Como faturar o mês manualmente: "⋯" do contrato → "Faturar mês atual" — cria a conta a pagar deste
mês, que passa a aparecer em Contas a Pagar.
Como ver os faturamentos já gerados / estornar um: "⋯" → "Ver faturamentos" (dentro é possível
estornar um faturamento específico).
Como suspender/encerrar um contrato: "⋯" → mudar o Status (Ativo/Suspenso/Encerrado).
Indicadores no topo: Contratos Ativos, Custo Mensal Total, Custo Anual Estimado.

### Compras (/compras)
Pra que serve: fluxo de solicitação → cotação → aprovação de compras, com alçada de aprovação por
valor.
Como cadastrar um Aprovador: aba "Aprovadores" → "Novo Aprovador" → Nome, Cargo, E-mail, Valor Máximo
de Aprovação (R$) → "Salvar". O valor máximo define até quanto aquele aprovador pode liberar sem
subir para outra alçada.
Como abrir uma Solicitação de Compra: aba "Solicitações" → "Nova Solicitação" → Solicitante,
Departamento, Descrição, Justificativa, Valor Estimado, Urgência, Data de Necessidade → "Salvar".
Como adicionar uma Cotação a uma solicitação: abrir a solicitação (nº da solicitação) → adicionar
Fornecedor, Valor Unitário, Quantidade, Prazo de Entrega, Condição de Pagamento, Observações.
Como concluir a compra: dentro da solicitação, escolher/selecionar a cotação vencedora — isso marca
a compra como concluída com aquele fornecedor.
Como mudar o status de uma solicitação: ação de atualizar status disponível na própria solicitação.

---

## RH

### Professores (/professores)
Pra que serve: cadastro de professores, incluindo dados de contratação (CLT ou PJ) e acesso ao app.
Como cadastrar: "Novo professor" → Nome completo, E-mail, Telefone, CPF, RG, Data de Nascimento, Data
de admissão, Endereço (CEP preenche Bairro/Cidade/UF automaticamente), Formação, Disciplinas
(separadas por vírgula) → Tipo de Contratação: se PJ, informar CNPJ, Razão Social, Valor Mensal e Dia
de Pagamento → "Salvar".
Como dar acesso ao app dos pais como professor: dentro do formulário, seção "Conta de login (acesso ao
app dos pais como professor)" — vincula/cria o login.
Como trocar a foto: dentro da edição do professor, enviar a foto (toast confirma "Foto enviada! Clique
em Salvar para confirmar" — é preciso salvar o formulário depois de enviar a foto).
Como remover um professor: ação de excluir no próprio cadastro.
Observação: professores PJ cadastrados aqui (com CNPJ, Razão Social, Valor Mensal, Dia de Pagamento,
e dados bancários/Pix) é o que alimenta a tela "Pagamentos Professores".

### Funcionários (CLT) (/funcionarios)
Pra que serve: cadastro completo de funcionários CLT (dados pessoais, eSocial, cargo, salário,
benefícios) — base para a folha e pagamentos.
Como cadastrar: "Novo funcionário" → dados pessoais (Nome, CPF, RG, Data de Nascimento, Sexo, Estado
Civil, Cor/Raça, Nome da Mãe/Pai, Naturalidade, Grau de Instrução, endereço, telefone, e-mail),
dados eSocial (PIS/PASEP, Categoria, CTPS Número/Série), dados do cargo (Cargo, Função, Código CBO,
Departamento/Setor, Tipo de Contrato, Data de Admissão, Jornada Semanal, Horário de Trabalho) e dados
salariais (Salário Base, Data de Vigência, Dia de Pagamento, Vale Transporte, Vale Refeição, Plano de
Saúde) → "Salvar". CPF duplicado na mesma escola é bloqueado.
Como cadastrar dependentes: dentro da edição do funcionário, seção de Dependentes → informar nome e
Parentesco → "Adicionar" (ou remover um já cadastrado).
Como remover um funcionário: ação de excluir no próprio cadastro.

### Pagamentos Professores (/pagamentos-professores)
Pra que serve: gerar e exportar a folha mensal de professores PJ (contas a pagar + dados bancários
para envio ao banco).
Como gerar os pagamentos do mês: escolher Mês/Ano → botão "Gerar Pagamentos do Mês" — cria as contas
a pagar daquele mês com base no Valor Mensal de cada professor PJ cadastrado.
Como exportar para o banco: selecionar os pagamentos desejados (ou deixar nenhum selecionado para
exportar todos) → "Exportar (Todos/Selecionados) para o Banco" — gera um CSV com Favorecido, CNPJ,
dados bancários/Pix, Valor e Vencimento.
Como marcar como pago: selecionar os pagamentos → "Marcar Selecionados como Pagos".
Alerta importante: se algum professor não tiver dados bancários nem chave Pix cadastrados, aparece um
aviso — é preciso completar o cadastro dele na tela Professores antes de conseguir exportar para o
banco.

### Pagamentos Funcionários (/pagamentos-funcionarios)
Pra que serve e como funciona: igual à tela de Pagamentos Professores, mas para a folha de
funcionários CLT (usa o Salário Base e demais dados cadastrados em Funcionários).

---

## Pedagógico

### Matrizes Curriculares (/matrizes-curriculares)
Pra que serve: definir a grade de disciplinas e carga horária de cada série/ano, usada pelas Turmas.
Como criar uma matriz: "Nova Matriz" → Nome, Série, Ano letivo, Turno, Descrição, Categoria/Segmento,
Base Curricular (ex.: BNCC), Carga Horária Total, Coordenador(a) Responsável, se está Ativa →
"Salvar".
Como definir as disciplinas da matriz: abrir a matriz → "Disciplinas da Matriz" → adicionar as
disciplinas que fazem parte dela.
Como remover uma matriz: ação de excluir na lista.

### Períodos Letivos (/periodos-letivos)
Pra que serve: cadastrar os bimestres/trimestres/semestres do ano letivo, usados para organizar Notas
e Frequência.

### Notas / Frequência (/notas e /notas?tab=frequencia)
Pra que serve: lançamento de notas e de frequência por turma/disciplina (tela única "Pedagógico" com
duas abas).
Como lançar notas: selecionar Turma e Disciplina no topo (e buscar o aluno, se precisar) → aba
"Notas" → lançar a nota de cada aluno → o sistema salva automaticamente (toast de erro aparece se
falhar).
Como lançar recuperação: mesma tela, há um lançamento específico de nota de recuperação por aluno.
Como ver/lançar frequência: aba "Frequência" (mesmos filtros de Turma/Disciplina).
Como gerar o boletim de um aluno (PDF): usar a ação de gerar boletim — exige que o aluno já tenha ao
menos uma nota lançada em alguma disciplina ("Este aluno ainda não tem nenhuma nota lançada...").

### Chamada (/chamada)
Pra que serve: registrar presença/falta por aula do dia.
Como fazer a chamada: selecionar a Turma e a Aula (horário) no topo → marcar presença/falta de cada
aluno → "Salvar" (toast "Chamada salva!").

### Ocorrências (/ocorrencias)
Pra que serve: registro de ocorrências disciplinares/pedagógicas dos alunos.
Como registrar: "Registrar Nova Ocorrência" → Aluno, Tipo, Data, Descrição, Registrado por
(Professor) → "Salvar".
Como editar/excluir: "⋯" na linha da ocorrência → "Editar" ou excluir.
Busca: por aluno, descrição ou autor.

### Histórico Escolar (/historico-escolar)
Pra que serve: manter o histórico de anos letivos e notas finais por disciplina de um aluno, e gerar
o documento oficial de Histórico/Declaração de Transferência.
Como usar: selecionar o Aluno no topo → ver os "Anos Letivos" já cadastrados dele → "Adicionar Ano
Letivo" (ou editar um existente) → informar Série/Ano, Estabelecimento, Carga Horária BNC, Carga
Horária Total, e as Notas finais por disciplina (uma linha por disciplina: nome + nota) → "Salvar".
Como gerar o documento: seção "Gerar Documento" → escolher o Tipo, informar a Série atual e a Série
seguinte (para onde o aluno vai) → gerar. Exige que já exista pelo menos um ano letivo cadastrado e,
para a declaração de transferência, que a série seguinte esteja preenchida.
Como remover um ano letivo: ação de excluir no próprio item da lista de anos letivos.

---

## Comunicação

### Avisos (/avisos)
Pra que serve: avisos gerais para os responsáveis, organizados por canal (ex.: mural do app, e-mail).
Como criar um aviso: "Novo aviso" → escolher o Canal, Título, Mensagem, Prioridade, Autor → "Salvar".
Como editar/remover: ações disponíveis em cada aviso já cadastrado, dentro do card do canal
correspondente.

### Avisos por WhatsApp (/avisos-whatsapp)
Pra que serve: enviar avisos diretamente pelo WhatsApp da escola para um aluno ou turma inteira.
Pré-requisito: o número de WhatsApp da escola precisa estar conectado (card "Conexão do WhatsApp" no
topo — se não estiver, é preciso conectar antes de enviar; é possível desconectar também).
Como enviar um aviso: card "Novo aviso" → escolher o destinatário por Aluno (busca pelo nome) ou por
Turma inteira → em "Quem recebe" escolher pai/mãe/responsável → escrever a Mensagem → anexar arquivo
opcional (máx. 15 MB) → confirmar no diálogo "Confirmar envio?". O histórico de envios aparece embaixo.

### Links úteis (/links-compra)
Pra que serve: cadastrar links de compra (ex.: loja de uniforme, material) para divulgar aos
responsáveis, com possibilidade de enviar por WhatsApp.
Como cadastrar: "Novo link" → Título, Link (URL), Tipo, "Vale para" (quem esse link se aplica),
Orientações (texto livre explicando o que o responsável deve fazer) → "Salvar".
Como enviar por WhatsApp: na lista de links cadastrados, ação de enviar → escolher "Quem recebe" e a
Mensagem → confirmar no diálogo "Enviar por WhatsApp".
Como remover: ação de excluir no próprio link.

### Listas de materiais (/listas-materiais)
Pra que serve: lista de material escolar por turma/ano, com itens, material didático (texto e link),
mochila diária e uniforme — e envio por WhatsApp.
Como cadastrar: "Nova lista" → Turma, Ano letivo, Título, Orientações (datas, onde entregar), Itens
(um por linha), Material didático (texto e/ou link), Mochila diária (texto), Uniforme (texto) →
"Salvar".
Como enviar por WhatsApp: na lista cadastrada, ação de enviar → "Quem recebe" + Mensagem → confirmar.
Como remover: ação de excluir na própria lista.

### Diagnóstico de login (app) (/diagnostico-login-familia)
Pra que serve: ferramenta de suporte para destravar o login do responsável no app da família —
gera manualmente o código de acesso por e-mail e mostra as tentativas recentes de login (para
diagnosticar problemas).
Como gerar um código na hora: card "Gerar código na hora" → informar o E-mail do responsável →
gerar. Usar quando o responsável relata que não está recebendo o código por e-mail.
Como investigar uma falha de login: ver a lista "Tentativas recentes" — mostra o histórico de
tentativas daquele e-mail/responsável.

### Canal sigiloso (/canal-sigiloso)
Pra que serve: canal de comunicação reservado, visível só para a equipe com permissão de comunicação
— o app da família ainda não exibe isso ao responsável (é uma anotação/registro interno, não um chat
com o responsável).
Como usar: preencher o conteúdo no campo indicado e salvar (toast "Atualizado.").

---

## Documentos

### Gerar Documento (/documentos/gerar)
Pra que serve: gerar documentos a partir de modelos cadastrados (contratos, declarações etc.),
preenchendo automaticamente com os dados do aluno.
Como gerar: escolher o Documento (modelo) e o Aluno → se o modelo tiver campos manuais adicionais,
preencher cada um → conferir a Pré-visualização → gerar. Depois é possível copiar o texto gerado
("Copiado para a área de transferência").
Observação: essa tela também é aberta automaticamente a partir de Matrículas (botão "Contrato"),
já vindo com o modelo e o aluno pré-selecionados.

### Assinaturas Digitais (/assinaturas)
Pra que serve: acompanhar pedidos de assinatura eletrônica de documentos (contratos) enviados aos
responsáveis, com o link que eles usam para assinar.
Como reemitir um contrato (ex.: dado do aluno mudou depois do envio): "⋯" → "Reemitir contrato" — gera
de novo com os dados atuais; se a escola precisa assinar primeiro, o aviso "Falta a assinatura da
escola para liberar o link" aparece até isso ser feito.
Como renovar o prazo de um link vencido: "⋯" → "Renovar prazo (+15 dias)".
Como cancelar um pedido: "⋯" → "Cancelar" → confirmar — o link deixa de funcionar.
Como excluir um documento: "⋯" → "Excluir" → é pedida uma confirmação por digitação (texto exato);
confirmação incorreta não exclui nada.
Como reenviar o link por WhatsApp automaticamente: ação de enviar disponível no próprio item.
Como copiar o link de assinatura: ação de copiar — mostra "Link copiado".
Busca: por aluno ou nome do documento.

### Configurar Documentos (/documentos)
Pra que serve: editar os modelos de documento (o texto/HTML usado para gerar contratos, declarações
etc.) e os campos manuais que cada modelo pede.
Como editar um modelo: clicar no modelo → editar o "Texto do documento (HTML simples)" → "Salvar".
Como adicionar um campo manual ao modelo: dentro da edição, preencher o identificador do campo (ex.:
"manual.campo") e o Nome exibido → "Adicionar Campo". Também é possível remover um campo já criado.

---

## Outros

### Filiais (/filiais)
Pra que serve: cadastro de filiais/unidades da escola (usado quando a instituição tem mais de uma
unidade sob a mesma conta).
Como cadastrar: "Nova Filial" → Nome da Filial, Razão Social, CNPJ (ao digitar, tenta preencher
endereço automaticamente), CEP, UF, Cidade, Endereço, Telefone, E-mail → "Salvar".
Como editar: "⋯" → "Editar".
Como ativar/inativar uma filial: "⋯" → alternar o status.
Observação: quando o usuário tem acesso a mais de uma filial da mesma escola, a barra lateral mostra
um seletor de filial no topo (ao lado do logo).

### Fornecedores (/fornecedores)
Pra que serve: cadastro de fornecedores usados em Contratos, Contas a Pagar e Cursos Extracurriculares.
Como desativar um fornecedor: ação de desativar no próprio cadastro (toast "Fornecedor desativado.").

### Configurações (/configuracoes)
Pra que serve: tela central de administração do sistema, em três abas:
- "Usuários": criar acesso para alguém que ainda não tem conta ("Criar novo") ou vincular alguém que
  já tem conta em outro contexto ("Já tem conta").
- "Papéis e Permissões": cadastro de papéis (perfis de acesso) e quais módulos/ações cada papel pode
  usar — é isso que decide o que cada pessoa vê no menu lateral.
- "Parâmetros": inclui Dados da Escola, Modelo de Avaliação, Logotipo da Escola, Assinatura Padrão
  (usada nos contratos), Dados para o Histórico Escolar, Campos da Matrícula (quais campos aparecem
  no formulário de cadastro de aluno), Faturamento Automático (dia do mês em que a Central de
  Faturamento roda sozinha) e Carteirinha do Aluno (validade em meses, URL de QR Code personalizado).
Observação: só usuários com permissão de "configurações" veem este item no menu, junto com "Filiais".

---

## Observações gerais de suporte (para a IA usar em qualquer pergunta)

- O sistema é multi-escola/multi-filial: a maioria das telas só mostra dados da "escola ativa"
  selecionada no topo da barra lateral.
- Quase toda ação de excluir tem uma trava de segurança (ex.: não dá para excluir turma com aluno
  matriculado, matrícula com parcela paga, categoria com turma vinculada) — se o usuário disser que
  "não consegue excluir algo", a causa provável é um vínculo existente, não um bug.
- Cobrança (mensalidade) depende de a turma ter um "Plano Financeiro" configurado (tela Planos por
  Turma); sem isso, a matrícula é feita mas nenhuma parcela é gerada automaticamente.
- Boleto/Pix dependem da Integração Bancária (Sicredi) estar configurada e testada em Parametrizações
  Financeiras; sem isso, "Registrar boleto" vai falhar.
- Permissões: o que aparece no menu lateral de cada pessoa depende do papel dela, configurado em
  Configurações → Papéis e Permissões — se um item do menu "não aparece" para alguém, a causa provável
  é permissão, não um problema do sistema.
`;
