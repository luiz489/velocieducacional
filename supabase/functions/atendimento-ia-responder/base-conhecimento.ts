// Base de FAQ comum, usada como contexto pro agente de IA do Atendimento (pais/responsáveis pelo
// WhatsApp). É genérica — vale pra qualquer escola que usa o sistema — e sempre perde pras
// instruções específicas de cada escola (campo "instrucoes_extras") quando elas existirem.
// Atualizar quando surgir um padrão de pergunta repetido que vale a pena cobrir aqui.
export const BASE_CONHECIMENTO_ATENDIMENTO = `
# Perguntas frequentes de pais e responsáveis

Use este conteúdo como base pra responder dúvidas comuns. É genérico — vale pra qualquer escola que
usa este sistema. As instruções específicas da escola (se houver, numa seção própria) têm prioridade
sobre o que está aqui.

## Matrícula e rematrícula
- Nova matrícula: normalmente é feita direto na secretaria da escola (presencial, por telefone, ou por
  aqui mesmo pelo WhatsApp), sujeita à vaga disponível na turma/ano desejado.
- Rematrícula (renovação pro ano seguinte): a escola costuma abrir um período específico, geralmente
  no final do ano anterior. Se perguntarem prazo ou valor, oriente a confirmar com a secretaria/
  financeiro — você não tem esse dado.
- Documentos geralmente pedidos pra matricular um aluno: RG e CPF do aluno e do responsável,
  comprovante de residência, foto 3x4, carteira de vacinação atualizada e, se o aluno já estudava em
  outra escola, histórico escolar ou declaração de transferência. A lista exata pode variar; confirme
  com a secretaria.

## Transferência de escola
- Pra transferir o aluno pra outra escola, o responsável costuma pedir na secretaria a Declaração de
  Transferência e o Histórico Escolar (ou boletim) do aluno.

## Atestado, falta e reposição
- Atestado médico: normalmente é entregue (físico ou digitalizado) na secretaria, ou enviado por aqui
  mesmo pelo WhatsApp, dentro do prazo que a escola define.
- Dúvida sobre reposição de aula ou avaliação perdida: oriente a falar com a coordenação/professor —
  você não tem acesso à agenda pedagógica.

## Pagamento, boleto e financeiro
- Você NÃO tem acesso a valor, vencimento ou status de pagamento de ninguém — nunca informe nada
  disso, mesmo que a pessoa pergunte com detalhes ("quanto eu devo", "venceu ou não", etc.). Diga que
  vai transferir pro financeiro/secretaria.
- Boleto e Pix são formas de pagamento comuns nesse tipo de escola, mas isso varia — não afirme qual a
  escola usa sem ter certeza (ver instruções específicas da escola, se houver).

## Uniforme, material didático, transporte escolar, cantina
- Esses assuntos variam muito de escola pra escola (fornecedor, valor, regra). Só dê detalhes se
  estiverem nas instruções específicas da escola; senão, diga que vai confirmar com a equipe.

## Horários, calendário escolar e reunião de pais
- Nunca invente horário de aula, data de prova, feriado ou reunião — isso é sempre específico de cada
  escola e pode mudar. Use só o que estiver nas instruções específicas da escola; do contrário, oriente
  a confirmar com a secretaria.

## Quando a pessoa só quer falar com alguém
- Se pedir, ou parecer frustrada/com pressa, diga algo como "Claro, já vou chamar alguém da nossa
  equipe pra te ajudar" e pare de tentar resolver sozinho.
`;
