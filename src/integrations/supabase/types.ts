export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      _scan_boletos_manual_ids_v2: {
        Row: {
          ate_seq: number | null
          criado_em: string | null
          de_seq: number | null
          escola_codigo: string | null
          request_id: number | null
        }
        ComputedFields: never
        Insert: {
          ate_seq?: number | null
          criado_em?: string | null
          de_seq?: number | null
          escola_codigo?: string | null
          request_id?: number | null
        }
        Update: {
          ate_seq?: number | null
          criado_em?: string | null
          de_seq?: number | null
          escola_codigo?: string | null
          request_id?: number | null
        }
        Relationships: []
      }
      aluno_autorizados_retirada: {
        Row: {
          aluno_id: string
          created_at: string
          escola_id: string
          id: string
          nome: string
          observacao: string | null
          telefone: string | null
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          created_at?: string
          escola_id: string
          id?: string
          nome: string
          observacao?: string | null
          telefone?: string | null
        }
        Update: {
          aluno_id?: string
          created_at?: string
          escola_id?: string
          id?: string
          nome?: string
          observacao?: string | null
          telefone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "aluno_autorizados_retirada_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aluno_autorizados_retirada_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "aluno_autorizados_retirada_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "aluno_autorizados_retirada_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aluno_autorizados_retirada_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "aluno_autorizados_retirada_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      aluno_contratantes: {
        Row: {
          aluno_id: string
          contratante_id: string
          escola_id: string
          id: string
          principal: boolean
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          contratante_id: string
          escola_id: string
          id?: string
          principal?: boolean
        }
        Update: {
          aluno_id?: string
          contratante_id?: string
          escola_id?: string
          id?: string
          principal?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "aluno_contratantes_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aluno_contratantes_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "aluno_contratantes_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "aluno_contratantes_contratante_id_fkey"
            columns: ["contratante_id"]
            isOneToOne: false
            referencedRelation: "contratantes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aluno_contratantes_contratante_id_fkey"
            columns: ["contratante_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["contratante_id"]
          },
          {
            foreignKeyName: "aluno_contratantes_contratante_id_fkey"
            columns: ["contratante_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["contratante_id"]
          },
          {
            foreignKeyName: "aluno_contratantes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aluno_contratantes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "aluno_contratantes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      aluno_matricula_dados: {
        Row: {
          aluno_id: string
          ano_letivo: number
          created_at: string
          doc_carteira_vacinacao: boolean | null
          doc_certidao_nascimento: boolean | null
          doc_comprovante_residencia: boolean | null
          doc_cpf: boolean | null
          doc_declaracao_transferencia: boolean | null
          doc_foto_3x4: boolean | null
          doc_historico_escolar: boolean | null
          escola_id: string
          id: string
          irmao_1_nome: string | null
          irmao_1_turma: string | null
          irmao_2_nome: string | null
          irmao_2_turma: string | null
          tem_irmaos_na_escola: boolean | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          ano_letivo: number
          created_at?: string
          doc_carteira_vacinacao?: boolean | null
          doc_certidao_nascimento?: boolean | null
          doc_comprovante_residencia?: boolean | null
          doc_cpf?: boolean | null
          doc_declaracao_transferencia?: boolean | null
          doc_foto_3x4?: boolean | null
          doc_historico_escolar?: boolean | null
          escola_id: string
          id?: string
          irmao_1_nome?: string | null
          irmao_1_turma?: string | null
          irmao_2_nome?: string | null
          irmao_2_turma?: string | null
          tem_irmaos_na_escola?: boolean | null
          updated_at?: string
        }
        Update: {
          aluno_id?: string
          ano_letivo?: number
          created_at?: string
          doc_carteira_vacinacao?: boolean | null
          doc_certidao_nascimento?: boolean | null
          doc_comprovante_residencia?: boolean | null
          doc_cpf?: boolean | null
          doc_declaracao_transferencia?: boolean | null
          doc_foto_3x4?: boolean | null
          doc_historico_escolar?: boolean | null
          escola_id?: string
          id?: string
          irmao_1_nome?: string | null
          irmao_1_turma?: string | null
          irmao_2_nome?: string | null
          irmao_2_turma?: string | null
          tem_irmaos_na_escola?: boolean | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "aluno_matricula_dados_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aluno_matricula_dados_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "aluno_matricula_dados_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "aluno_matricula_dados_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aluno_matricula_dados_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "aluno_matricula_dados_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      aluno_saude: {
        Row: {
          alergico: boolean | null
          alergico_qual: string | null
          aluno_id: string
          atualizado_em: string
          contato_emergencia_2_nome: string | null
          contato_emergencia_2_telefone: string | null
          contato_emergencia_nome: string | null
          contato_emergencia_telefone: string | null
          escola_id: string
          id: string
          medicamento_qual: string | null
          necessidade_altas_habilidades: boolean
          necessidade_autismo: boolean
          necessidade_baixa_visao: boolean
          necessidade_cegueira: boolean
          necessidade_laudo_anexado: boolean
          necessidade_outras: string | null
          necessidade_sindrome_down: boolean
          necessidade_surdez_leve_moderada: boolean
          necessidade_surdez_severa_profunda: boolean
          necessidade_surdocegueira: boolean
          observacoes: string | null
          pediatra_nome: string | null
          pediatra_telefone: string | null
          plano_saude_qual: string | null
          portador_problema_saude: boolean | null
          possui_plano_saude: boolean | null
          problema_saude_qual: string | null
          usa_medicamento_controlado: boolean | null
        }
        ComputedFields: never
        Insert: {
          alergico?: boolean | null
          alergico_qual?: string | null
          aluno_id: string
          atualizado_em?: string
          contato_emergencia_2_nome?: string | null
          contato_emergencia_2_telefone?: string | null
          contato_emergencia_nome?: string | null
          contato_emergencia_telefone?: string | null
          escola_id: string
          id?: string
          medicamento_qual?: string | null
          necessidade_altas_habilidades?: boolean
          necessidade_autismo?: boolean
          necessidade_baixa_visao?: boolean
          necessidade_cegueira?: boolean
          necessidade_laudo_anexado?: boolean
          necessidade_outras?: string | null
          necessidade_sindrome_down?: boolean
          necessidade_surdez_leve_moderada?: boolean
          necessidade_surdez_severa_profunda?: boolean
          necessidade_surdocegueira?: boolean
          observacoes?: string | null
          pediatra_nome?: string | null
          pediatra_telefone?: string | null
          plano_saude_qual?: string | null
          portador_problema_saude?: boolean | null
          possui_plano_saude?: boolean | null
          problema_saude_qual?: string | null
          usa_medicamento_controlado?: boolean | null
        }
        Update: {
          alergico?: boolean | null
          alergico_qual?: string | null
          aluno_id?: string
          atualizado_em?: string
          contato_emergencia_2_nome?: string | null
          contato_emergencia_2_telefone?: string | null
          contato_emergencia_nome?: string | null
          contato_emergencia_telefone?: string | null
          escola_id?: string
          id?: string
          medicamento_qual?: string | null
          necessidade_altas_habilidades?: boolean
          necessidade_autismo?: boolean
          necessidade_baixa_visao?: boolean
          necessidade_cegueira?: boolean
          necessidade_laudo_anexado?: boolean
          necessidade_outras?: string | null
          necessidade_sindrome_down?: boolean
          necessidade_surdez_leve_moderada?: boolean
          necessidade_surdez_severa_profunda?: boolean
          necessidade_surdocegueira?: boolean
          observacoes?: string | null
          pediatra_nome?: string | null
          pediatra_telefone?: string | null
          plano_saude_qual?: string | null
          portador_problema_saude?: boolean | null
          possui_plano_saude?: boolean | null
          problema_saude_qual?: string | null
          usa_medicamento_controlado?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "aluno_saude_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: true
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aluno_saude_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: true
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "aluno_saude_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: true
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "aluno_saude_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aluno_saude_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "aluno_saude_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      alunos: {
        Row: {
          cor_raca: string | null
          cpf: string | null
          created_at: string
          data_nascimento: string
          email_mae: string | null
          email_pai: string | null
          email_responsavel: string | null
          endereco: string | null
          escola_id: string
          foto_url: string | null
          hora_entrada: string | null
          hora_saida: string | null
          id: string
          nacionalidade: string
          naturalidade_cidade: string | null
          naturalidade_uf: string | null
          nome: string
          nome_mae: string | null
          nome_pai: string | null
          ra_censo: string | null
          responsavel_bairro: string | null
          responsavel_cep: string | null
          responsavel_cidade: string | null
          responsavel_conjuge: string | null
          responsavel_cpf: string | null
          responsavel_data_nascimento: string | null
          responsavel_estado_civil: string | null
          responsavel_financeiro: string
          responsavel_nacionalidade: string | null
          responsavel_naturalidade_cidade: string | null
          responsavel_naturalidade_uf: string | null
          responsavel_nome_mae: string | null
          responsavel_nome_pai: string | null
          responsavel_rg: string | null
          responsavel_rg_data_emissao: string | null
          responsavel_rg_orgao_emissor: string | null
          responsavel_uf: string | null
          rg: string | null
          status: string
          telefone_mae: string | null
          telefone_pai: string | null
          telefone_responsavel: string | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cor_raca?: string | null
          cpf?: string | null
          created_at?: string
          data_nascimento: string
          email_mae?: string | null
          email_pai?: string | null
          email_responsavel?: string | null
          endereco?: string | null
          escola_id: string
          foto_url?: string | null
          hora_entrada?: string | null
          hora_saida?: string | null
          id?: string
          nacionalidade?: string
          naturalidade_cidade?: string | null
          naturalidade_uf?: string | null
          nome: string
          nome_mae?: string | null
          nome_pai?: string | null
          ra_censo?: string | null
          responsavel_bairro?: string | null
          responsavel_cep?: string | null
          responsavel_cidade?: string | null
          responsavel_conjuge?: string | null
          responsavel_cpf?: string | null
          responsavel_data_nascimento?: string | null
          responsavel_estado_civil?: string | null
          responsavel_financeiro: string
          responsavel_nacionalidade?: string | null
          responsavel_naturalidade_cidade?: string | null
          responsavel_naturalidade_uf?: string | null
          responsavel_nome_mae?: string | null
          responsavel_nome_pai?: string | null
          responsavel_rg?: string | null
          responsavel_rg_data_emissao?: string | null
          responsavel_rg_orgao_emissor?: string | null
          responsavel_uf?: string | null
          rg?: string | null
          status?: string
          telefone_mae?: string | null
          telefone_pai?: string | null
          telefone_responsavel?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cor_raca?: string | null
          cpf?: string | null
          created_at?: string
          data_nascimento?: string
          email_mae?: string | null
          email_pai?: string | null
          email_responsavel?: string | null
          endereco?: string | null
          escola_id?: string
          foto_url?: string | null
          hora_entrada?: string | null
          hora_saida?: string | null
          id?: string
          nacionalidade?: string
          naturalidade_cidade?: string | null
          naturalidade_uf?: string | null
          nome?: string
          nome_mae?: string | null
          nome_pai?: string | null
          ra_censo?: string | null
          responsavel_bairro?: string | null
          responsavel_cep?: string | null
          responsavel_cidade?: string | null
          responsavel_conjuge?: string | null
          responsavel_cpf?: string | null
          responsavel_data_nascimento?: string | null
          responsavel_estado_civil?: string | null
          responsavel_financeiro?: string
          responsavel_nacionalidade?: string | null
          responsavel_naturalidade_cidade?: string | null
          responsavel_naturalidade_uf?: string | null
          responsavel_nome_mae?: string | null
          responsavel_nome_pai?: string | null
          responsavel_rg?: string | null
          responsavel_rg_data_emissao?: string | null
          responsavel_rg_orgao_emissor?: string | null
          responsavel_uf?: string | null
          rg?: string | null
          status?: string
          telefone_mae?: string | null
          telefone_pai?: string | null
          telefone_responsavel?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "alunos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alunos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "alunos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      aprovadores: {
        Row: {
          ativo: boolean
          cargo: string
          created_at: string
          email: string | null
          escola_id: string
          id: string
          nome: string
          updated_at: string
          valor_max_aprovacao: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cargo: string
          created_at?: string
          email?: string | null
          escola_id: string
          id?: string
          nome: string
          updated_at?: string
          valor_max_aprovacao?: number
        }
        Update: {
          ativo?: boolean
          cargo?: string
          created_at?: string
          email?: string | null
          escola_id?: string
          id?: string
          nome?: string
          updated_at?: string
          valor_max_aprovacao?: number
        }
        Relationships: [
          {
            foreignKeyName: "aprovadores_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "aprovadores_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "aprovadores_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      assinaturas_documentos: {
        Row: {
          aluno_id: string | null
          assinado_em: string | null
          assinante_documento: string | null
          assinante_ip: string | null
          assinante_nome: string | null
          assinante_user_agent: string | null
          assinatura_estilo: string | null
          assinatura_forma: string | null
          assinatura_imagem: string | null
          cancelado_em: string | null
          corpo_html: string
          cpf_conferido: boolean | null
          cpf_esperado: string | null
          criado_em: string
          criado_por: string | null
          escola_assinante_cargo: string | null
          escola_assinante_ip: string | null
          escola_assinante_nome: string | null
          escola_assinante_user_agent: string | null
          escola_assinante_user_id: string | null
          escola_assinatura_estilo: string | null
          escola_assinatura_forma: string | null
          escola_assinatura_imagem: string | null
          escola_assinou_em: string | null
          escola_id: string
          expira_em: string | null
          hash_documento: string
          id: string
          responsavel_nome_snapshot: string | null
          responsavel_num: number
          responsavel_telefone_snapshot: string | null
          rg_esperado: string | null
          template_id: string | null
          tentativas_invalidas: number
          titulo: string
          token: string
        }
        ComputedFields: never
        Insert: {
          aluno_id?: string | null
          assinado_em?: string | null
          assinante_documento?: string | null
          assinante_ip?: string | null
          assinante_nome?: string | null
          assinante_user_agent?: string | null
          assinatura_estilo?: string | null
          assinatura_forma?: string | null
          assinatura_imagem?: string | null
          cancelado_em?: string | null
          corpo_html: string
          cpf_conferido?: boolean | null
          cpf_esperado?: string | null
          criado_em?: string
          criado_por?: string | null
          escola_assinante_cargo?: string | null
          escola_assinante_ip?: string | null
          escola_assinante_nome?: string | null
          escola_assinante_user_agent?: string | null
          escola_assinante_user_id?: string | null
          escola_assinatura_estilo?: string | null
          escola_assinatura_forma?: string | null
          escola_assinatura_imagem?: string | null
          escola_assinou_em?: string | null
          escola_id: string
          expira_em?: string | null
          hash_documento: string
          id?: string
          responsavel_nome_snapshot?: string | null
          responsavel_num?: number
          responsavel_telefone_snapshot?: string | null
          rg_esperado?: string | null
          template_id?: string | null
          tentativas_invalidas?: number
          titulo: string
          token: string
        }
        Update: {
          aluno_id?: string | null
          assinado_em?: string | null
          assinante_documento?: string | null
          assinante_ip?: string | null
          assinante_nome?: string | null
          assinante_user_agent?: string | null
          assinatura_estilo?: string | null
          assinatura_forma?: string | null
          assinatura_imagem?: string | null
          cancelado_em?: string | null
          corpo_html?: string
          cpf_conferido?: boolean | null
          cpf_esperado?: string | null
          criado_em?: string
          criado_por?: string | null
          escola_assinante_cargo?: string | null
          escola_assinante_ip?: string | null
          escola_assinante_nome?: string | null
          escola_assinante_user_agent?: string | null
          escola_assinante_user_id?: string | null
          escola_assinatura_estilo?: string | null
          escola_assinatura_forma?: string | null
          escola_assinatura_imagem?: string | null
          escola_assinou_em?: string | null
          escola_id?: string
          expira_em?: string | null
          hash_documento?: string
          id?: string
          responsavel_nome_snapshot?: string | null
          responsavel_num?: number
          responsavel_telefone_snapshot?: string | null
          rg_esperado?: string | null
          template_id?: string | null
          tentativas_invalidas?: number
          titulo?: string
          token?: string
        }
        Relationships: [
          {
            foreignKeyName: "assinaturas_documentos_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assinaturas_documentos_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "assinaturas_documentos_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "assinaturas_documentos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assinaturas_documentos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "assinaturas_documentos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "assinaturas_documentos_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      assinaturas_documentos_excluidas: {
        Row: {
          aluno_id: string | null
          aluno_nome: string | null
          assinado_em: string | null
          assinante_nome: string | null
          assinatura_id: string
          criado_em: string | null
          escola_assinou_em: string | null
          escola_id: string
          excluido_em: string
          excluido_por: string | null
          hash_documento: string | null
          id: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          aluno_id?: string | null
          aluno_nome?: string | null
          assinado_em?: string | null
          assinante_nome?: string | null
          assinatura_id: string
          criado_em?: string | null
          escola_assinou_em?: string | null
          escola_id: string
          excluido_em?: string
          excluido_por?: string | null
          hash_documento?: string | null
          id?: string
          titulo: string
        }
        Update: {
          aluno_id?: string | null
          aluno_nome?: string | null
          assinado_em?: string | null
          assinante_nome?: string | null
          assinatura_id?: string
          criado_em?: string | null
          escola_assinou_em?: string | null
          escola_id?: string
          excluido_em?: string
          excluido_por?: string | null
          hash_documento?: string | null
          id?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "assinaturas_documentos_excluidas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "assinaturas_documentos_excluidas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "assinaturas_documentos_excluidas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      atendimento_conversas: {
        Row: {
          bloqueado: boolean
          bloqueado_em: string | null
          contato_nome: string | null
          created_at: string
          escola_id: string
          id: string
          lido_em: string | null
          modo: string
          numero: number
          responsavel_id: string | null
          responsavel_nome: string | null
          status: string
          telefone: string
          telefone_exibicao: string | null
          ultima_mensagem_em: string
          ultima_mensagem_previa: string | null
          unidade_confirmada: boolean
        }
        ComputedFields: never
        Insert: {
          bloqueado?: boolean
          bloqueado_em?: string | null
          contato_nome?: string | null
          created_at?: string
          escola_id: string
          id?: string
          lido_em?: string | null
          modo?: string
          numero: number
          responsavel_id?: string | null
          responsavel_nome?: string | null
          status?: string
          telefone: string
          telefone_exibicao?: string | null
          ultima_mensagem_em?: string
          ultima_mensagem_previa?: string | null
          unidade_confirmada?: boolean
        }
        Update: {
          bloqueado?: boolean
          bloqueado_em?: string | null
          contato_nome?: string | null
          created_at?: string
          escola_id?: string
          id?: string
          lido_em?: string | null
          modo?: string
          numero?: number
          responsavel_id?: string | null
          responsavel_nome?: string | null
          status?: string
          telefone?: string
          telefone_exibicao?: string | null
          ultima_mensagem_em?: string
          ultima_mensagem_previa?: string | null
          unidade_confirmada?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "atendimento_conversas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atendimento_conversas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "atendimento_conversas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      atendimento_etiqueta_conversas: {
        Row: {
          conversa_id: string
          created_at: string
          etiqueta_id: string
        }
        ComputedFields: never
        Insert: {
          conversa_id: string
          created_at?: string
          etiqueta_id: string
        }
        Update: {
          conversa_id?: string
          created_at?: string
          etiqueta_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "atendimento_etiqueta_conversas_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "atendimento_conversas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atendimento_etiqueta_conversas_etiqueta_id_fkey"
            columns: ["etiqueta_id"]
            isOneToOne: false
            referencedRelation: "atendimento_etiquetas"
            referencedColumns: ["id"]
          },
        ]
      }
      atendimento_etiquetas: {
        Row: {
          cor: string
          created_at: string
          escola_id: string
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          cor?: string
          created_at?: string
          escola_id: string
          id?: string
          nome: string
        }
        Update: {
          cor?: string
          created_at?: string
          escola_id?: string
          id?: string
          nome?: string
        }
        Relationships: [
          {
            foreignKeyName: "atendimento_etiquetas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atendimento_etiquetas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "atendimento_etiquetas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      atendimento_mensagens: {
        Row: {
          anexo_url: string | null
          autor_id: string | null
          conteudo: string
          conversa_id: string
          created_at: string
          editado_em: string | null
          evento: boolean
          id: string
          midia_mime: string | null
          midia_nome: string | null
          midia_path: string | null
          midia_tipo: string | null
          remetente: string
          wa_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          anexo_url?: string | null
          autor_id?: string | null
          conteudo: string
          conversa_id: string
          created_at?: string
          editado_em?: string | null
          evento?: boolean
          id?: string
          midia_mime?: string | null
          midia_nome?: string | null
          midia_path?: string | null
          midia_tipo?: string | null
          remetente: string
          wa_message_id?: string | null
        }
        Update: {
          anexo_url?: string | null
          autor_id?: string | null
          conteudo?: string
          conversa_id?: string
          created_at?: string
          editado_em?: string | null
          evento?: boolean
          id?: string
          midia_mime?: string | null
          midia_nome?: string | null
          midia_path?: string | null
          midia_tipo?: string | null
          remetente?: string
          wa_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "atendimento_mensagens_conversa_id_fkey"
            columns: ["conversa_id"]
            isOneToOne: false
            referencedRelation: "atendimento_conversas"
            referencedColumns: ["id"]
          },
        ]
      }
      atendimento_respostas_rapidas: {
        Row: {
          categoria: string
          created_at: string
          escola_id: string
          id: string
          ordem: number
          texto: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          categoria: string
          created_at?: string
          escola_id: string
          id?: string
          ordem?: number
          texto: string
          titulo: string
          updated_at?: string
        }
        Update: {
          categoria?: string
          created_at?: string
          escola_id?: string
          id?: string
          ordem?: number
          texto?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "atendimento_respostas_rapidas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atendimento_respostas_rapidas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "atendimento_respostas_rapidas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      atividades_turma: {
        Row: {
          created_at: string
          data: string
          descricao: string
          disciplina_id: string | null
          escola_id: string
          id: string
          status: string
          turma_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          descricao: string
          disciplina_id?: string | null
          escola_id: string
          id?: string
          status?: string
          turma_id: string
        }
        Update: {
          created_at?: string
          data?: string
          descricao?: string
          disciplina_id?: string | null
          escola_id?: string
          id?: string
          status?: string
          turma_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "atividades_turma_disciplina_id_fkey"
            columns: ["disciplina_id"]
            isOneToOne: false
            referencedRelation: "disciplinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atividades_turma_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "atividades_turma_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "atividades_turma_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "atividades_turma_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      autorizados_buscar: {
        Row: {
          aluno_id: string
          created_at: string
          criado_por_pessoa_id: string | null
          documento: string | null
          escola_id: string
          id: string
          nome: string
          observacao: string | null
          parentesco: string
          telefone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          created_at?: string
          criado_por_pessoa_id?: string | null
          documento?: string | null
          escola_id: string
          id?: string
          nome: string
          observacao?: string | null
          parentesco: string
          telefone?: string | null
          updated_at?: string
        }
        Update: {
          aluno_id?: string
          created_at?: string
          criado_por_pessoa_id?: string | null
          documento?: string | null
          escola_id?: string
          id?: string
          nome?: string
          observacao?: string | null
          parentesco?: string
          telefone?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "autorizados_buscar_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "autorizados_buscar_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "autorizados_buscar_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "autorizados_buscar_criado_por_pessoa_id_fkey"
            columns: ["criado_por_pessoa_id"]
            isOneToOne: false
            referencedRelation: "familia_pessoas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "autorizados_buscar_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "autorizados_buscar_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "autorizados_buscar_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      avaliacoes_bimestrais: {
        Row: {
          bimestre: number
          conceito: string | null
          created_at: string
          disciplina_id: string
          escola_id: string
          id: string
          matricula_id: string
          nota: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bimestre: number
          conceito?: string | null
          created_at?: string
          disciplina_id: string
          escola_id: string
          id?: string
          matricula_id: string
          nota?: number | null
          updated_at?: string
        }
        Update: {
          bimestre?: number
          conceito?: string | null
          created_at?: string
          disciplina_id?: string
          escola_id?: string
          id?: string
          matricula_id?: string
          nota?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "avaliacoes_bimestrais_disciplina_id_fkey"
            columns: ["disciplina_id"]
            isOneToOne: false
            referencedRelation: "disciplinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avaliacoes_bimestrais_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avaliacoes_bimestrais_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "avaliacoes_bimestrais_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "avaliacoes_bimestrais_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "matriculas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avaliacoes_bimestrais_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "avaliacoes_bimestrais_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["matricula_id"]
          },
        ]
      }
      avisos: {
        Row: {
          anexo_url: string | null
          anonimo: boolean
          autor: string | null
          canal: string
          created_at: string
          destinatario_aluno_id: string | null
          escola_id: string
          id: string
          mensagem: string
          prioridade: string
          publicado: boolean
          publicado_em: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          anexo_url?: string | null
          anonimo?: boolean
          autor?: string | null
          canal?: string
          created_at?: string
          destinatario_aluno_id?: string | null
          escola_id: string
          id?: string
          mensagem: string
          prioridade?: string
          publicado?: boolean
          publicado_em?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          anexo_url?: string | null
          anonimo?: boolean
          autor?: string | null
          canal?: string
          created_at?: string
          destinatario_aluno_id?: string | null
          escola_id?: string
          id?: string
          mensagem?: string
          prioridade?: string
          publicado?: boolean
          publicado_em?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "avisos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avisos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "avisos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      avisos_whatsapp: {
        Row: {
          aluno_id: string | null
          aluno_nome: string | null
          arquivo_nome: string | null
          arquivo_url: string | null
          concluido_em: string | null
          created_at: string
          criado_por: string | null
          criado_por_nome: string | null
          destino_tipo: string
          erro: string | null
          escola_id: string
          id: string
          mensagem: string
          personas: string[]
          status: string
          total_destinatarios: number
          total_enviados: number
          total_erros: number
          total_sem_telefone: number
          turma_id: string | null
          turma_nome: string | null
        }
        ComputedFields: never
        Insert: {
          aluno_id?: string | null
          aluno_nome?: string | null
          arquivo_nome?: string | null
          arquivo_url?: string | null
          concluido_em?: string | null
          created_at?: string
          criado_por?: string | null
          criado_por_nome?: string | null
          destino_tipo: string
          erro?: string | null
          escola_id: string
          id?: string
          mensagem: string
          personas: string[]
          status?: string
          total_destinatarios?: number
          total_enviados?: number
          total_erros?: number
          total_sem_telefone?: number
          turma_id?: string | null
          turma_nome?: string | null
        }
        Update: {
          aluno_id?: string | null
          aluno_nome?: string | null
          arquivo_nome?: string | null
          arquivo_url?: string | null
          concluido_em?: string | null
          created_at?: string
          criado_por?: string | null
          criado_por_nome?: string | null
          destino_tipo?: string
          erro?: string | null
          escola_id?: string
          id?: string
          mensagem?: string
          personas?: string[]
          status?: string
          total_destinatarios?: number
          total_enviados?: number
          total_erros?: number
          total_sem_telefone?: number
          turma_id?: string | null
          turma_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "avisos_whatsapp_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avisos_whatsapp_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "avisos_whatsapp_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "avisos_whatsapp_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avisos_whatsapp_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "avisos_whatsapp_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "avisos_whatsapp_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      avisos_whatsapp_itens: {
        Row: {
          aluno_id: string | null
          aluno_nome: string
          aviso_id: string
          created_at: string
          destinatario_nome: string | null
          enviado_em: string | null
          erro: string | null
          id: string
          parentesco: string
          status: string
          telefone: string | null
          turma_nome: string | null
        }
        ComputedFields: never
        Insert: {
          aluno_id?: string | null
          aluno_nome: string
          aviso_id: string
          created_at?: string
          destinatario_nome?: string | null
          enviado_em?: string | null
          erro?: string | null
          id?: string
          parentesco: string
          status?: string
          telefone?: string | null
          turma_nome?: string | null
        }
        Update: {
          aluno_id?: string | null
          aluno_nome?: string
          aviso_id?: string
          created_at?: string
          destinatario_nome?: string | null
          enviado_em?: string | null
          erro?: string | null
          id?: string
          parentesco?: string
          status?: string
          telefone?: string | null
          turma_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "avisos_whatsapp_itens_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avisos_whatsapp_itens_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "avisos_whatsapp_itens_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "avisos_whatsapp_itens_aviso_id_fkey"
            columns: ["aviso_id"]
            isOneToOne: false
            referencedRelation: "avisos_whatsapp"
            referencedColumns: ["id"]
          },
        ]
      }
      boleto_links: {
        Row: {
          acessos: number
          criado_em: string
          email_destino: string | null
          email_enviado_em: string | null
          email_erro: string | null
          escola_id: string
          financeiro_id: string
          id: string
          token: string
          ultimo_acesso_em: string | null
        }
        ComputedFields: never
        Insert: {
          acessos?: number
          criado_em?: string
          email_destino?: string | null
          email_enviado_em?: string | null
          email_erro?: string | null
          escola_id: string
          financeiro_id: string
          id?: string
          token: string
          ultimo_acesso_em?: string | null
        }
        Update: {
          acessos?: number
          criado_em?: string
          email_destino?: string | null
          email_enviado_em?: string | null
          email_erro?: string | null
          escola_id?: string
          financeiro_id?: string
          id?: string
          token?: string
          ultimo_acesso_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "boleto_links_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "boleto_links_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "boleto_links_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "boleto_links_financeiro_id_fkey"
            columns: ["financeiro_id"]
            isOneToOne: false
            referencedRelation: "financeiro"
            referencedColumns: ["id"]
          },
        ]
      }
      canal_sigiloso_mensagens: {
        Row: {
          aluno_id: string
          assunto: string
          created_at: string
          escola_id: string
          id: string
          identificado: boolean
          mensagem: string
          pessoa_id: string | null
          resposta_escola: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          assunto: string
          created_at?: string
          escola_id: string
          id?: string
          identificado?: boolean
          mensagem: string
          pessoa_id?: string | null
          resposta_escola?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          aluno_id?: string
          assunto?: string
          created_at?: string
          escola_id?: string
          id?: string
          identificado?: boolean
          mensagem?: string
          pessoa_id?: string | null
          resposta_escola?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "canal_sigiloso_mensagens_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "canal_sigiloso_mensagens_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "canal_sigiloso_mensagens_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "canal_sigiloso_mensagens_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "canal_sigiloso_mensagens_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "canal_sigiloso_mensagens_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "canal_sigiloso_mensagens_pessoa_id_fkey"
            columns: ["pessoa_id"]
            isOneToOne: false
            referencedRelation: "familia_pessoas"
            referencedColumns: ["id"]
          },
        ]
      }
      carteirinhas: {
        Row: {
          aluno_id: string
          codigo: string
          created_at: string
          emitida_em: string
          escola_id: string
          foto_url: string | null
          id: string
          qr_data: string | null
          status: string
          updated_at: string
          validade: string
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          codigo: string
          created_at?: string
          emitida_em?: string
          escola_id: string
          foto_url?: string | null
          id?: string
          qr_data?: string | null
          status?: string
          updated_at?: string
          validade: string
        }
        Update: {
          aluno_id?: string
          codigo?: string
          created_at?: string
          emitida_em?: string
          escola_id?: string
          foto_url?: string | null
          id?: string
          qr_data?: string | null
          status?: string
          updated_at?: string
          validade?: string
        }
        Relationships: [
          {
            foreignKeyName: "carteirinhas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "carteirinhas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "carteirinhas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      categorias: {
        Row: {
          diretor_cargo: string | null
          diretor_nome: string | null
          escola_id: string
          id: string
          nome: string
          nome_padrao_documento: string | null
          ordem: number | null
        }
        ComputedFields: never
        Insert: {
          diretor_cargo?: string | null
          diretor_nome?: string | null
          escola_id: string
          id?: string
          nome: string
          nome_padrao_documento?: string | null
          ordem?: number | null
        }
        Update: {
          diretor_cargo?: string | null
          diretor_nome?: string | null
          escola_id?: string
          id?: string
          nome?: string
          nome_padrao_documento?: string | null
          ordem?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "categorias_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "categorias_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "categorias_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      chamada_presencas: {
        Row: {
          chamada_id: string
          created_at: string
          id: string
          matricula_id: string
          observacao: string | null
          situacao: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          chamada_id: string
          created_at?: string
          id?: string
          matricula_id: string
          observacao?: string | null
          situacao?: string
          updated_at?: string
        }
        Update: {
          chamada_id?: string
          created_at?: string
          id?: string
          matricula_id?: string
          observacao?: string | null
          situacao?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chamada_presencas_chamada_id_fkey"
            columns: ["chamada_id"]
            isOneToOne: false
            referencedRelation: "chamadas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chamada_presencas_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "matriculas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chamada_presencas_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "chamada_presencas_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["matricula_id"]
          },
        ]
      }
      chamadas: {
        Row: {
          created_at: string
          data_aula: string
          disciplina_id: string | null
          escola_id: string
          horario_aula_id: string | null
          id: string
          observacao: string | null
          registrado_por: string | null
          turma_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_aula: string
          disciplina_id?: string | null
          escola_id: string
          horario_aula_id?: string | null
          id?: string
          observacao?: string | null
          registrado_por?: string | null
          turma_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_aula?: string
          disciplina_id?: string | null
          escola_id?: string
          horario_aula_id?: string | null
          id?: string
          observacao?: string | null
          registrado_por?: string | null
          turma_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "chamadas_disciplina_id_fkey"
            columns: ["disciplina_id"]
            isOneToOne: false
            referencedRelation: "disciplinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chamadas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chamadas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "chamadas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "chamadas_horario_aula_id_fkey"
            columns: ["horario_aula_id"]
            isOneToOne: false
            referencedRelation: "horarios_aulas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chamadas_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      cobranca_eventos: {
        Row: {
          chave_beneficiario: string
          detalhe: string | null
          escola_id: string | null
          headers: Json | null
          id: string
          id_evento: string
          movimento: string | null
          nosso_numero: string | null
          payload: NonNullable<Json>
          recebido_em: string
          status: string
        }
        ComputedFields: never
        Insert: {
          chave_beneficiario: string
          detalhe?: string | null
          escola_id?: string | null
          headers?: Json | null
          id?: string
          id_evento: string
          movimento?: string | null
          nosso_numero?: string | null
          payload: NonNullable<Json>
          recebido_em?: string
          status?: string
        }
        Update: {
          chave_beneficiario?: string
          detalhe?: string | null
          escola_id?: string | null
          headers?: Json | null
          id?: string
          id_evento?: string
          movimento?: string | null
          nosso_numero?: string | null
          payload?: NonNullable<Json>
          recebido_em?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "cobranca_eventos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cobranca_eventos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "cobranca_eventos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      cobranca_fila: {
        Row: {
          atualizado_em: string
          criado_em: string
          escola_id: string
          financeiro_id: string | null
          id: string
          nosso_numero: string | null
          operacao: string
          processado_em: string | null
          proxima_tentativa_em: string
          status: string
          tentativas: number
          ultimo_erro: string | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          criado_em?: string
          escola_id: string
          financeiro_id?: string | null
          id?: string
          nosso_numero?: string | null
          operacao: string
          processado_em?: string | null
          proxima_tentativa_em?: string
          status?: string
          tentativas?: number
          ultimo_erro?: string | null
        }
        Update: {
          atualizado_em?: string
          criado_em?: string
          escola_id?: string
          financeiro_id?: string | null
          id?: string
          nosso_numero?: string | null
          operacao?: string
          processado_em?: string | null
          proxima_tentativa_em?: string
          status?: string
          tentativas?: number
          ultimo_erro?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cobranca_fila_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cobranca_fila_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "cobranca_fila_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "cobranca_fila_financeiro_id_fkey"
            columns: ["financeiro_id"]
            isOneToOne: false
            referencedRelation: "financeiro"
            referencedColumns: ["id"]
          },
        ]
      }
      conselho_classe: {
        Row: {
          acoes_desenvolvidas: string | null
          assiduo: boolean | null
          autonomo: boolean | null
          bimestre: number
          comprometido: boolean | null
          created_at: string
          data_reuniao: string | null
          dificuldade_aprendizagem: boolean | null
          disciplina: string | null
          escola_id: string
          id: string
          indisciplinado: boolean | null
          matricula_id: string
          nao_faz_tarefas: boolean | null
          nao_respeita_regras: boolean | null
          participativo: boolean | null
          professor_nome: string | null
        }
        ComputedFields: never
        Insert: {
          acoes_desenvolvidas?: string | null
          assiduo?: boolean | null
          autonomo?: boolean | null
          bimestre: number
          comprometido?: boolean | null
          created_at?: string
          data_reuniao?: string | null
          dificuldade_aprendizagem?: boolean | null
          disciplina?: string | null
          escola_id: string
          id?: string
          indisciplinado?: boolean | null
          matricula_id: string
          nao_faz_tarefas?: boolean | null
          nao_respeita_regras?: boolean | null
          participativo?: boolean | null
          professor_nome?: string | null
        }
        Update: {
          acoes_desenvolvidas?: string | null
          assiduo?: boolean | null
          autonomo?: boolean | null
          bimestre?: number
          comprometido?: boolean | null
          created_at?: string
          data_reuniao?: string | null
          dificuldade_aprendizagem?: boolean | null
          disciplina?: string | null
          escola_id?: string
          id?: string
          indisciplinado?: boolean | null
          matricula_id?: string
          nao_faz_tarefas?: boolean | null
          nao_respeita_regras?: boolean | null
          participativo?: boolean | null
          professor_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conselho_classe_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conselho_classe_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "conselho_classe_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "conselho_classe_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "matriculas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conselho_classe_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "conselho_classe_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["matricula_id"]
          },
        ]
      }
      contas_a_pagar: {
        Row: {
          categoria: string
          codigo_barras: string | null
          competencia_ano: number | null
          competencia_mes: number | null
          competencia_referencia: string | null
          comprovante_url: string | null
          conta_bancaria_id: string | null
          contrato_id: string | null
          created_at: string
          data_pagamento: string | null
          data_vencimento: string
          descricao: string
          efetivado_em: string | null
          enviado_em: string | null
          escola_id: string
          faturado: boolean
          faturado_em: string | null
          forma_pagamento: string | null
          fornecedor: string
          fornecedor_id: string | null
          funcionario_id: string | null
          gateway_pagamento_id: string | null
          id: string
          professor_id: string | null
          status: string
          status_envio_banco: string
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          categoria?: string
          codigo_barras?: string | null
          competencia_ano?: number | null
          competencia_mes?: number | null
          competencia_referencia?: string | null
          comprovante_url?: string | null
          conta_bancaria_id?: string | null
          contrato_id?: string | null
          created_at?: string
          data_pagamento?: string | null
          data_vencimento: string
          descricao: string
          efetivado_em?: string | null
          enviado_em?: string | null
          escola_id: string
          faturado?: boolean
          faturado_em?: string | null
          forma_pagamento?: string | null
          fornecedor: string
          fornecedor_id?: string | null
          funcionario_id?: string | null
          gateway_pagamento_id?: string | null
          id?: string
          professor_id?: string | null
          status?: string
          status_envio_banco?: string
          updated_at?: string
          valor: number
        }
        Update: {
          categoria?: string
          codigo_barras?: string | null
          competencia_ano?: number | null
          competencia_mes?: number | null
          competencia_referencia?: string | null
          comprovante_url?: string | null
          conta_bancaria_id?: string | null
          contrato_id?: string | null
          created_at?: string
          data_pagamento?: string | null
          data_vencimento?: string
          descricao?: string
          efetivado_em?: string | null
          enviado_em?: string | null
          escola_id?: string
          faturado?: boolean
          faturado_em?: string | null
          forma_pagamento?: string | null
          fornecedor?: string
          fornecedor_id?: string | null
          funcionario_id?: string | null
          gateway_pagamento_id?: string | null
          id?: string
          professor_id?: string | null
          status?: string
          status_envio_banco?: string
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "contas_a_pagar_conta_bancaria_id_fkey"
            columns: ["conta_bancaria_id"]
            isOneToOne: false
            referencedRelation: "contas_bancarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contas_a_pagar_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contas_a_pagar_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contas_a_pagar_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "contas_a_pagar_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "contas_a_pagar_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contas_a_pagar_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contas_a_pagar_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "v_funcionarios_seguro"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contas_a_pagar_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "v_pagamentos_funcionarios_export"
            referencedColumns: ["funcionario_id"]
          },
          {
            foreignKeyName: "contas_a_pagar_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contas_a_pagar_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "v_pagamentos_professores_export"
            referencedColumns: ["professor_id"]
          },
          {
            foreignKeyName: "contas_a_pagar_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "v_professores_seguro"
            referencedColumns: ["id"]
          },
        ]
      }
      contas_bancarias: {
        Row: {
          agencia: string | null
          ativo: boolean
          banco: string | null
          chave_pix: string | null
          conta: string | null
          created_at: string
          data_saldo_inicial: string
          escola_id: string
          id: string
          nome: string
          saldo_atual: number
          saldo_inicial: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agencia?: string | null
          ativo?: boolean
          banco?: string | null
          chave_pix?: string | null
          conta?: string | null
          created_at?: string
          data_saldo_inicial?: string
          escola_id: string
          id?: string
          nome: string
          saldo_atual?: number
          saldo_inicial?: number
          updated_at?: string
        }
        Update: {
          agencia?: string | null
          ativo?: boolean
          banco?: string | null
          chave_pix?: string | null
          conta?: string | null
          created_at?: string
          data_saldo_inicial?: string
          escola_id?: string
          id?: string
          nome?: string
          saldo_atual?: number
          saldo_inicial?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "contas_bancarias_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contas_bancarias_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "contas_bancarias_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      contratantes: {
        Row: {
          atualizado_em: string
          cpf: string | null
          criado_em: string
          data_nascimento: string | null
          email: string | null
          endereco: string | null
          escola_id: string
          id: string
          nome: string
          profissao: string | null
          rg: string | null
          telefone: string | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          cpf?: string | null
          criado_em?: string
          data_nascimento?: string | null
          email?: string | null
          endereco?: string | null
          escola_id: string
          id?: string
          nome: string
          profissao?: string | null
          rg?: string | null
          telefone?: string | null
        }
        Update: {
          atualizado_em?: string
          cpf?: string | null
          criado_em?: string
          data_nascimento?: string | null
          email?: string | null
          endereco?: string | null
          escola_id?: string
          id?: string
          nome?: string
          profissao?: string | null
          rg?: string | null
          telefone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "contratantes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratantes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "contratantes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      contratos: {
        Row: {
          anexo_url: string | null
          categoria: string
          created_at: string
          data_fim: string | null
          data_inicio: string
          descricao: string
          dia_faturamento_automatico: number | null
          dia_vencimento: number
          escola_id: string
          fornecedor: string
          fornecedor_id: string | null
          id: string
          numero_contrato: string | null
          observacoes: string | null
          renovacao_automatica: boolean
          status: string
          updated_at: string
          valor_mensal: number
        }
        ComputedFields: never
        Insert: {
          anexo_url?: string | null
          categoria?: string
          created_at?: string
          data_fim?: string | null
          data_inicio: string
          descricao: string
          dia_faturamento_automatico?: number | null
          dia_vencimento?: number
          escola_id: string
          fornecedor: string
          fornecedor_id?: string | null
          id?: string
          numero_contrato?: string | null
          observacoes?: string | null
          renovacao_automatica?: boolean
          status?: string
          updated_at?: string
          valor_mensal: number
        }
        Update: {
          anexo_url?: string | null
          categoria?: string
          created_at?: string
          data_fim?: string | null
          data_inicio?: string
          descricao?: string
          dia_faturamento_automatico?: number | null
          dia_vencimento?: number
          escola_id?: string
          fornecedor?: string
          fornecedor_id?: string | null
          id?: string
          numero_contrato?: string | null
          observacoes?: string | null
          renovacao_automatica?: boolean
          status?: string
          updated_at?: string
          valor_mensal?: number
        }
        Relationships: [
          {
            foreignKeyName: "contratos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contratos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "contratos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "contratos_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
        ]
      }
      cotacoes: {
        Row: {
          condicao_pagamento: string | null
          created_at: string
          escola_id: string
          fornecedor: string
          id: string
          observacoes: string | null
          prazo_entrega: string | null
          quantidade: number
          selecionada: boolean
          solicitacao_id: string
          updated_at: string
          valor_total: number
          valor_unitario: number
        }
        ComputedFields: never
        Insert: {
          condicao_pagamento?: string | null
          created_at?: string
          escola_id: string
          fornecedor: string
          id?: string
          observacoes?: string | null
          prazo_entrega?: string | null
          quantidade?: number
          selecionada?: boolean
          solicitacao_id: string
          updated_at?: string
          valor_total?: number
          valor_unitario?: number
        }
        Update: {
          condicao_pagamento?: string | null
          created_at?: string
          escola_id?: string
          fornecedor?: string
          id?: string
          observacoes?: string | null
          prazo_entrega?: string | null
          quantidade?: number
          selecionada?: boolean
          solicitacao_id?: string
          updated_at?: string
          valor_total?: number
          valor_unitario?: number
        }
        Relationships: [
          {
            foreignKeyName: "cotacoes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cotacoes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "cotacoes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "cotacoes_solicitacao_id_fkey"
            columns: ["solicitacao_id"]
            isOneToOne: false
            referencedRelation: "solicitacoes_compra"
            referencedColumns: ["id"]
          },
        ]
      }
      cursos_extra: {
        Row: {
          ano_letivo: number
          ativo: boolean
          categoria: string
          contrato_id: string | null
          created_at: string
          dia_vencimento: number
          escola_id: string
          fornecedor_id: string | null
          id: string
          intervalo_meses: number
          nome: string
          numero_parcelas: number
          professor_nome: string | null
          sala: string | null
          updated_at: string
          vagas: number | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          ano_letivo: number
          ativo?: boolean
          categoria?: string
          contrato_id?: string | null
          created_at?: string
          dia_vencimento?: number
          escola_id: string
          fornecedor_id?: string | null
          id?: string
          intervalo_meses?: number
          nome: string
          numero_parcelas?: number
          professor_nome?: string | null
          sala?: string | null
          updated_at?: string
          vagas?: number | null
          valor?: number
        }
        Update: {
          ano_letivo?: number
          ativo?: boolean
          categoria?: string
          contrato_id?: string | null
          created_at?: string
          dia_vencimento?: number
          escola_id?: string
          fornecedor_id?: string | null
          id?: string
          intervalo_meses?: number
          nome?: string
          numero_parcelas?: number
          professor_nome?: string | null
          sala?: string | null
          updated_at?: string
          vagas?: number | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "cursos_extra_contrato_id_fkey"
            columns: ["contrato_id"]
            isOneToOne: false
            referencedRelation: "contratos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cursos_extra_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cursos_extra_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "cursos_extra_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "cursos_extra_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "parceiros"
            referencedColumns: ["id"]
          },
        ]
      }
      cursos_extra_horarios: {
        Row: {
          created_at: string
          curso_extra_id: string
          dia_semana: number
          escola_id: string
          hora_fim: string
          hora_inicio: string
          id: string
          sala: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          curso_extra_id: string
          dia_semana: number
          escola_id: string
          hora_fim: string
          hora_inicio: string
          id?: string
          sala?: string | null
        }
        Update: {
          created_at?: string
          curso_extra_id?: string
          dia_semana?: number
          escola_id?: string
          hora_fim?: string
          hora_inicio?: string
          id?: string
          sala?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "cursos_extra_horarios_curso_extra_id_fkey"
            columns: ["curso_extra_id"]
            isOneToOne: false
            referencedRelation: "cursos_extra"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cursos_extra_horarios_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cursos_extra_horarios_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "cursos_extra_horarios_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      cursos_extra_inscricoes: {
        Row: {
          aluno_id: string
          created_at: string
          curso_extra_id: string
          data_cancelamento: string | null
          data_inicio: string
          escola_id: string
          id: string
          matricula_id: string
          status: string
          updated_at: string
          valor_negociado: number | null
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          created_at?: string
          curso_extra_id: string
          data_cancelamento?: string | null
          data_inicio: string
          escola_id: string
          id?: string
          matricula_id: string
          status?: string
          updated_at?: string
          valor_negociado?: number | null
        }
        Update: {
          aluno_id?: string
          created_at?: string
          curso_extra_id?: string
          data_cancelamento?: string | null
          data_inicio?: string
          escola_id?: string
          id?: string
          matricula_id?: string
          status?: string
          updated_at?: string
          valor_negociado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "cursos_extra_inscricoes_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cursos_extra_inscricoes_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "cursos_extra_inscricoes_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "cursos_extra_inscricoes_curso_extra_id_fkey"
            columns: ["curso_extra_id"]
            isOneToOne: false
            referencedRelation: "cursos_extra"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cursos_extra_inscricoes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cursos_extra_inscricoes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "cursos_extra_inscricoes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "cursos_extra_inscricoes_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "matriculas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "cursos_extra_inscricoes_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "cursos_extra_inscricoes_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["matricula_id"]
          },
        ]
      }
      customizacoes_cliente: {
        Row: {
          categoria: string
          criado_em: string
          criado_por: string | null
          descricao: string | null
          escola_id: string
          id: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          categoria?: string
          criado_em?: string
          criado_por?: string | null
          descricao?: string | null
          escola_id: string
          id?: string
          titulo: string
        }
        Update: {
          categoria?: string
          criado_em?: string
          criado_por?: string | null
          descricao?: string | null
          escola_id?: string
          id?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "customizacoes_cliente_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customizacoes_cliente_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "customizacoes_cliente_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      disciplinas: {
        Row: {
          area_conhecimento: string | null
          ativo: boolean
          carga_horaria: number
          codigo: string | null
          created_at: string
          descricao: string | null
          escola_id: string
          id: string
          nome: string
          tipo_avaliacao: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_conhecimento?: string | null
          ativo?: boolean
          carga_horaria?: number
          codigo?: string | null
          created_at?: string
          descricao?: string | null
          escola_id: string
          id?: string
          nome: string
          tipo_avaliacao?: string
          updated_at?: string
        }
        Update: {
          area_conhecimento?: string | null
          ativo?: boolean
          carga_horaria?: number
          codigo?: string | null
          created_at?: string
          descricao?: string | null
          escola_id?: string
          id?: string
          nome?: string
          tipo_avaliacao?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "disciplinas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "disciplinas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "disciplinas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      document_categorias: {
        Row: {
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          nome: string
        }
        Update: {
          id?: string
          nome?: string
        }
        Relationships: []
      }
      document_template_campos: {
        Row: {
          chave: string
          criado_em: string
          id: string
          obrigatorio: boolean
          opcoes_selecao: Json | null
          ordem: number
          origem: string
          rotulo: string
          template_id: string
          tipo_dado: string
          visivel: boolean
        }
        ComputedFields: never
        Insert: {
          chave: string
          criado_em?: string
          id?: string
          obrigatorio?: boolean
          opcoes_selecao?: Json | null
          ordem?: number
          origem?: string
          rotulo: string
          template_id: string
          tipo_dado?: string
          visivel?: boolean
        }
        Update: {
          chave?: string
          criado_em?: string
          id?: string
          obrigatorio?: boolean
          opcoes_selecao?: Json | null
          ordem?: number
          origem?: string
          rotulo?: string
          template_id?: string
          tipo_dado?: string
          visivel?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "document_template_campos_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      document_templates: {
        Row: {
          ativo: boolean
          atualizado_em: string
          categoria_id: string | null
          codigo: string
          corpo_html: string
          criado_em: string
          descricao: string | null
          escola_id: string | null
          fonte_dados: string
          id: string
          nome: string
          orientacao: string
          versao: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          atualizado_em?: string
          categoria_id?: string | null
          codigo: string
          corpo_html: string
          criado_em?: string
          descricao?: string | null
          escola_id?: string | null
          fonte_dados?: string
          id?: string
          nome: string
          orientacao?: string
          versao?: number
        }
        Update: {
          ativo?: boolean
          atualizado_em?: string
          categoria_id?: string | null
          codigo?: string
          corpo_html?: string
          criado_em?: string
          descricao?: string | null
          escola_id?: string | null
          fonte_dados?: string
          id?: string
          nome?: string
          orientacao?: string
          versao?: number
        }
        Relationships: [
          {
            foreignKeyName: "document_templates_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "document_categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_templates_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "document_templates_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "document_templates_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      documentos_gerados: {
        Row: {
          aluno_id: string | null
          escola_id: string
          gerado_em: string
          gerado_por: string | null
          id: string
          template_id: string
          valores_utilizados: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          aluno_id?: string | null
          escola_id: string
          gerado_em?: string
          gerado_por?: string | null
          id?: string
          template_id: string
          valores_utilizados: NonNullable<Json>
        }
        Update: {
          aluno_id?: string | null
          escola_id?: string
          gerado_em?: string
          gerado_por?: string | null
          id?: string
          template_id?: string
          valores_utilizados?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "documentos_gerados_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_gerados_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "documentos_gerados_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "documentos_gerados_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_gerados_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "documentos_gerados_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "documentos_gerados_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "document_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      escola_assinaturas: {
        Row: {
          atualizado_em: string
          criado_em: string
          data_cancelamento: string | null
          data_fim_trial: string | null
          data_inicio: string
          dia_vencimento: number
          escola_id: string
          id: string
          plano_id: string
          status: string
          valor_mensal_contratado: number | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          criado_em?: string
          data_cancelamento?: string | null
          data_fim_trial?: string | null
          data_inicio?: string
          dia_vencimento?: number
          escola_id: string
          id?: string
          plano_id: string
          status?: string
          valor_mensal_contratado?: number | null
        }
        Update: {
          atualizado_em?: string
          criado_em?: string
          data_cancelamento?: string | null
          data_fim_trial?: string | null
          data_inicio?: string
          dia_vencimento?: number
          escola_id?: string
          id?: string
          plano_id?: string
          status?: string
          valor_mensal_contratado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "escola_assinaturas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: true
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escola_assinaturas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: true
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "escola_assinaturas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: true
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "escola_assinaturas_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "planos_saas"
            referencedColumns: ["id"]
          },
        ]
      }
      escola_links_compras: {
        Row: {
          ativo: boolean
          created_at: string
          criado_por: string | null
          escola_id: string
          id: string
          ordem: number
          orientacoes: string | null
          tipo: string
          titulo: string
          turma_id: string | null
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          criado_por?: string | null
          escola_id: string
          id?: string
          ordem?: number
          orientacoes?: string | null
          tipo?: string
          titulo: string
          turma_id?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          criado_por?: string | null
          escola_id?: string
          id?: string
          ordem?: number
          orientacoes?: string | null
          tipo?: string
          titulo?: string
          turma_id?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "escola_links_compras_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escola_links_compras_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "escola_links_compras_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "escola_links_compras_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      escolas: {
        Row: {
          assinatura_padrao_cargo: string | null
          assinatura_padrao_path: string | null
          ativo: boolean
          atraso_dias_tolerancia: number
          atualizado_em: string
          bairro: string | null
          campos_matricula_visiveis: NonNullable<Json>
          carteirinha_qr_url: string | null
          carteirinha_validade_meses: number
          cep: string | null
          cidade: string | null
          cie: string | null
          cnpj: string | null
          codigo: string | null
          criado_em: string
          dia_faturamento_automatico: number | null
          email: string | null
          endereco: string | null
          grupo_economico_id: string | null
          historico_ato_legal: string | null
          historico_diretor_nome: string | null
          historico_diretor_rg: string | null
          historico_linha1: string | null
          historico_linha2: string | null
          historico_media_promocao: number
          historico_observacoes: string | null
          historico_orgao_regional: string | null
          historico_secretario_nome: string | null
          historico_secretario_rg: string | null
          id: string
          inep: string | null
          logo_url: string | null
          media_aprovacao: number
          media_recuperacao: number
          modelo_avaliacao: string
          nome: string
          numero_empresa: number | null
          numero_unidade: number | null
          pontualidade_ativa: boolean
          pontualidade_dias_tolerancia: number
          razao_social: string | null
          telefone: string | null
          uf: string | null
        }
        ComputedFields: never
        Insert: {
          assinatura_padrao_cargo?: string | null
          assinatura_padrao_path?: string | null
          ativo?: boolean
          atraso_dias_tolerancia?: number
          atualizado_em?: string
          bairro?: string | null
          campos_matricula_visiveis?: NonNullable<Json>
          carteirinha_qr_url?: string | null
          carteirinha_validade_meses?: number
          cep?: string | null
          cidade?: string | null
          cie?: string | null
          cnpj?: string | null
          codigo?: string | null
          criado_em?: string
          dia_faturamento_automatico?: number | null
          email?: string | null
          endereco?: string | null
          grupo_economico_id?: string | null
          historico_ato_legal?: string | null
          historico_diretor_nome?: string | null
          historico_diretor_rg?: string | null
          historico_linha1?: string | null
          historico_linha2?: string | null
          historico_media_promocao?: number
          historico_observacoes?: string | null
          historico_orgao_regional?: string | null
          historico_secretario_nome?: string | null
          historico_secretario_rg?: string | null
          id?: string
          inep?: string | null
          logo_url?: string | null
          media_aprovacao?: number
          media_recuperacao?: number
          modelo_avaliacao?: string
          nome: string
          numero_empresa?: number | null
          numero_unidade?: number | null
          pontualidade_ativa?: boolean
          pontualidade_dias_tolerancia?: number
          razao_social?: string | null
          telefone?: string | null
          uf?: string | null
        }
        Update: {
          assinatura_padrao_cargo?: string | null
          assinatura_padrao_path?: string | null
          ativo?: boolean
          atraso_dias_tolerancia?: number
          atualizado_em?: string
          bairro?: string | null
          campos_matricula_visiveis?: NonNullable<Json>
          carteirinha_qr_url?: string | null
          carteirinha_validade_meses?: number
          cep?: string | null
          cidade?: string | null
          cie?: string | null
          cnpj?: string | null
          codigo?: string | null
          criado_em?: string
          dia_faturamento_automatico?: number | null
          email?: string | null
          endereco?: string | null
          grupo_economico_id?: string | null
          historico_ato_legal?: string | null
          historico_diretor_nome?: string | null
          historico_diretor_rg?: string | null
          historico_linha1?: string | null
          historico_linha2?: string | null
          historico_media_promocao?: number
          historico_observacoes?: string | null
          historico_orgao_regional?: string | null
          historico_secretario_nome?: string | null
          historico_secretario_rg?: string | null
          id?: string
          inep?: string | null
          logo_url?: string | null
          media_aprovacao?: number
          media_recuperacao?: number
          modelo_avaliacao?: string
          nome?: string
          numero_empresa?: number | null
          numero_unidade?: number | null
          pontualidade_ativa?: boolean
          pontualidade_dias_tolerancia?: number
          razao_social?: string | null
          telefone?: string | null
          uf?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "escolas_grupo_economico_id_fkey"
            columns: ["grupo_economico_id"]
            isOneToOne: false
            referencedRelation: "grupos_economicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escolas_grupo_economico_id_fkey"
            columns: ["grupo_economico_id"]
            isOneToOne: false
            referencedRelation: "v_consolidado_grupo"
            referencedColumns: ["grupo_id"]
          },
        ]
      }
      escolas_integracao_bancaria: {
        Row: {
          agencia: string
          ambiente: string
          ativo: boolean
          atualizado_em: string
          baixa_boleto_manual: boolean
          banco: string
          chave_pix: string
          codigo_acesso: string
          codigo_beneficiario: string
          conta_bancaria_id: string | null
          conta_corrente: string
          criado_em: string
          email_boleto_ativo: boolean
          email_boleto_dias_antes: number
          email_responder_para: string | null
          escola_id: string
          especie_documento: string
          id: string
          juros_mensal_percentual: number
          multa_percentual: number
          posto: string
          registrar_na_matricula: boolean
          tem_credenciais: boolean | null
          tipo_cobranca: string
          webhook_contrato_id: string | null
          webhook_segredo: string | null
          webhook_status: string | null
          x_api_key: string
        }
        ComputedFields: never
        Insert: {
          agencia: string
          ambiente?: string
          ativo?: boolean
          atualizado_em?: string
          baixa_boleto_manual?: boolean
          banco?: string
          chave_pix: string
          codigo_acesso: string
          codigo_beneficiario: string
          conta_bancaria_id?: string | null
          conta_corrente: string
          criado_em?: string
          email_boleto_ativo?: boolean
          email_boleto_dias_antes?: number
          email_responder_para?: string | null
          escola_id: string
          especie_documento?: string
          id?: string
          juros_mensal_percentual?: number
          multa_percentual?: number
          posto: string
          registrar_na_matricula?: boolean
          tem_credenciais?: never
          tipo_cobranca?: string
          webhook_contrato_id?: string | null
          webhook_segredo?: string | null
          webhook_status?: string | null
          x_api_key: string
        }
        Update: {
          agencia?: string
          ambiente?: string
          ativo?: boolean
          atualizado_em?: string
          baixa_boleto_manual?: boolean
          banco?: string
          chave_pix?: string
          codigo_acesso?: string
          codigo_beneficiario?: string
          conta_bancaria_id?: string | null
          conta_corrente?: string
          criado_em?: string
          email_boleto_ativo?: boolean
          email_boleto_dias_antes?: number
          email_responder_para?: string | null
          escola_id?: string
          especie_documento?: string
          id?: string
          juros_mensal_percentual?: number
          multa_percentual?: number
          posto?: string
          registrar_na_matricula?: boolean
          tem_credenciais?: never
          tipo_cobranca?: string
          webhook_contrato_id?: string | null
          webhook_segredo?: string | null
          webhook_status?: string | null
          x_api_key?: string
        }
        Relationships: [
          {
            foreignKeyName: "escolas_integracao_bancaria_conta_bancaria_id_fkey"
            columns: ["conta_bancaria_id"]
            isOneToOne: false
            referencedRelation: "contas_bancarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escolas_integracao_bancaria_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: true
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escolas_integracao_bancaria_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: true
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "escolas_integracao_bancaria_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: true
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      escolas_whatsapp_avisos: {
        Row: {
          atendimento_ativo: boolean
          atendimento_numero_teste: string | null
          ativo: boolean
          created_at: string
          escola_id: string
          instrucoes_extras: string | null
          sessao: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          atendimento_ativo?: boolean
          atendimento_numero_teste?: string | null
          ativo?: boolean
          created_at?: string
          escola_id: string
          instrucoes_extras?: string | null
          sessao: string
          updated_at?: string
        }
        Update: {
          atendimento_ativo?: boolean
          atendimento_numero_teste?: string | null
          ativo?: boolean
          created_at?: string
          escola_id?: string
          instrucoes_extras?: string | null
          sessao?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "escolas_whatsapp_avisos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: true
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escolas_whatsapp_avisos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: true
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "escolas_whatsapp_avisos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: true
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      eventos_calendario: {
        Row: {
          cor: string
          created_at: string
          data_fim: string | null
          data_inicio: string
          descricao: string | null
          escola_id: string
          id: string
          publico_alvo: string
          tipo: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cor?: string
          created_at?: string
          data_fim?: string | null
          data_inicio: string
          descricao?: string | null
          escola_id: string
          id?: string
          publico_alvo?: string
          tipo?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          cor?: string
          created_at?: string
          data_fim?: string | null
          data_inicio?: string
          descricao?: string | null
          escola_id?: string
          id?: string
          publico_alvo?: string
          tipo?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "eventos_calendario_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eventos_calendario_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "eventos_calendario_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      familia_codigos_login: {
        Row: {
          canal: string
          codigo_hash: string
          created_at: string
          destino: string
          expira_em: string
          id: string
          tentativas: number
          usado_em: string | null
        }
        ComputedFields: never
        Insert: {
          canal: string
          codigo_hash: string
          created_at?: string
          destino: string
          expira_em: string
          id?: string
          tentativas?: number
          usado_em?: string | null
        }
        Update: {
          canal?: string
          codigo_hash?: string
          created_at?: string
          destino?: string
          expira_em?: string
          id?: string
          tentativas?: number
          usado_em?: string | null
        }
        Relationships: []
      }
      familia_login_tentativas: {
        Row: {
          canal: string
          created_at: string
          destino: string
          detalhe: string | null
          id: string
          resultado: string
        }
        ComputedFields: never
        Insert: {
          canal: string
          created_at?: string
          destino: string
          detalhe?: string | null
          id?: string
          resultado: string
        }
        Update: {
          canal?: string
          created_at?: string
          destino?: string
          detalhe?: string | null
          id?: string
          resultado?: string
        }
        Relationships: []
      }
      familia_pessoas: {
        Row: {
          auth_user_id: string
          created_at: string
          email: string | null
          id: string
          nome: string | null
          telefone: string | null
          ultimo_acesso: string | null
        }
        ComputedFields: never
        Insert: {
          auth_user_id: string
          created_at?: string
          email?: string | null
          id?: string
          nome?: string | null
          telefone?: string | null
          ultimo_acesso?: string | null
        }
        Update: {
          auth_user_id?: string
          created_at?: string
          email?: string | null
          id?: string
          nome?: string | null
          telefone?: string | null
          ultimo_acesso?: string | null
        }
        Relationships: []
      }
      familia_vinculos: {
        Row: {
          aluno_id: string
          ativo: boolean
          bloqueio_manual: boolean
          created_at: string
          escola_id: string
          id: string
          origem: string
          parentesco: string
          pessoa_id: string
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          ativo?: boolean
          bloqueio_manual?: boolean
          created_at?: string
          escola_id: string
          id?: string
          origem?: string
          parentesco: string
          pessoa_id: string
        }
        Update: {
          aluno_id?: string
          ativo?: boolean
          bloqueio_manual?: boolean
          created_at?: string
          escola_id?: string
          id?: string
          origem?: string
          parentesco?: string
          pessoa_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "familia_vinculos_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "familia_vinculos_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "familia_vinculos_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "familia_vinculos_pessoa_id_fkey"
            columns: ["pessoa_id"]
            isOneToOne: false
            referencedRelation: "familia_pessoas"
            referencedColumns: ["id"]
          },
        ]
      }
      faturas_saas: {
        Row: {
          assinatura_id: string
          competencia_ano: number
          competencia_mes: number
          criado_em: string
          data_pagamento: string | null
          data_vencimento: string
          escola_id: string
          id: string
          nota_fiscal_url: string | null
          status: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          assinatura_id: string
          competencia_ano: number
          competencia_mes: number
          criado_em?: string
          data_pagamento?: string | null
          data_vencimento: string
          escola_id: string
          id?: string
          nota_fiscal_url?: string | null
          status?: string
          valor: number
        }
        Update: {
          assinatura_id?: string
          competencia_ano?: number
          competencia_mes?: number
          criado_em?: string
          data_pagamento?: string | null
          data_vencimento?: string
          escola_id?: string
          id?: string
          nota_fiscal_url?: string | null
          status?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "faturas_saas_assinatura_id_fkey"
            columns: ["assinatura_id"]
            isOneToOne: false
            referencedRelation: "escola_assinaturas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faturas_saas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faturas_saas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "faturas_saas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      fichas_descritivas: {
        Row: {
          atualizado_em: string
          bimestre: number | null
          escola_id: string
          id: string
          matricula_id: string
          professor_nome: string | null
          texto: string | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          bimestre?: number | null
          escola_id: string
          id?: string
          matricula_id: string
          professor_nome?: string | null
          texto?: string | null
        }
        Update: {
          atualizado_em?: string
          bimestre?: number | null
          escola_id?: string
          id?: string
          matricula_id?: string
          professor_nome?: string | null
          texto?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fichas_descritivas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fichas_descritivas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "fichas_descritivas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "fichas_descritivas_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "matriculas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fichas_descritivas_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "fichas_descritivas_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["matricula_id"]
          },
        ]
      }
      financeiro: {
        Row: {
          boleto_linha_digitavel: string | null
          created_at: string
          curso_extra_inscricao_id: string | null
          data_pagamento: string | null
          data_vencimento: string
          descricao: string
          escola_id: string
          faturado: boolean
          faturado_em: string | null
          forma_pagamento: string | null
          gateway_cobranca_id: string | null
          gateway_erro: string | null
          gateway_registrado_em: string | null
          gateway_status: string | null
          gateway_txid: string | null
          id: string
          link_pagamento: string | null
          matricula_id: string
          pix_qr_code: string | null
          responsavel_cpf: string | null
          responsavel_email: string | null
          responsavel_nome: string | null
          responsavel_telefone: string | null
          status: string
          tipo: string
          updated_at: string
          valor: number
          valor_antes_pagamento: number | null
          valor_integral: number | null
        }
        ComputedFields: never
        Insert: {
          boleto_linha_digitavel?: string | null
          created_at?: string
          curso_extra_inscricao_id?: string | null
          data_pagamento?: string | null
          data_vencimento: string
          descricao: string
          escola_id: string
          faturado?: boolean
          faturado_em?: string | null
          forma_pagamento?: string | null
          gateway_cobranca_id?: string | null
          gateway_erro?: string | null
          gateway_registrado_em?: string | null
          gateway_status?: string | null
          gateway_txid?: string | null
          id?: string
          link_pagamento?: string | null
          matricula_id: string
          pix_qr_code?: string | null
          responsavel_cpf?: string | null
          responsavel_email?: string | null
          responsavel_nome?: string | null
          responsavel_telefone?: string | null
          status?: string
          tipo?: string
          updated_at?: string
          valor: number
          valor_antes_pagamento?: number | null
          valor_integral?: number | null
        }
        Update: {
          boleto_linha_digitavel?: string | null
          created_at?: string
          curso_extra_inscricao_id?: string | null
          data_pagamento?: string | null
          data_vencimento?: string
          descricao?: string
          escola_id?: string
          faturado?: boolean
          faturado_em?: string | null
          forma_pagamento?: string | null
          gateway_cobranca_id?: string | null
          gateway_erro?: string | null
          gateway_registrado_em?: string | null
          gateway_status?: string | null
          gateway_txid?: string | null
          id?: string
          link_pagamento?: string | null
          matricula_id?: string
          pix_qr_code?: string | null
          responsavel_cpf?: string | null
          responsavel_email?: string | null
          responsavel_nome?: string | null
          responsavel_telefone?: string | null
          status?: string
          tipo?: string
          updated_at?: string
          valor?: number
          valor_antes_pagamento?: number | null
          valor_integral?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "financeiro_curso_extra_inscricao_id_fkey"
            columns: ["curso_extra_inscricao_id"]
            isOneToOne: false
            referencedRelation: "cursos_extra_inscricoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "financeiro_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "financeiro_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "matriculas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "financeiro_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["matricula_id"]
          },
        ]
      }
      fornecedores: {
        Row: {
          agencia: string | null
          agencia_dv: string | null
          ativo: boolean
          bairro: string | null
          banco: string | null
          banco_codigo: string | null
          categoria: string | null
          cep: string | null
          chave_pix: string | null
          cidade: string | null
          cnpj_cpf: string | null
          conta: string | null
          conta_dv: string | null
          created_at: string
          email: string | null
          endereco: string | null
          escola_id: string
          id: string
          nome: string
          observacoes: string | null
          razao_social: string | null
          telefone: string | null
          tipo_chave_pix: string | null
          tipo_conta: string | null
          uf: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agencia?: string | null
          agencia_dv?: string | null
          ativo?: boolean
          bairro?: string | null
          banco?: string | null
          banco_codigo?: string | null
          categoria?: string | null
          cep?: string | null
          chave_pix?: string | null
          cidade?: string | null
          cnpj_cpf?: string | null
          conta?: string | null
          conta_dv?: string | null
          created_at?: string
          email?: string | null
          endereco?: string | null
          escola_id: string
          id?: string
          nome: string
          observacoes?: string | null
          razao_social?: string | null
          telefone?: string | null
          tipo_chave_pix?: string | null
          tipo_conta?: string | null
          uf?: string | null
          updated_at?: string
        }
        Update: {
          agencia?: string | null
          agencia_dv?: string | null
          ativo?: boolean
          bairro?: string | null
          banco?: string | null
          banco_codigo?: string | null
          categoria?: string | null
          cep?: string | null
          chave_pix?: string | null
          cidade?: string | null
          cnpj_cpf?: string | null
          conta?: string | null
          conta_dv?: string | null
          created_at?: string
          email?: string | null
          endereco?: string | null
          escola_id?: string
          id?: string
          nome?: string
          observacoes?: string | null
          razao_social?: string | null
          telefone?: string | null
          tipo_chave_pix?: string | null
          tipo_conta?: string | null
          uf?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fornecedores_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fornecedores_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "fornecedores_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      frequencia_bimestral: {
        Row: {
          bimestre: number
          created_at: string
          disciplina_id: string | null
          escola_id: string
          faltas_compensadas: number
          faltas_nao_compensadas: number
          id: string
          matricula_id: string
        }
        ComputedFields: never
        Insert: {
          bimestre: number
          created_at?: string
          disciplina_id?: string | null
          escola_id: string
          faltas_compensadas?: number
          faltas_nao_compensadas?: number
          id?: string
          matricula_id: string
        }
        Update: {
          bimestre?: number
          created_at?: string
          disciplina_id?: string | null
          escola_id?: string
          faltas_compensadas?: number
          faltas_nao_compensadas?: number
          id?: string
          matricula_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "frequencia_bimestral_disciplina_id_fkey"
            columns: ["disciplina_id"]
            isOneToOne: false
            referencedRelation: "disciplinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "frequencia_bimestral_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "frequencia_bimestral_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "frequencia_bimestral_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "frequencia_bimestral_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "matriculas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "frequencia_bimestral_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "frequencia_bimestral_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["matricula_id"]
          },
        ]
      }
      funcionario_dependentes: {
        Row: {
          cpf: string | null
          created_at: string
          data_nascimento: string | null
          escola_id: string
          funcionario_id: string
          id: string
          nome: string
          parentesco: string
        }
        ComputedFields: never
        Insert: {
          cpf?: string | null
          created_at?: string
          data_nascimento?: string | null
          escola_id: string
          funcionario_id: string
          id?: string
          nome: string
          parentesco: string
        }
        Update: {
          cpf?: string | null
          created_at?: string
          data_nascimento?: string | null
          escola_id?: string
          funcionario_id?: string
          id?: string
          nome?: string
          parentesco?: string
        }
        Relationships: [
          {
            foreignKeyName: "funcionario_dependentes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funcionario_dependentes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "funcionario_dependentes_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "funcionario_dependentes_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "funcionarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funcionario_dependentes_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "v_funcionarios_seguro"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funcionario_dependentes_funcionario_id_fkey"
            columns: ["funcionario_id"]
            isOneToOne: false
            referencedRelation: "v_pagamentos_funcionarios_export"
            referencedColumns: ["funcionario_id"]
          },
        ]
      }
      funcionarios: {
        Row: {
          agencia: string | null
          agencia_dv: string | null
          ativo: boolean
          bairro: string | null
          banco_codigo: string | null
          banco_nome: string | null
          cargo: string | null
          categoria_esocial: string
          cep: string | null
          chave_pix: string | null
          cidade: string | null
          codigo_cbo: string | null
          conta: string | null
          conta_dv: string | null
          cor_raca: string | null
          cpf: string
          created_at: string
          ctps_numero: string | null
          ctps_serie: string | null
          data_admissao: string
          data_demissao: string | null
          data_inicio_funcao: string | null
          data_nascimento: string | null
          data_vigencia_salario: string | null
          departamento: string | null
          dia_pagamento: number | null
          email: string | null
          endereco: string | null
          escola_id: string
          estado_civil: string | null
          foto_url: string | null
          funcao: string | null
          grau_instrucao: string | null
          horario_trabalho: string | null
          id: string
          jornada_semanal_horas: number | null
          nacionalidade: string | null
          naturalidade_cidade: string | null
          naturalidade_uf: string | null
          nome: string
          nome_mae: string | null
          nome_pai: string | null
          observacoes: string | null
          pis_pasep: string | null
          plano_saude: number | null
          rg: string | null
          rg_orgao_emissor: string | null
          salario_base: number
          sexo: string | null
          telefone: string | null
          tipo_chave_pix: string | null
          tipo_conta: string | null
          tipo_contrato: string
          uf: string | null
          updated_at: string
          vale_refeicao: number | null
          vale_transporte: number | null
        }
        ComputedFields: never
        Insert: {
          agencia?: string | null
          agencia_dv?: string | null
          ativo?: boolean
          bairro?: string | null
          banco_codigo?: string | null
          banco_nome?: string | null
          cargo?: string | null
          categoria_esocial?: string
          cep?: string | null
          chave_pix?: string | null
          cidade?: string | null
          codigo_cbo?: string | null
          conta?: string | null
          conta_dv?: string | null
          cor_raca?: string | null
          cpf: string
          created_at?: string
          ctps_numero?: string | null
          ctps_serie?: string | null
          data_admissao: string
          data_demissao?: string | null
          data_inicio_funcao?: string | null
          data_nascimento?: string | null
          data_vigencia_salario?: string | null
          departamento?: string | null
          dia_pagamento?: number | null
          email?: string | null
          endereco?: string | null
          escola_id: string
          estado_civil?: string | null
          foto_url?: string | null
          funcao?: string | null
          grau_instrucao?: string | null
          horario_trabalho?: string | null
          id?: string
          jornada_semanal_horas?: number | null
          nacionalidade?: string | null
          naturalidade_cidade?: string | null
          naturalidade_uf?: string | null
          nome: string
          nome_mae?: string | null
          nome_pai?: string | null
          observacoes?: string | null
          pis_pasep?: string | null
          plano_saude?: number | null
          rg?: string | null
          rg_orgao_emissor?: string | null
          salario_base?: number
          sexo?: string | null
          telefone?: string | null
          tipo_chave_pix?: string | null
          tipo_conta?: string | null
          tipo_contrato?: string
          uf?: string | null
          updated_at?: string
          vale_refeicao?: number | null
          vale_transporte?: number | null
        }
        Update: {
          agencia?: string | null
          agencia_dv?: string | null
          ativo?: boolean
          bairro?: string | null
          banco_codigo?: string | null
          banco_nome?: string | null
          cargo?: string | null
          categoria_esocial?: string
          cep?: string | null
          chave_pix?: string | null
          cidade?: string | null
          codigo_cbo?: string | null
          conta?: string | null
          conta_dv?: string | null
          cor_raca?: string | null
          cpf?: string
          created_at?: string
          ctps_numero?: string | null
          ctps_serie?: string | null
          data_admissao?: string
          data_demissao?: string | null
          data_inicio_funcao?: string | null
          data_nascimento?: string | null
          data_vigencia_salario?: string | null
          departamento?: string | null
          dia_pagamento?: number | null
          email?: string | null
          endereco?: string | null
          escola_id?: string
          estado_civil?: string | null
          foto_url?: string | null
          funcao?: string | null
          grau_instrucao?: string | null
          horario_trabalho?: string | null
          id?: string
          jornada_semanal_horas?: number | null
          nacionalidade?: string | null
          naturalidade_cidade?: string | null
          naturalidade_uf?: string | null
          nome?: string
          nome_mae?: string | null
          nome_pai?: string | null
          observacoes?: string | null
          pis_pasep?: string | null
          plano_saude?: number | null
          rg?: string | null
          rg_orgao_emissor?: string | null
          salario_base?: number
          sexo?: string | null
          telefone?: string | null
          tipo_chave_pix?: string | null
          tipo_conta?: string | null
          tipo_contrato?: string
          uf?: string | null
          updated_at?: string
          vale_refeicao?: number | null
          vale_transporte?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "funcionarios_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funcionarios_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "funcionarios_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      grupos_economicos: {
        Row: {
          cnpj_mantenedora: string | null
          codigo: string | null
          criado_em: string
          id: string
          nome: string
          numero: number | null
        }
        ComputedFields: never
        Insert: {
          cnpj_mantenedora?: string | null
          codigo?: string | null
          criado_em?: string
          id?: string
          nome: string
          numero?: number | null
        }
        Update: {
          cnpj_mantenedora?: string | null
          codigo?: string | null
          criado_em?: string
          id?: string
          nome?: string
          numero?: number | null
        }
        Relationships: []
      }
      historico_componentes_diversificados: {
        Row: {
          created_at: string
          escola_id: string
          id: string
          nome: string
          ordem: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          escola_id: string
          id?: string
          nome: string
          ordem?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          escola_id?: string
          id?: string
          nome?: string
          ordem?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "historico_componentes_diversificados_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_componentes_diversificados_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "historico_componentes_diversificados_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      historico_escolar_anos: {
        Row: {
          aluno_id: string
          ano_letivo: number
          carga_horaria_bnc: string | null
          carga_horaria_diversificada: string | null
          carga_horaria_total: string | null
          created_at: string
          dias_letivos: string | null
          escola_id: string
          estabelecimento: string
          faltas: string | null
          frequencia_percentual: string | null
          id: string
          matricula_id: string | null
          municipio: string | null
          numero_chamada: string | null
          resultado_final: string | null
          serie: string
          turma_nome: string | null
          turno: string | null
          uf: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          ano_letivo: number
          carga_horaria_bnc?: string | null
          carga_horaria_diversificada?: string | null
          carga_horaria_total?: string | null
          created_at?: string
          dias_letivos?: string | null
          escola_id: string
          estabelecimento: string
          faltas?: string | null
          frequencia_percentual?: string | null
          id?: string
          matricula_id?: string | null
          municipio?: string | null
          numero_chamada?: string | null
          resultado_final?: string | null
          serie: string
          turma_nome?: string | null
          turno?: string | null
          uf?: string | null
          updated_at?: string
        }
        Update: {
          aluno_id?: string
          ano_letivo?: number
          carga_horaria_bnc?: string | null
          carga_horaria_diversificada?: string | null
          carga_horaria_total?: string | null
          created_at?: string
          dias_letivos?: string | null
          escola_id?: string
          estabelecimento?: string
          faltas?: string | null
          frequencia_percentual?: string | null
          id?: string
          matricula_id?: string | null
          municipio?: string | null
          numero_chamada?: string | null
          resultado_final?: string | null
          serie?: string
          turma_nome?: string | null
          turno?: string | null
          uf?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "historico_escolar_anos_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_escolar_anos_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "historico_escolar_anos_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "historico_escolar_anos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_escolar_anos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "historico_escolar_anos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "historico_escolar_anos_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "matriculas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "historico_escolar_anos_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "historico_escolar_anos_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["matricula_id"]
          },
        ]
      }
      historico_escolar_notas: {
        Row: {
          area_conhecimento: string
          created_at: string
          disciplina: string
          historico_ano_id: string
          id: string
          nota: string | null
          ordem: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_conhecimento?: string
          created_at?: string
          disciplina: string
          historico_ano_id: string
          id?: string
          nota?: string | null
          ordem?: number
          updated_at?: string
        }
        Update: {
          area_conhecimento?: string
          created_at?: string
          disciplina?: string
          historico_ano_id?: string
          id?: string
          nota?: string | null
          ordem?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "historico_escolar_notas_historico_ano_id_fkey"
            columns: ["historico_ano_id"]
            isOneToOne: false
            referencedRelation: "historico_escolar_anos"
            referencedColumns: ["id"]
          },
        ]
      }
      historico_escolar_notas_bimestrais: {
        Row: {
          bimestre: number
          created_at: string
          disciplina: string
          historico_ano_id: string
          id: string
          nota: string | null
        }
        ComputedFields: never
        Insert: {
          bimestre: number
          created_at?: string
          disciplina: string
          historico_ano_id: string
          id?: string
          nota?: string | null
        }
        Update: {
          bimestre?: number
          created_at?: string
          disciplina?: string
          historico_ano_id?: string
          id?: string
          nota?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "historico_escolar_notas_bimestrais_historico_ano_id_fkey"
            columns: ["historico_ano_id"]
            isOneToOne: false
            referencedRelation: "historico_escolar_anos"
            referencedColumns: ["id"]
          },
        ]
      }
      horarios_aulas: {
        Row: {
          ano_letivo: number
          created_at: string
          dia_semana: number
          disciplina_id: string | null
          disciplina_texto_legado: string
          escola_id: string
          hora_fim: string
          hora_inicio: string
          id: string
          professor: string | null
          professor_id: string | null
          sala: string | null
          turma_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ano_letivo: number
          created_at?: string
          dia_semana: number
          disciplina_id?: string | null
          disciplina_texto_legado: string
          escola_id: string
          hora_fim: string
          hora_inicio: string
          id?: string
          professor?: string | null
          professor_id?: string | null
          sala?: string | null
          turma_id: string
          updated_at?: string
        }
        Update: {
          ano_letivo?: number
          created_at?: string
          dia_semana?: number
          disciplina_id?: string | null
          disciplina_texto_legado?: string
          escola_id?: string
          hora_fim?: string
          hora_inicio?: string
          id?: string
          professor?: string | null
          professor_id?: string | null
          sala?: string | null
          turma_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_horarios_aulas_turma"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "horarios_aulas_disciplina_id_fkey"
            columns: ["disciplina_id"]
            isOneToOne: false
            referencedRelation: "disciplinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "horarios_aulas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "horarios_aulas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "horarios_aulas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "horarios_aulas_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "horarios_aulas_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "v_pagamentos_professores_export"
            referencedColumns: ["professor_id"]
          },
          {
            foreignKeyName: "horarios_aulas_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "v_professores_seguro"
            referencedColumns: ["id"]
          },
        ]
      }
      liquidacoes_externas: {
        Row: {
          atualizado_em: string
          candidatos: NonNullable<Json>
          criado_em: string
          data_pagamento: string | null
          escola_id: string
          financeiro_id: string | null
          id: string
          motivo: string | null
          nosso_numero: string
          pagador_doc_final: string | null
          pagador_nome: string | null
          resolvido_em: string | null
          resolvido_por: string | null
          resultado: string
          situacao: string
          tipo_liquidacao: string | null
          valor_nominal: number | null
          valor_pago: number | null
          vencimento: string | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          candidatos?: NonNullable<Json>
          criado_em?: string
          data_pagamento?: string | null
          escola_id: string
          financeiro_id?: string | null
          id?: string
          motivo?: string | null
          nosso_numero: string
          pagador_doc_final?: string | null
          pagador_nome?: string | null
          resolvido_em?: string | null
          resolvido_por?: string | null
          resultado: string
          situacao?: string
          tipo_liquidacao?: string | null
          valor_nominal?: number | null
          valor_pago?: number | null
          vencimento?: string | null
        }
        Update: {
          atualizado_em?: string
          candidatos?: NonNullable<Json>
          criado_em?: string
          data_pagamento?: string | null
          escola_id?: string
          financeiro_id?: string | null
          id?: string
          motivo?: string | null
          nosso_numero?: string
          pagador_doc_final?: string | null
          pagador_nome?: string | null
          resolvido_em?: string | null
          resolvido_por?: string | null
          resultado?: string
          situacao?: string
          tipo_liquidacao?: string | null
          valor_nominal?: number | null
          valor_pago?: number | null
          vencimento?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "liquidacoes_externas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "liquidacoes_externas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "liquidacoes_externas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "liquidacoes_externas_financeiro_id_fkey"
            columns: ["financeiro_id"]
            isOneToOne: false
            referencedRelation: "financeiro"
            referencedColumns: ["id"]
          },
        ]
      }
      listas_materiais: {
        Row: {
          ano_letivo: number
          ativo: boolean
          created_at: string
          criado_por: string | null
          escola_id: string
          id: string
          itens: string
          material_didatico_texto: string | null
          material_didatico_url: string | null
          mochila_texto: string | null
          orientacoes: string | null
          titulo: string
          turma_id: string
          uniforme_texto: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ano_letivo: number
          ativo?: boolean
          created_at?: string
          criado_por?: string | null
          escola_id: string
          id?: string
          itens: string
          material_didatico_texto?: string | null
          material_didatico_url?: string | null
          mochila_texto?: string | null
          orientacoes?: string | null
          titulo: string
          turma_id: string
          uniforme_texto?: string | null
          updated_at?: string
        }
        Update: {
          ano_letivo?: number
          ativo?: boolean
          created_at?: string
          criado_por?: string | null
          escola_id?: string
          id?: string
          itens?: string
          material_didatico_texto?: string | null
          material_didatico_url?: string | null
          mochila_texto?: string | null
          orientacoes?: string | null
          titulo?: string
          turma_id?: string
          uniforme_texto?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "listas_materiais_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "listas_materiais_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "listas_materiais_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "listas_materiais_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      livros_leitura: {
        Row: {
          autor: string | null
          created_at: string
          escola_id: string
          id: string
          mes_previsto: number | null
          observacao: string | null
          professor_id: string | null
          titulo: string
          turma_id: string
        }
        ComputedFields: never
        Insert: {
          autor?: string | null
          created_at?: string
          escola_id: string
          id?: string
          mes_previsto?: number | null
          observacao?: string | null
          professor_id?: string | null
          titulo: string
          turma_id: string
        }
        Update: {
          autor?: string | null
          created_at?: string
          escola_id?: string
          id?: string
          mes_previsto?: number | null
          observacao?: string | null
          professor_id?: string | null
          titulo?: string
          turma_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "livros_leitura_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "livros_leitura_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "livros_leitura_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "livros_leitura_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "livros_leitura_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "v_pagamentos_professores_export"
            referencedColumns: ["professor_id"]
          },
          {
            foreignKeyName: "livros_leitura_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "v_professores_seguro"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "livros_leitura_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      matricula_valores_opcionais: {
        Row: {
          matricula_id: string
          valor_opcional_id: string
        }
        ComputedFields: never
        Insert: {
          matricula_id: string
          valor_opcional_id: string
        }
        Update: {
          matricula_id?: string
          valor_opcional_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "matricula_valores_opcionais_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "matriculas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matricula_valores_opcionais_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "matricula_valores_opcionais_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "matricula_valores_opcionais_valor_opcional_id_fkey"
            columns: ["valor_opcional_id"]
            isOneToOne: false
            referencedRelation: "valores_opcionais_matricula"
            referencedColumns: ["id"]
          },
        ]
      }
      matriculas: {
        Row: {
          aluno_id: string
          bolsa_100: boolean
          created_at: string
          data_ingresso: string
          data_vencimento_matricula: string | null
          datas_taxa_matricula: string[] | null
          dia_vencimento_mensalidade: number | null
          dividir_taxa_matricula: boolean
          escola_id: string
          id: string
          mensalidade_dividida: boolean
          modalidade_financeira_id: string | null
          parcelas_taxa_matricula: number
          percentual_desconto: number | null
          responsavel2_cpf: string | null
          responsavel2_email: string | null
          responsavel2_nome: string | null
          responsavel2_percentual: number
          responsavel2_telefone: string | null
          status_pagamento: string
          turma_id: string
          updated_at: string
          valor_mensalidade_negociado: number | null
          valor_taxa_matricula: number | null
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          bolsa_100?: boolean
          created_at?: string
          data_ingresso?: string
          data_vencimento_matricula?: string | null
          datas_taxa_matricula?: string[] | null
          dia_vencimento_mensalidade?: number | null
          dividir_taxa_matricula?: boolean
          escola_id: string
          id?: string
          mensalidade_dividida?: boolean
          modalidade_financeira_id?: string | null
          parcelas_taxa_matricula?: number
          percentual_desconto?: number | null
          responsavel2_cpf?: string | null
          responsavel2_email?: string | null
          responsavel2_nome?: string | null
          responsavel2_percentual?: number
          responsavel2_telefone?: string | null
          status_pagamento?: string
          turma_id: string
          updated_at?: string
          valor_mensalidade_negociado?: number | null
          valor_taxa_matricula?: number | null
        }
        Update: {
          aluno_id?: string
          bolsa_100?: boolean
          created_at?: string
          data_ingresso?: string
          data_vencimento_matricula?: string | null
          datas_taxa_matricula?: string[] | null
          dia_vencimento_mensalidade?: number | null
          dividir_taxa_matricula?: boolean
          escola_id?: string
          id?: string
          mensalidade_dividida?: boolean
          modalidade_financeira_id?: string | null
          parcelas_taxa_matricula?: number
          percentual_desconto?: number | null
          responsavel2_cpf?: string | null
          responsavel2_email?: string | null
          responsavel2_nome?: string | null
          responsavel2_percentual?: number
          responsavel2_telefone?: string | null
          status_pagamento?: string
          turma_id?: string
          updated_at?: string
          valor_mensalidade_negociado?: number | null
          valor_taxa_matricula?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "matriculas_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matriculas_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "matriculas_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "matriculas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matriculas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "matriculas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "matriculas_modalidade_financeira_id_fkey"
            columns: ["modalidade_financeira_id"]
            isOneToOne: false
            referencedRelation: "modalidades_financeiras_turma"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matriculas_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      matriz_disciplinas: {
        Row: {
          carga_horaria: number
          created_at: string
          disciplina_id: string
          escola_id: string
          id: string
          matriz_id: string
          ordem: number
        }
        ComputedFields: never
        Insert: {
          carga_horaria?: number
          created_at?: string
          disciplina_id: string
          escola_id: string
          id?: string
          matriz_id: string
          ordem?: number
        }
        Update: {
          carga_horaria?: number
          created_at?: string
          disciplina_id?: string
          escola_id?: string
          id?: string
          matriz_id?: string
          ordem?: number
        }
        Relationships: [
          {
            foreignKeyName: "matriz_disciplinas_disciplina_id_fkey"
            columns: ["disciplina_id"]
            isOneToOne: false
            referencedRelation: "disciplinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matriz_disciplinas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matriz_disciplinas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "matriz_disciplinas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "matriz_disciplinas_matriz_id_fkey"
            columns: ["matriz_id"]
            isOneToOne: false
            referencedRelation: "matrizes_curriculares"
            referencedColumns: ["id"]
          },
        ]
      }
      matrizes_curriculares: {
        Row: {
          ano_letivo: number
          ativo: boolean
          base_curricular: string | null
          carga_horaria_total: number | null
          categoria_id: string | null
          coordenador_responsavel: string | null
          created_at: string
          descricao: string | null
          escola_id: string
          id: string
          nome: string
          serie: string
          turno: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ano_letivo: number
          ativo?: boolean
          base_curricular?: string | null
          carga_horaria_total?: number | null
          categoria_id?: string | null
          coordenador_responsavel?: string | null
          created_at?: string
          descricao?: string | null
          escola_id: string
          id?: string
          nome: string
          serie: string
          turno?: string
          updated_at?: string
        }
        Update: {
          ano_letivo?: number
          ativo?: boolean
          base_curricular?: string | null
          carga_horaria_total?: number | null
          categoria_id?: string | null
          coordenador_responsavel?: string | null
          created_at?: string
          descricao?: string | null
          escola_id?: string
          id?: string
          nome?: string
          serie?: string
          turno?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "matrizes_curriculares_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matrizes_curriculares_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matrizes_curriculares_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "matrizes_curriculares_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      modalidades_financeiras_turma: {
        Row: {
          ativo: boolean
          created_at: string
          escola_id: string
          id: string
          nome: string
          ordem: number
          turma_id: string
          updated_at: string
          valor_mensalidade: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          escola_id: string
          id?: string
          nome: string
          ordem?: number
          turma_id: string
          updated_at?: string
          valor_mensalidade: number
        }
        Update: {
          ativo?: boolean
          created_at?: string
          escola_id?: string
          id?: string
          nome?: string
          ordem?: number
          turma_id?: string
          updated_at?: string
          valor_mensalidade?: number
        }
        Relationships: [
          {
            foreignKeyName: "modalidades_financeiras_turma_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "modalidades_financeiras_turma_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "modalidades_financeiras_turma_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "modalidades_financeiras_turma_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: false
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      modulos_sistema: {
        Row: {
          codigo: string
          id: string
          nome: string
          ordem: number | null
        }
        ComputedFields: never
        Insert: {
          codigo: string
          id?: string
          nome: string
          ordem?: number | null
        }
        Update: {
          codigo?: string
          id?: string
          nome?: string
          ordem?: number | null
        }
        Relationships: []
      }
      movimentacoes_bancarias: {
        Row: {
          conta_a_pagar_id: string | null
          conta_bancaria_id: string
          created_at: string
          criado_por: string | null
          data: string
          descricao: string | null
          escola_id: string
          financeiro_id: string | null
          gateway_ref: string | null
          id: string
          identificada: boolean
          natureza: string
          origem: string
          receita_avulsa_id: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          conta_a_pagar_id?: string | null
          conta_bancaria_id: string
          created_at?: string
          criado_por?: string | null
          data?: string
          descricao?: string | null
          escola_id: string
          financeiro_id?: string | null
          gateway_ref?: string | null
          id?: string
          identificada?: boolean
          natureza: string
          origem?: string
          receita_avulsa_id?: string | null
          valor: number
        }
        Update: {
          conta_a_pagar_id?: string | null
          conta_bancaria_id?: string
          created_at?: string
          criado_por?: string | null
          data?: string
          descricao?: string | null
          escola_id?: string
          financeiro_id?: string | null
          gateway_ref?: string | null
          id?: string
          identificada?: boolean
          natureza?: string
          origem?: string
          receita_avulsa_id?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "movimentacoes_bancarias_conta_a_pagar_id_fkey"
            columns: ["conta_a_pagar_id"]
            isOneToOne: false
            referencedRelation: "contas_a_pagar"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimentacoes_bancarias_conta_a_pagar_id_fkey"
            columns: ["conta_a_pagar_id"]
            isOneToOne: false
            referencedRelation: "v_pagamentos_funcionarios_export"
            referencedColumns: ["conta_id"]
          },
          {
            foreignKeyName: "movimentacoes_bancarias_conta_a_pagar_id_fkey"
            columns: ["conta_a_pagar_id"]
            isOneToOne: false
            referencedRelation: "v_pagamentos_professores_export"
            referencedColumns: ["conta_id"]
          },
          {
            foreignKeyName: "movimentacoes_bancarias_conta_bancaria_id_fkey"
            columns: ["conta_bancaria_id"]
            isOneToOne: false
            referencedRelation: "contas_bancarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimentacoes_bancarias_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimentacoes_bancarias_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "movimentacoes_bancarias_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "movimentacoes_bancarias_financeiro_id_fkey"
            columns: ["financeiro_id"]
            isOneToOne: false
            referencedRelation: "financeiro"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimentacoes_bancarias_receita_avulsa_id_fkey"
            columns: ["receita_avulsa_id"]
            isOneToOne: false
            referencedRelation: "receitas_avulsas"
            referencedColumns: ["id"]
          },
        ]
      }
      ocorrencias: {
        Row: {
          aluno_id: string
          created_at: string
          data_ocorrencia: string
          descricao: string
          escola_id: string
          id: string
          professor_id: string | null
          registrado_por: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          created_at?: string
          data_ocorrencia?: string
          descricao: string
          escola_id: string
          id?: string
          professor_id?: string | null
          registrado_por?: string | null
          tipo?: string
        }
        Update: {
          aluno_id?: string
          created_at?: string
          data_ocorrencia?: string
          descricao?: string
          escola_id?: string
          id?: string
          professor_id?: string | null
          registrado_por?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "ocorrencias_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ocorrencias_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "ocorrencias_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "ocorrencias_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ocorrencias_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "ocorrencias_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "ocorrencias_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ocorrencias_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "v_pagamentos_professores_export"
            referencedColumns: ["professor_id"]
          },
          {
            foreignKeyName: "ocorrencias_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "v_professores_seguro"
            referencedColumns: ["id"]
          },
        ]
      }
      papeis: {
        Row: {
          criado_em: string
          descricao: string | null
          escola_id: string | null
          id: string
          nome: string
          papel_sistema: boolean
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          descricao?: string | null
          escola_id?: string | null
          id?: string
          nome: string
          papel_sistema?: boolean
        }
        Update: {
          criado_em?: string
          descricao?: string | null
          escola_id?: string | null
          id?: string
          nome?: string
          papel_sistema?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "papeis_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "papeis_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "papeis_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      papel_permissoes: {
        Row: {
          papel_id: string
          permissao_id: string
        }
        ComputedFields: never
        Insert: {
          papel_id: string
          permissao_id: string
        }
        Update: {
          papel_id?: string
          permissao_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "papel_permissoes_papel_id_fkey"
            columns: ["papel_id"]
            isOneToOne: false
            referencedRelation: "papeis"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "papel_permissoes_permissao_id_fkey"
            columns: ["permissao_id"]
            isOneToOne: false
            referencedRelation: "permissoes"
            referencedColumns: ["id"]
          },
        ]
      }
      parceiros: {
        Row: {
          ativo: boolean
          bairro: string | null
          categoria: string
          cep: string | null
          cidade: string
          cnpj_cpf: string | null
          created_at: string
          descricao: string | null
          email: string | null
          endereco: string | null
          escola_id: string
          estado: string
          id: string
          latitude: number | null
          longitude: number | null
          nome: string
          telefone: string | null
          tipo: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          bairro?: string | null
          categoria?: string
          cep?: string | null
          cidade: string
          cnpj_cpf?: string | null
          created_at?: string
          descricao?: string | null
          email?: string | null
          endereco?: string | null
          escola_id: string
          estado: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          nome: string
          telefone?: string | null
          tipo?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          ativo?: boolean
          bairro?: string | null
          categoria?: string
          cep?: string | null
          cidade?: string
          cnpj_cpf?: string | null
          created_at?: string
          descricao?: string | null
          email?: string | null
          endereco?: string | null
          escola_id?: string
          estado?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          nome?: string
          telefone?: string | null
          tipo?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "parceiros_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "parceiros_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "parceiros_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      pedagogico: {
        Row: {
          av1: number | null
          av2: number | null
          created_at: string
          disciplina: string
          disciplina_id: string | null
          escola_id: string
          frequencia_percentual: number | null
          id: string
          matricula_id: string
          recuperacao: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          av1?: number | null
          av2?: number | null
          created_at?: string
          disciplina: string
          disciplina_id?: string | null
          escola_id: string
          frequencia_percentual?: number | null
          id?: string
          matricula_id: string
          recuperacao?: number | null
          updated_at?: string
        }
        Update: {
          av1?: number | null
          av2?: number | null
          created_at?: string
          disciplina?: string
          disciplina_id?: string | null
          escola_id?: string
          frequencia_percentual?: number | null
          id?: string
          matricula_id?: string
          recuperacao?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pedagogico_disciplina_id_fkey"
            columns: ["disciplina_id"]
            isOneToOne: false
            referencedRelation: "disciplinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedagogico_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedagogico_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "pedagogico_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "pedagogico_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "matriculas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedagogico_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "pedagogico_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["matricula_id"]
          },
        ]
      }
      periodos_letivos: {
        Row: {
          ano_letivo: number
          bimestre: number
          created_at: string
          data_fim: string
          data_inicio: string
          escola_id: string
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ano_letivo: number
          bimestre: number
          created_at?: string
          data_fim: string
          data_inicio: string
          escola_id: string
          id?: string
          updated_at?: string
        }
        Update: {
          ano_letivo?: number
          bimestre?: number
          created_at?: string
          data_fim?: string
          data_inicio?: string
          escola_id?: string
          id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "periodos_letivos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "periodos_letivos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "periodos_letivos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      permissoes: {
        Row: {
          acao: string
          descricao: string | null
          id: string
          modulo_id: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          descricao?: string | null
          id?: string
          modulo_id: string
        }
        Update: {
          acao?: string
          descricao?: string | null
          id?: string
          modulo_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "permissoes_modulo_id_fkey"
            columns: ["modulo_id"]
            isOneToOne: false
            referencedRelation: "modulos_sistema"
            referencedColumns: ["id"]
          },
        ]
      }
      planos_financeiros_turma: {
        Row: {
          criado_em: string
          dia_vencimento: number
          escola_id: string
          id: string
          numero_parcelas: number
          taxa_matricula: number | null
          turma_id: string
          valor_mensalidade: number
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          dia_vencimento?: number
          escola_id: string
          id?: string
          numero_parcelas?: number
          taxa_matricula?: number | null
          turma_id: string
          valor_mensalidade: number
        }
        Update: {
          criado_em?: string
          dia_vencimento?: number
          escola_id?: string
          id?: string
          numero_parcelas?: number
          taxa_matricula?: number | null
          turma_id?: string
          valor_mensalidade?: number
        }
        Relationships: [
          {
            foreignKeyName: "planos_financeiros_turma_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "planos_financeiros_turma_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "planos_financeiros_turma_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "planos_financeiros_turma_turma_id_fkey"
            columns: ["turma_id"]
            isOneToOne: true
            referencedRelation: "turmas"
            referencedColumns: ["id"]
          },
        ]
      }
      planos_saas: {
        Row: {
          ativo: boolean
          criado_em: string
          descricao: string | null
          id: string
          limite_alunos: number | null
          limite_usuarios: number
          modulos_incluidos: NonNullable<Json>
          nome: string
          valor_mensal: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          criado_em?: string
          descricao?: string | null
          id?: string
          limite_alunos?: number | null
          limite_usuarios: number
          modulos_incluidos?: NonNullable<Json>
          nome: string
          valor_mensal: number
        }
        Update: {
          ativo?: boolean
          criado_em?: string
          descricao?: string | null
          id?: string
          limite_alunos?: number | null
          limite_usuarios?: number
          modulos_incluidos?: NonNullable<Json>
          nome?: string
          valor_mensal?: number
        }
        Relationships: []
      }
      plataforma_configuracoes: {
        Row: {
          atualizado_em: string
          cep: string | null
          cidade: string | null
          cnpj: string | null
          email: string | null
          endereco: string | null
          id: string
          nome_empresa: string
          razao_social: string | null
          telefone: string | null
          uf: string | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          cep?: string | null
          cidade?: string | null
          cnpj?: string | null
          email?: string | null
          endereco?: string | null
          id?: string
          nome_empresa?: string
          razao_social?: string | null
          telefone?: string | null
          uf?: string | null
        }
        Update: {
          atualizado_em?: string
          cep?: string | null
          cidade?: string | null
          cnpj?: string | null
          email?: string | null
          endereco?: string | null
          id?: string
          nome_empresa?: string
          razao_social?: string | null
          telefone?: string | null
          uf?: string | null
        }
        Relationships: []
      }
      professor_disciplinas: {
        Row: {
          disciplina_id: string
          escola_id: string
          professor_id: string
        }
        ComputedFields: never
        Insert: {
          disciplina_id: string
          escola_id: string
          professor_id: string
        }
        Update: {
          disciplina_id?: string
          escola_id?: string
          professor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "professor_disciplinas_disciplina_id_fkey"
            columns: ["disciplina_id"]
            isOneToOne: false
            referencedRelation: "disciplinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professor_disciplinas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professor_disciplinas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "professor_disciplinas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "professor_disciplinas_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "professores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professor_disciplinas_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "v_pagamentos_professores_export"
            referencedColumns: ["professor_id"]
          },
          {
            foreignKeyName: "professor_disciplinas_professor_id_fkey"
            columns: ["professor_id"]
            isOneToOne: false
            referencedRelation: "v_professores_seguro"
            referencedColumns: ["id"]
          },
        ]
      }
      professores: {
        Row: {
          agencia: string | null
          agencia_dv: string | null
          ativo: boolean
          bairro: string | null
          banco_codigo: string | null
          banco_nome: string | null
          cep: string | null
          chave_pix: string | null
          cidade: string | null
          cnpj: string | null
          conta: string | null
          conta_dv: string | null
          cpf: string | null
          created_at: string
          data_admissao: string | null
          data_nascimento: string | null
          dia_pagamento: number | null
          disciplinas: string[]
          email: string | null
          endereco: string | null
          escola_id: string
          formacao: string | null
          foto_url: string | null
          id: string
          nome: string
          observacoes: string | null
          razao_social: string | null
          rg: string | null
          telefone: string | null
          tipo_chave_pix: string | null
          tipo_conta: string | null
          tipo_contratacao: string
          uf: string | null
          updated_at: string
          user_id: string | null
          valor_mensal: number | null
        }
        ComputedFields: never
        Insert: {
          agencia?: string | null
          agencia_dv?: string | null
          ativo?: boolean
          bairro?: string | null
          banco_codigo?: string | null
          banco_nome?: string | null
          cep?: string | null
          chave_pix?: string | null
          cidade?: string | null
          cnpj?: string | null
          conta?: string | null
          conta_dv?: string | null
          cpf?: string | null
          created_at?: string
          data_admissao?: string | null
          data_nascimento?: string | null
          dia_pagamento?: number | null
          disciplinas?: string[]
          email?: string | null
          endereco?: string | null
          escola_id: string
          formacao?: string | null
          foto_url?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          razao_social?: string | null
          rg?: string | null
          telefone?: string | null
          tipo_chave_pix?: string | null
          tipo_conta?: string | null
          tipo_contratacao?: string
          uf?: string | null
          updated_at?: string
          user_id?: string | null
          valor_mensal?: number | null
        }
        Update: {
          agencia?: string | null
          agencia_dv?: string | null
          ativo?: boolean
          bairro?: string | null
          banco_codigo?: string | null
          banco_nome?: string | null
          cep?: string | null
          chave_pix?: string | null
          cidade?: string | null
          cnpj?: string | null
          conta?: string | null
          conta_dv?: string | null
          cpf?: string | null
          created_at?: string
          data_admissao?: string | null
          data_nascimento?: string | null
          dia_pagamento?: number | null
          disciplinas?: string[]
          email?: string | null
          endereco?: string | null
          escola_id?: string
          formacao?: string | null
          foto_url?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          razao_social?: string | null
          rg?: string | null
          telefone?: string | null
          tipo_chave_pix?: string | null
          tipo_conta?: string | null
          tipo_contratacao?: string
          uf?: string | null
          updated_at?: string
          user_id?: string | null
          valor_mensal?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "professores_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professores_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "professores_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          full_name: string | null
          id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          full_name?: string | null
          id?: string
          updated_at?: string
        }
        Relationships: []
      }
      receitas_avulsas: {
        Row: {
          categoria: string
          created_at: string
          data: string
          data_recebimento: string | null
          descricao: string
          escola_id: string
          id: string
          pagador: string | null
          status: string
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          categoria?: string
          created_at?: string
          data?: string
          data_recebimento?: string | null
          descricao: string
          escola_id: string
          id?: string
          pagador?: string | null
          status?: string
          updated_at?: string
          valor: number
        }
        Update: {
          categoria?: string
          created_at?: string
          data?: string
          data_recebimento?: string | null
          descricao?: string
          escola_id?: string
          id?: string
          pagador?: string | null
          status?: string
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "receitas_avulsas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "receitas_avulsas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "receitas_avulsas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      recuperacoes_semestrais: {
        Row: {
          created_at: string
          disciplina_id: string
          escola_id: string
          id: string
          matricula_id: string
          nota: number | null
          semestre: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          disciplina_id: string
          escola_id: string
          id?: string
          matricula_id: string
          nota?: number | null
          semestre: number
        }
        Update: {
          created_at?: string
          disciplina_id?: string
          escola_id?: string
          id?: string
          matricula_id?: string
          nota?: number | null
          semestre?: number
        }
        Relationships: [
          {
            foreignKeyName: "recuperacoes_semestrais_disciplina_id_fkey"
            columns: ["disciplina_id"]
            isOneToOne: false
            referencedRelation: "disciplinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recuperacoes_semestrais_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recuperacoes_semestrais_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "recuperacoes_semestrais_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "recuperacoes_semestrais_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "matriculas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recuperacoes_semestrais_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "recuperacoes_semestrais_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["matricula_id"]
          },
        ]
      }
      rematriculas: {
        Row: {
          aluno_id: string
          ano_letivo_destino: number
          bolsa_100: boolean
          created_at: string
          data_abertura: string
          data_conclusao: string | null
          escola_id: string
          id: string
          observacoes: string | null
          percentual_desconto: number | null
          status: string
          turma_destino_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aluno_id: string
          ano_letivo_destino: number
          bolsa_100?: boolean
          created_at?: string
          data_abertura?: string
          data_conclusao?: string | null
          escola_id: string
          id?: string
          observacoes?: string | null
          percentual_desconto?: number | null
          status?: string
          turma_destino_id?: string | null
          updated_at?: string
        }
        Update: {
          aluno_id?: string
          ano_letivo_destino?: number
          bolsa_100?: boolean
          created_at?: string
          data_abertura?: string
          data_conclusao?: string | null
          escola_id?: string
          id?: string
          observacoes?: string | null
          percentual_desconto?: number | null
          status?: string
          turma_destino_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rematriculas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rematriculas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "rematriculas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      remessas_pagamento: {
        Row: {
          cancelada_em: string | null
          concluida_em: string | null
          conta_bancaria_id: string | null
          created_at: string
          criado_por: string | null
          data_pagamento: string
          enviada_em: string | null
          escola_id: string
          id: string
          numero: number
          observacoes: string | null
          qtde: number
          status: string
          total: number
        }
        ComputedFields: never
        Insert: {
          cancelada_em?: string | null
          concluida_em?: string | null
          conta_bancaria_id?: string | null
          created_at?: string
          criado_por?: string | null
          data_pagamento: string
          enviada_em?: string | null
          escola_id: string
          id?: string
          numero: number
          observacoes?: string | null
          qtde?: number
          status?: string
          total?: number
        }
        Update: {
          cancelada_em?: string | null
          concluida_em?: string | null
          conta_bancaria_id?: string | null
          created_at?: string
          criado_por?: string | null
          data_pagamento?: string
          enviada_em?: string | null
          escola_id?: string
          id?: string
          numero?: number
          observacoes?: string | null
          qtde?: number
          status?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "remessas_pagamento_conta_bancaria_id_fkey"
            columns: ["conta_bancaria_id"]
            isOneToOne: false
            referencedRelation: "contas_bancarias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remessas_pagamento_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remessas_pagamento_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "remessas_pagamento_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      remessas_pagamento_itens: {
        Row: {
          agencia: string | null
          agencia_dv: string | null
          banco_codigo: string | null
          banco_nome: string | null
          chave_pix: string | null
          codigo_barras: string | null
          conta: string | null
          conta_a_pagar_id: string
          conta_dv: string | null
          created_at: string
          documento: string | null
          escola_id: string
          favorecido_id: string
          favorecido_nome: string
          forma_pagamento: string
          id: string
          motivo: string | null
          origem: string
          remessa_id: string
          status: string
          tipo_chave_pix: string | null
          tipo_conta: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          agencia?: string | null
          agencia_dv?: string | null
          banco_codigo?: string | null
          banco_nome?: string | null
          chave_pix?: string | null
          codigo_barras?: string | null
          conta?: string | null
          conta_a_pagar_id: string
          conta_dv?: string | null
          created_at?: string
          documento?: string | null
          escola_id: string
          favorecido_id: string
          favorecido_nome: string
          forma_pagamento: string
          id?: string
          motivo?: string | null
          origem: string
          remessa_id: string
          status?: string
          tipo_chave_pix?: string | null
          tipo_conta?: string | null
          valor: number
        }
        Update: {
          agencia?: string | null
          agencia_dv?: string | null
          banco_codigo?: string | null
          banco_nome?: string | null
          chave_pix?: string | null
          codigo_barras?: string | null
          conta?: string | null
          conta_a_pagar_id?: string
          conta_dv?: string | null
          created_at?: string
          documento?: string | null
          escola_id?: string
          favorecido_id?: string
          favorecido_nome?: string
          forma_pagamento?: string
          id?: string
          motivo?: string | null
          origem?: string
          remessa_id?: string
          status?: string
          tipo_chave_pix?: string | null
          tipo_conta?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "remessas_pagamento_itens_conta_a_pagar_id_fkey"
            columns: ["conta_a_pagar_id"]
            isOneToOne: false
            referencedRelation: "contas_a_pagar"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remessas_pagamento_itens_conta_a_pagar_id_fkey"
            columns: ["conta_a_pagar_id"]
            isOneToOne: false
            referencedRelation: "v_pagamentos_funcionarios_export"
            referencedColumns: ["conta_id"]
          },
          {
            foreignKeyName: "remessas_pagamento_itens_conta_a_pagar_id_fkey"
            columns: ["conta_a_pagar_id"]
            isOneToOne: false
            referencedRelation: "v_pagamentos_professores_export"
            referencedColumns: ["conta_id"]
          },
          {
            foreignKeyName: "remessas_pagamento_itens_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "remessas_pagamento_itens_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "remessas_pagamento_itens_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "remessas_pagamento_itens_remessa_id_fkey"
            columns: ["remessa_id"]
            isOneToOne: false
            referencedRelation: "remessas_pagamento"
            referencedColumns: ["id"]
          },
        ]
      }
      saas_contratos: {
        Row: {
          cidade_contratante: string | null
          cnpj_contratante: string | null
          criado_em: string
          criado_por: string | null
          data_inicio: string
          dia_vencimento: number
          endereco_contratante: string | null
          escola_id: string | null
          id: string
          meses_fidelidade: number
          numero_contrato: string | null
          orcamento_id: string | null
          parcelas_implantacao: number
          plano_id: string | null
          razao_social_contratante: string
          responsavel_cpf: string | null
          responsavel_nome: string | null
          status: string
          texto_contrato: string | null
          uf_contratante: string | null
          valor_implantacao: number
          valor_mensal: number
        }
        ComputedFields: never
        Insert: {
          cidade_contratante?: string | null
          cnpj_contratante?: string | null
          criado_em?: string
          criado_por?: string | null
          data_inicio?: string
          dia_vencimento?: number
          endereco_contratante?: string | null
          escola_id?: string | null
          id?: string
          meses_fidelidade?: number
          numero_contrato?: string | null
          orcamento_id?: string | null
          parcelas_implantacao?: number
          plano_id?: string | null
          razao_social_contratante: string
          responsavel_cpf?: string | null
          responsavel_nome?: string | null
          status?: string
          texto_contrato?: string | null
          uf_contratante?: string | null
          valor_implantacao?: number
          valor_mensal: number
        }
        Update: {
          cidade_contratante?: string | null
          cnpj_contratante?: string | null
          criado_em?: string
          criado_por?: string | null
          data_inicio?: string
          dia_vencimento?: number
          endereco_contratante?: string | null
          escola_id?: string | null
          id?: string
          meses_fidelidade?: number
          numero_contrato?: string | null
          orcamento_id?: string | null
          parcelas_implantacao?: number
          plano_id?: string | null
          razao_social_contratante?: string
          responsavel_cpf?: string | null
          responsavel_nome?: string | null
          status?: string
          texto_contrato?: string | null
          uf_contratante?: string | null
          valor_implantacao?: number
          valor_mensal?: number
        }
        Relationships: [
          {
            foreignKeyName: "saas_contratos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saas_contratos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "saas_contratos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "saas_contratos_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "saas_orcamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "saas_contratos_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "planos_saas"
            referencedColumns: ["id"]
          },
        ]
      }
      saas_orcamentos: {
        Row: {
          contato_email: string | null
          contato_nome: string | null
          contato_telefone: string | null
          criado_em: string
          criado_por: string | null
          id: string
          nome_prospect: string
          observacoes: string | null
          parcelas_implantacao: number
          plano_id: string | null
          status: string
          validade_ate: string | null
          valor_implantacao: number
          valor_mensal_negociado: number | null
        }
        ComputedFields: never
        Insert: {
          contato_email?: string | null
          contato_nome?: string | null
          contato_telefone?: string | null
          criado_em?: string
          criado_por?: string | null
          id?: string
          nome_prospect: string
          observacoes?: string | null
          parcelas_implantacao?: number
          plano_id?: string | null
          status?: string
          validade_ate?: string | null
          valor_implantacao?: number
          valor_mensal_negociado?: number | null
        }
        Update: {
          contato_email?: string | null
          contato_nome?: string | null
          contato_telefone?: string | null
          criado_em?: string
          criado_por?: string | null
          id?: string
          nome_prospect?: string
          observacoes?: string | null
          parcelas_implantacao?: number
          plano_id?: string | null
          status?: string
          validade_ate?: string | null
          valor_implantacao?: number
          valor_mensal_negociado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "saas_orcamentos_plano_id_fkey"
            columns: ["plano_id"]
            isOneToOne: false
            referencedRelation: "planos_saas"
            referencedColumns: ["id"]
          },
        ]
      }
      sicredi_tokens: {
        Row: {
          access_expires_at: string
          access_token: string
          atualizado_em: string
          escola_id: string
          refresh_expires_at: string | null
          refresh_token: string | null
        }
        ComputedFields: never
        Insert: {
          access_expires_at: string
          access_token: string
          atualizado_em?: string
          escola_id: string
          refresh_expires_at?: string | null
          refresh_token?: string | null
        }
        Update: {
          access_expires_at?: string
          access_token?: string
          atualizado_em?: string
          escola_id?: string
          refresh_expires_at?: string | null
          refresh_token?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sicredi_tokens_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: true
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sicredi_tokens_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: true
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "sicredi_tokens_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: true
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      solicitacoes_compra: {
        Row: {
          aprovador_id: string | null
          created_at: string
          data_aprovacao: string | null
          data_necessidade: string | null
          departamento: string
          descricao: string
          escola_id: string
          fornecedor_id: string | null
          id: string
          justificativa: string | null
          motivo_rejeicao: string | null
          numero_solicitacao: number
          observacoes: string | null
          solicitante: string
          status: string
          updated_at: string
          urgencia: string
          valor_estimado: number
        }
        ComputedFields: never
        Insert: {
          aprovador_id?: string | null
          created_at?: string
          data_aprovacao?: string | null
          data_necessidade?: string | null
          departamento?: string
          descricao: string
          escola_id: string
          fornecedor_id?: string | null
          id?: string
          justificativa?: string | null
          motivo_rejeicao?: string | null
          numero_solicitacao?: number
          observacoes?: string | null
          solicitante: string
          status?: string
          updated_at?: string
          urgencia?: string
          valor_estimado?: number
        }
        Update: {
          aprovador_id?: string | null
          created_at?: string
          data_aprovacao?: string | null
          data_necessidade?: string | null
          departamento?: string
          descricao?: string
          escola_id?: string
          fornecedor_id?: string | null
          id?: string
          justificativa?: string | null
          motivo_rejeicao?: string | null
          numero_solicitacao?: number
          observacoes?: string | null
          solicitante?: string
          status?: string
          updated_at?: string
          urgencia?: string
          valor_estimado?: number
        }
        Relationships: [
          {
            foreignKeyName: "solicitacoes_compra_aprovador_id_fkey"
            columns: ["aprovador_id"]
            isOneToOne: false
            referencedRelation: "aprovadores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitacoes_compra_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "solicitacoes_compra_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "solicitacoes_compra_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "solicitacoes_compra_fornecedor_id_fkey"
            columns: ["fornecedor_id"]
            isOneToOne: false
            referencedRelation: "fornecedores"
            referencedColumns: ["id"]
          },
        ]
      }
      superadmins_erp: {
        Row: {
          criado_em: string
          nome: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          nome?: string | null
          user_id: string
        }
        Update: {
          criado_em?: string
          nome?: string | null
          user_id?: string
        }
        Relationships: []
      }
      suporte_chamados: {
        Row: {
          anexos: string[]
          created_at: string
          descricao: string
          escola_id: string | null
          id: string
          pergunta_origem: string | null
          resposta_admin: string | null
          status: string
          tipo: string
          updated_at: string
          usuario_email: string | null
          usuario_id: string | null
          usuario_nome: string | null
        }
        ComputedFields: never
        Insert: {
          anexos?: string[]
          created_at?: string
          descricao: string
          escola_id?: string | null
          id?: string
          pergunta_origem?: string | null
          resposta_admin?: string | null
          status?: string
          tipo: string
          updated_at?: string
          usuario_email?: string | null
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Update: {
          anexos?: string[]
          created_at?: string
          descricao?: string
          escola_id?: string | null
          id?: string
          pergunta_origem?: string | null
          resposta_admin?: string | null
          status?: string
          tipo?: string
          updated_at?: string
          usuario_email?: string | null
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suporte_chamados_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suporte_chamados_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "suporte_chamados_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      suporte_perguntas: {
        Row: {
          created_at: string
          erro: string | null
          escola_id: string | null
          id: string
          pergunta: string
          resposta: string | null
          usuario_id: string | null
          usuario_nome: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          erro?: string | null
          escola_id?: string | null
          id?: string
          pergunta: string
          resposta?: string | null
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Update: {
          created_at?: string
          erro?: string | null
          escola_id?: string | null
          id?: string
          pergunta?: string
          resposta?: string | null
          usuario_id?: string | null
          usuario_nome?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suporte_perguntas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "suporte_perguntas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "suporte_perguntas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      suporte_unificado_usuarios: {
        Row: {
          ativo: boolean
          created_at: string
          email: string
          id: string
          nome: string
          pode_gerenciar: boolean
          ve_educacional: boolean
          ve_tenis: boolean
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          email: string
          id: string
          nome: string
          pode_gerenciar?: boolean
          ve_educacional?: boolean
          ve_tenis?: boolean
        }
        Update: {
          ativo?: boolean
          created_at?: string
          email?: string
          id?: string
          nome?: string
          pode_gerenciar?: boolean
          ve_educacional?: boolean
          ve_tenis?: boolean
        }
        Relationships: []
      }
      turmas: {
        Row: {
          ano_letivo: number
          categoria_id: string | null
          created_at: string
          escola_id: string
          id: string
          matriz_curricular_id: string | null
          nome: string
          professor_regente_id: string | null
          sala: string | null
          turno: string
          updated_at: string
          vagas_totais: number
        }
        ComputedFields: never
        Insert: {
          ano_letivo: number
          categoria_id?: string | null
          created_at?: string
          escola_id: string
          id?: string
          matriz_curricular_id?: string | null
          nome: string
          professor_regente_id?: string | null
          sala?: string | null
          turno: string
          updated_at?: string
          vagas_totais?: number
        }
        Update: {
          ano_letivo?: number
          categoria_id?: string | null
          created_at?: string
          escola_id?: string
          id?: string
          matriz_curricular_id?: string | null
          nome?: string
          professor_regente_id?: string | null
          sala?: string | null
          turno?: string
          updated_at?: string
          vagas_totais?: number
        }
        Relationships: [
          {
            foreignKeyName: "turmas_categoria_id_fkey"
            columns: ["categoria_id"]
            isOneToOne: false
            referencedRelation: "categorias"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turmas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turmas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "turmas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "turmas_matriz_curricular_id_fkey"
            columns: ["matriz_curricular_id"]
            isOneToOne: false
            referencedRelation: "matrizes_curriculares"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turmas_professor_regente_id_fkey"
            columns: ["professor_regente_id"]
            isOneToOne: false
            referencedRelation: "professores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "turmas_professor_regente_id_fkey"
            columns: ["professor_regente_id"]
            isOneToOne: false
            referencedRelation: "v_pagamentos_professores_export"
            referencedColumns: ["professor_id"]
          },
          {
            foreignKeyName: "turmas_professor_regente_id_fkey"
            columns: ["professor_regente_id"]
            isOneToOne: false
            referencedRelation: "v_professores_seguro"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      usuario_permissoes_extra: {
        Row: {
          created_at: string
          id: string
          permissao_id: string
          usuario_escola_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          permissao_id: string
          usuario_escola_id: string
        }
        Update: {
          created_at?: string
          id?: string
          permissao_id?: string
          usuario_escola_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "usuario_permissoes_extra_permissao_id_fkey"
            columns: ["permissao_id"]
            isOneToOne: false
            referencedRelation: "permissoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usuario_permissoes_extra_usuario_escola_id_fkey"
            columns: ["usuario_escola_id"]
            isOneToOne: false
            referencedRelation: "usuarios_escolas"
            referencedColumns: ["id"]
          },
        ]
      }
      usuarios_escolas: {
        Row: {
          atendente_atendimento: boolean
          ativo: boolean
          criado_em: string
          escola_id: string
          id: string
          papel_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          atendente_atendimento?: boolean
          ativo?: boolean
          criado_em?: string
          escola_id: string
          id?: string
          papel_id: string
          user_id: string
        }
        Update: {
          atendente_atendimento?: boolean
          ativo?: boolean
          criado_em?: string
          escola_id?: string
          id?: string
          papel_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_usuarios_escolas_profile"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usuarios_escolas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "usuarios_escolas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "usuarios_escolas_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "usuarios_escolas_papel_id_fkey"
            columns: ["papel_id"]
            isOneToOne: false
            referencedRelation: "papeis"
            referencedColumns: ["id"]
          },
        ]
      }
      valores_opcionais_matricula: {
        Row: {
          ativo: boolean
          created_at: string
          escola_id: string
          id: string
          nome: string
          ordem: number
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          escola_id: string
          id?: string
          nome: string
          ordem?: number
          updated_at?: string
          valor: number
        }
        Update: {
          ativo?: boolean
          created_at?: string
          escola_id?: string
          id?: string
          nome?: string
          ordem?: number
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "valores_opcionais_matricula_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "valores_opcionais_matricula_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "valores_opcionais_matricula_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
    }
    Views: {
      v_boletim_bimestral: {
        Row: {
          aluno_id: string | null
          aulas: number | null
          conceito_b1: string | null
          conceito_b2: string | null
          conceito_b3: string | null
          conceito_b4: string | null
          disciplina: string | null
          disciplina_id: string | null
          escola_id: string | null
          faltas_b1: number | null
          faltas_b2: number | null
          faltas_b3: number | null
          faltas_b4: number | null
          frequencia_percentual: number | null
          matricula_id: string | null
          nota_b1: number | null
          nota_b2: number | null
          nota_b3: number | null
          nota_b4: number | null
          presencas: number | null
          recuperacao_1sem: number | null
          recuperacao_2sem: number | null
          tipo_avaliacao: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "avaliacoes_bimestrais_disciplina_id_fkey"
            columns: ["disciplina_id"]
            isOneToOne: false
            referencedRelation: "disciplinas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avaliacoes_bimestrais_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avaliacoes_bimestrais_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "avaliacoes_bimestrais_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "avaliacoes_bimestrais_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "matriculas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "avaliacoes_bimestrais_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "avaliacoes_bimestrais_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "matriculas_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "alunos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "matriculas_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["aluno_id"]
          },
          {
            foreignKeyName: "matriculas_aluno_id_fkey"
            columns: ["aluno_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["aluno_id"]
          },
        ]
      }
      v_clientes_resumo: {
        Row: {
          alunos_ativos: number | null
          cidade: string | null
          data_fim_trial: string | null
          data_inicio: string | null
          dia_vencimento: number | null
          eh_matriz: boolean | null
          escola_ativa: boolean | null
          escola_codigo: string | null
          escola_id: string | null
          escola_nome: string | null
          grupo_codigo: string | null
          grupo_economico_id: string | null
          grupo_nome: string | null
          limite_alunos: number | null
          limite_usuarios: number | null
          plano_atual: string | null
          status_assinatura: string | null
          uf: string | null
          usuarios_ativos: number | null
          valor_mensal: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "escolas_grupo_economico_id_fkey"
            columns: ["grupo_economico_id"]
            isOneToOne: false
            referencedRelation: "grupos_economicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escolas_grupo_economico_id_fkey"
            columns: ["grupo_economico_id"]
            isOneToOne: false
            referencedRelation: "v_consolidado_grupo"
            referencedColumns: ["grupo_id"]
          },
        ]
      }
      v_consolidado_grupo: {
        Row: {
          grupo_id: string | null
          grupo_nome: string | null
          inadimplencia_consolidada: number | null
          qtd_escolas: number | null
          receita_consolidada_mes: number | null
          total_alunos_ativos: number | null
          total_matriculas: number | null
          total_usuarios: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_distribuicao_por_plano: {
        Row: {
          plano: string | null
          qtd_clientes: number | null
          receita_do_plano: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_documento_dados: {
        Row: {
          aluno_cpf: string | null
          aluno_id: string | null
          ano: number | null
          bolsa_100: boolean | null
          contratante_bairro: string | null
          contratante_cep: string | null
          contratante_cidade: string | null
          contratante_conjuge: string | null
          contratante_cpf: string | null
          contratante_data_nascimento: string | null
          contratante_email: string | null
          contratante_endereco: string | null
          contratante_estado_civil: string | null
          contratante_id: string | null
          contratante_nacionalidade: string | null
          contratante_naturalidade_cidade: string | null
          contratante_naturalidade_uf: string | null
          contratante_nome: string | null
          contratante_nome_mae: string | null
          contratante_nome_pai: string | null
          contratante_rg: string | null
          contratante_rg_data_emissao: string | null
          contratante_rg_orgao: string | null
          contratante_telefone: string | null
          contratante_uf: string | null
          data_nascimento: string | null
          dia_vencimento: number | null
          diretor_cargo: string | null
          diretor_nome: string | null
          dividir_taxa_matricula: boolean | null
          ensino_padrao: string | null
          escola_cep: string | null
          escola_cidade: string | null
          escola_cnpj: string | null
          escola_endereco: string | null
          escola_id: string | null
          escola_logo_url: string | null
          escola_nome: string | null
          escola_telefone: string | null
          escola_uf: string | null
          matricula_id: string | null
          mensalidade_dividida: boolean | null
          naturalidade_cidade: string | null
          naturalidade_frase: string | null
          naturalidade_uf: string | null
          nome: string | null
          nome_mae: string | null
          nome_pai: string | null
          numero_parcelas: number | null
          opcionais_nomes: string | null
          percentual_desconto: number | null
          ra_censo: string | null
          responsavel2_cpf: string | null
          responsavel2_email: string | null
          responsavel2_nome: string | null
          responsavel2_percentual: number | null
          responsavel2_telefone: string | null
          serie: string | null
          serie_ensino: string | null
          taxa_matricula: number | null
          telefone_mae: string | null
          telefone_pai: string | null
          turno: string | null
          valor_anual_sem_desconto: number | null
          valor_anual_sem_desconto_extenso: string | null
          valor_mensalidade: number | null
          valor_mensalidade_com_desconto: number | null
          valor_mensalidade_com_desconto_extenso: string | null
          valor_mensalidade_com_desconto_sem_opcionais: number | null
          valor_mensalidade_com_desconto_sem_opcionais_extenso: string | null
          valor_mensalidade_extenso: string | null
          valor_opcionais: number | null
          valor_opcionais_extenso: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "alunos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alunos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "alunos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      v_documento_dados_aquarela: {
        Row: {
          aluno_cpf: string | null
          aluno_id: string | null
          ano: number | null
          bolsa_100: boolean | null
          contratante_bairro: string | null
          contratante_cep: string | null
          contratante_cidade: string | null
          contratante_conjuge: string | null
          contratante_cpf: string | null
          contratante_data_nascimento: string | null
          contratante_email: string | null
          contratante_endereco: string | null
          contratante_estado_civil: string | null
          contratante_id: string | null
          contratante_nacionalidade: string | null
          contratante_naturalidade_cidade: string | null
          contratante_naturalidade_uf: string | null
          contratante_nome: string | null
          contratante_nome_mae: string | null
          contratante_nome_pai: string | null
          contratante_rg: string | null
          contratante_rg_data_emissao: string | null
          contratante_rg_orgao: string | null
          contratante_telefone: string | null
          contratante_uf: string | null
          data_nascimento: string | null
          dia_vencimento: number | null
          diretor_cargo: string | null
          diretor_nome: string | null
          dividir_taxa_matricula: boolean | null
          ensino_padrao: string | null
          escola_cep: string | null
          escola_cidade: string | null
          escola_cnpj: string | null
          escola_endereco: string | null
          escola_id: string | null
          escola_logo_url: string | null
          escola_nome: string | null
          escola_telefone: string | null
          escola_uf: string | null
          matricula_id: string | null
          mensalidade_dividida: boolean | null
          naturalidade_cidade: string | null
          naturalidade_frase: string | null
          naturalidade_uf: string | null
          nome: string | null
          nome_mae: string | null
          nome_pai: string | null
          numero_parcelas: number | null
          opcionais_nomes: string | null
          percentual_desconto: number | null
          ra_censo: string | null
          responsavel2_cpf: string | null
          responsavel2_email: string | null
          responsavel2_nome: string | null
          responsavel2_percentual: number | null
          responsavel2_telefone: string | null
          serie: string | null
          serie_ensino: string | null
          taxa_matricula: number | null
          taxa_matricula_br: string | null
          taxa_matricula_condicao: string | null
          taxa_matricula_extenso: string | null
          telefone_mae: string | null
          telefone_pai: string | null
          turno: string | null
          valor_anual_sem_desconto: number | null
          valor_anual_sem_desconto_extenso: string | null
          valor_mensalidade: number | null
          valor_mensalidade_com_desconto: number | null
          valor_mensalidade_com_desconto_extenso: string | null
          valor_mensalidade_com_desconto_sem_opcionais: number | null
          valor_mensalidade_com_desconto_sem_opcionais_extenso: string | null
          valor_mensalidade_extenso: string | null
          valor_opcionais: number | null
          valor_opcionais_extenso: string | null
          valor_parcela_br: string | null
          valor_total_contrato: number | null
          valor_total_contrato_br: string | null
          valor_total_contrato_extenso: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "alunos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "alunos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "alunos_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      v_faturamento_saas_mensal: {
        Row: {
          competencia_ano: number | null
          competencia_mes: number | null
          qtd_faturas: number | null
          qtd_inadimplentes: number | null
          valor_em_aberto: number | null
          valor_inadimplente: number | null
          valor_recebido: number | null
          valor_total: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_favorecidos_pagamento: {
        Row: {
          agencia: string | null
          agencia_dv: string | null
          ativo: boolean | null
          banco_codigo: string | null
          banco_nome: string | null
          chave_pix: string | null
          conta: string | null
          conta_dv: string | null
          documento: string | null
          escola_id: string | null
          id: string | null
          nome: string | null
          origem: string | null
          pendencias: string | null
          pronto_para_pagar: boolean | null
          tipo_chave_pix: string | null
          tipo_conta: string | null
          vinculo: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_frequencia_chamada: {
        Row: {
          aulas: number | null
          bimestre: number | null
          disciplina_id: string | null
          faltas: number | null
          faltas_justificadas: number | null
          matricula_id: string | null
          presencas: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "chamada_presencas_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "matriculas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chamada_presencas_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "chamada_presencas_matricula_id_fkey"
            columns: ["matricula_id"]
            isOneToOne: false
            referencedRelation: "v_documento_dados_aquarela"
            referencedColumns: ["matricula_id"]
          },
          {
            foreignKeyName: "chamadas_disciplina_id_fkey"
            columns: ["disciplina_id"]
            isOneToOne: false
            referencedRelation: "disciplinas"
            referencedColumns: ["id"]
          },
        ]
      }
      v_funcionarios_seguro: {
        Row: {
          agencia: string | null
          agencia_dv: string | null
          ativo: boolean | null
          bairro: string | null
          banco_codigo: string | null
          banco_nome: string | null
          cargo: string | null
          categoria_esocial: string | null
          cep: string | null
          chave_pix: string | null
          cidade: string | null
          codigo_cbo: string | null
          conta: string | null
          conta_dv: string | null
          cor_raca: string | null
          cpf: string | null
          created_at: string | null
          ctps_numero: string | null
          ctps_serie: string | null
          data_admissao: string | null
          data_demissao: string | null
          data_inicio_funcao: string | null
          data_nascimento: string | null
          data_vigencia_salario: string | null
          departamento: string | null
          dia_pagamento: number | null
          email: string | null
          endereco: string | null
          escola_id: string | null
          estado_civil: string | null
          foto_url: string | null
          funcao: string | null
          grau_instrucao: string | null
          horario_trabalho: string | null
          id: string | null
          jornada_semanal_horas: number | null
          nacionalidade: string | null
          naturalidade_cidade: string | null
          naturalidade_uf: string | null
          nome: string | null
          nome_mae: string | null
          nome_pai: string | null
          observacoes: string | null
          pis_pasep: string | null
          plano_saude: number | null
          rg: string | null
          rg_orgao_emissor: string | null
          salario_base: number | null
          sexo: string | null
          telefone: string | null
          tipo_chave_pix: string | null
          tipo_conta: string | null
          tipo_contrato: string | null
          uf: string | null
          updated_at: string | null
          vale_refeicao: number | null
          vale_transporte: number | null
        }
        ComputedFields: never
        Insert: {
          agencia?: never
          agencia_dv?: never
          ativo?: boolean | null
          bairro?: string | null
          banco_codigo?: never
          banco_nome?: never
          cargo?: string | null
          categoria_esocial?: string | null
          cep?: string | null
          chave_pix?: never
          cidade?: string | null
          codigo_cbo?: string | null
          conta?: never
          conta_dv?: never
          cor_raca?: string | null
          cpf?: never
          created_at?: string | null
          ctps_numero?: never
          ctps_serie?: never
          data_admissao?: string | null
          data_demissao?: string | null
          data_inicio_funcao?: string | null
          data_nascimento?: never
          data_vigencia_salario?: never
          departamento?: string | null
          dia_pagamento?: never
          email?: string | null
          endereco?: string | null
          escola_id?: string | null
          estado_civil?: string | null
          foto_url?: string | null
          funcao?: string | null
          grau_instrucao?: string | null
          horario_trabalho?: string | null
          id?: string | null
          jornada_semanal_horas?: number | null
          nacionalidade?: string | null
          naturalidade_cidade?: string | null
          naturalidade_uf?: string | null
          nome?: string | null
          nome_mae?: string | null
          nome_pai?: string | null
          observacoes?: string | null
          pis_pasep?: never
          plano_saude?: never
          rg?: never
          rg_orgao_emissor?: never
          salario_base?: never
          sexo?: string | null
          telefone?: string | null
          tipo_chave_pix?: never
          tipo_conta?: never
          tipo_contrato?: string | null
          uf?: string | null
          updated_at?: string | null
          vale_refeicao?: never
          vale_transporte?: never
        }
        Update: {
          agencia?: never
          agencia_dv?: never
          ativo?: boolean | null
          bairro?: string | null
          banco_codigo?: never
          banco_nome?: never
          cargo?: string | null
          categoria_esocial?: string | null
          cep?: string | null
          chave_pix?: never
          cidade?: string | null
          codigo_cbo?: string | null
          conta?: never
          conta_dv?: never
          cor_raca?: string | null
          cpf?: never
          created_at?: string | null
          ctps_numero?: never
          ctps_serie?: never
          data_admissao?: string | null
          data_demissao?: string | null
          data_inicio_funcao?: string | null
          data_nascimento?: never
          data_vigencia_salario?: never
          departamento?: string | null
          dia_pagamento?: never
          email?: string | null
          endereco?: string | null
          escola_id?: string | null
          estado_civil?: string | null
          foto_url?: string | null
          funcao?: string | null
          grau_instrucao?: string | null
          horario_trabalho?: string | null
          id?: string | null
          jornada_semanal_horas?: number | null
          nacionalidade?: string | null
          naturalidade_cidade?: string | null
          naturalidade_uf?: string | null
          nome?: string | null
          nome_mae?: string | null
          nome_pai?: string | null
          observacoes?: string | null
          pis_pasep?: never
          plano_saude?: never
          rg?: never
          rg_orgao_emissor?: never
          salario_base?: never
          sexo?: string | null
          telefone?: string | null
          tipo_chave_pix?: never
          tipo_conta?: never
          tipo_contrato?: string | null
          uf?: string | null
          updated_at?: string | null
          vale_refeicao?: never
          vale_transporte?: never
        }
        Relationships: [
          {
            foreignKeyName: "funcionarios_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "funcionarios_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "funcionarios_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      v_kpis_por_escola: {
        Row: {
          alunos_ativos: number | null
          escola_id: string | null
          escola_nome: string | null
          grupo_economico_id: string | null
          inadimplencia_atual: number | null
          receita_mes_atual: number | null
          total_matriculas: number | null
          usuarios_ativos: number | null
        }
        ComputedFields: never
        Insert: {
          alunos_ativos?: never
          escola_id?: string | null
          escola_nome?: string | null
          grupo_economico_id?: string | null
          inadimplencia_atual?: never
          receita_mes_atual?: never
          total_matriculas?: never
          usuarios_ativos?: never
        }
        Update: {
          alunos_ativos?: never
          escola_id?: string | null
          escola_nome?: string | null
          grupo_economico_id?: string | null
          inadimplencia_atual?: never
          receita_mes_atual?: never
          total_matriculas?: never
          usuarios_ativos?: never
        }
        Relationships: [
          {
            foreignKeyName: "escolas_grupo_economico_id_fkey"
            columns: ["grupo_economico_id"]
            isOneToOne: false
            referencedRelation: "grupos_economicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "escolas_grupo_economico_id_fkey"
            columns: ["grupo_economico_id"]
            isOneToOne: false
            referencedRelation: "v_consolidado_grupo"
            referencedColumns: ["grupo_id"]
          },
        ]
      }
      v_pagamentos_funcionarios_export: {
        Row: {
          agencia: string | null
          agencia_dv: string | null
          banco_codigo: string | null
          banco_nome: string | null
          cargo: string | null
          chave_pix: string | null
          competencia_ano: number | null
          competencia_mes: number | null
          conta: string | null
          conta_dv: string | null
          conta_id: string | null
          cpf: string | null
          data_vencimento: string | null
          escola_id: string | null
          funcionario_id: string | null
          funcionario_nome: string | null
          status: string | null
          tipo_chave_pix: string | null
          tipo_conta: string | null
          valor: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "contas_a_pagar_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contas_a_pagar_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "contas_a_pagar_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      v_pagamentos_professores_export: {
        Row: {
          agencia: string | null
          agencia_dv: string | null
          banco_codigo: string | null
          banco_nome: string | null
          chave_pix: string | null
          cnpj: string | null
          competencia_ano: number | null
          competencia_mes: number | null
          conta: string | null
          conta_dv: string | null
          conta_id: string | null
          data_vencimento: string | null
          escola_id: string | null
          professor_id: string | null
          professor_nome: string | null
          razao_social: string | null
          status: string | null
          tipo_chave_pix: string | null
          tipo_conta: string | null
          valor: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "contas_a_pagar_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "contas_a_pagar_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "contas_a_pagar_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
      v_plataforma_overview: {
        Row: {
          em_trial: number | null
          escolas_ativas: number | null
          escolas_suspensas: number | null
          inadimplentes: number | null
          mrr_atual: number | null
          total_alunos_plataforma: number | null
          total_usuarios_plataforma: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_professores_seguro: {
        Row: {
          agencia: string | null
          agencia_dv: string | null
          ativo: boolean | null
          bairro: string | null
          banco_codigo: string | null
          banco_nome: string | null
          cep: string | null
          chave_pix: string | null
          cidade: string | null
          cnpj: string | null
          conta: string | null
          conta_dv: string | null
          cpf: string | null
          created_at: string | null
          data_admissao: string | null
          data_nascimento: string | null
          dia_pagamento: number | null
          disciplinas: string[] | null
          email: string | null
          endereco: string | null
          escola_id: string | null
          formacao: string | null
          foto_url: string | null
          id: string | null
          nome: string | null
          observacoes: string | null
          razao_social: string | null
          rg: string | null
          telefone: string | null
          tipo_chave_pix: string | null
          tipo_conta: string | null
          tipo_contratacao: string | null
          uf: string | null
          updated_at: string | null
          user_id: string | null
          valor_mensal: number | null
        }
        ComputedFields: never
        Insert: {
          agencia?: never
          agencia_dv?: never
          ativo?: boolean | null
          bairro?: string | null
          banco_codigo?: never
          banco_nome?: never
          cep?: string | null
          chave_pix?: never
          cidade?: string | null
          cnpj?: never
          conta?: never
          conta_dv?: never
          cpf?: never
          created_at?: string | null
          data_admissao?: string | null
          data_nascimento?: never
          dia_pagamento?: never
          disciplinas?: string[] | null
          email?: string | null
          endereco?: string | null
          escola_id?: string | null
          formacao?: string | null
          foto_url?: string | null
          id?: string | null
          nome?: string | null
          observacoes?: string | null
          razao_social?: never
          rg?: never
          telefone?: string | null
          tipo_chave_pix?: never
          tipo_conta?: never
          tipo_contratacao?: string | null
          uf?: string | null
          updated_at?: string | null
          user_id?: string | null
          valor_mensal?: never
        }
        Update: {
          agencia?: never
          agencia_dv?: never
          ativo?: boolean | null
          bairro?: string | null
          banco_codigo?: never
          banco_nome?: never
          cep?: string | null
          chave_pix?: never
          cidade?: string | null
          cnpj?: never
          conta?: never
          conta_dv?: never
          cpf?: never
          created_at?: string | null
          data_admissao?: string | null
          data_nascimento?: never
          dia_pagamento?: never
          disciplinas?: string[] | null
          email?: string | null
          endereco?: string | null
          escola_id?: string | null
          formacao?: string | null
          foto_url?: string | null
          id?: string | null
          nome?: string | null
          observacoes?: string | null
          razao_social?: never
          rg?: never
          telefone?: string | null
          tipo_chave_pix?: never
          tipo_conta?: never
          tipo_contratacao?: string | null
          uf?: string | null
          updated_at?: string | null
          user_id?: string | null
          valor_mensal?: never
        }
        Relationships: [
          {
            foreignKeyName: "professores_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "escolas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "professores_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_clientes_resumo"
            referencedColumns: ["escola_id"]
          },
          {
            foreignKeyName: "professores_escola_id_fkey"
            columns: ["escola_id"]
            isOneToOne: false
            referencedRelation: "v_kpis_por_escola"
            referencedColumns: ["escola_id"]
          },
        ]
      }
    }
    Functions: {
      _coletar_chunk_dm: { Args: { p_req_id: number }; Returns: undefined }
      app_sessao_staff: {
        Args: Record<PropertyKey, never>
        Returns: {
          escola_id: string
          escola_nome: string
          papel_nome: string
          professor_id: string
          professor_nome: string
        }[]
      }
      assinar_documento_pela_escola: {
        Args: {
          p_cargo: string
          p_estilo?: string
          p_forma?: string
          p_id: string
          p_imagem: string
        }
        Returns: undefined
      }
      atendimento_alternar_bloqueio: {
        Args: { p_bloquear: boolean; p_conversa_id: string }
        Returns: undefined
      }
      atendimento_listar_equipe: {
        Args: { p_escola_id: string }
        Returns: {
          nome: string
          user_id: string
        }[]
      }
      atendimento_resolver_unidade_por_telefone: {
        Args: { p_escola_ids: string[]; p_telefone: string }
        Returns: {
          escola_id: string
        }[]
      }
      atendimento_transferir_responsavel: {
        Args: { p_conversa_id: string; p_novo_id: string }
        Returns: undefined
      }
      atualizar_filial:
        | {
            Args: {
              p_ativo: boolean
              p_cep: string
              p_cidade: string
              p_cnpj: string
              p_email: string
              p_endereco: string
              p_filial_id: string
              p_nome: string
              p_telefone: string
              p_uf: string
            }
            Returns: undefined
          }
        | {
            Args: {
              p_ativo: boolean
              p_cep: string
              p_cidade: string
              p_cnpj: string
              p_email: string
              p_endereco: string
              p_filial_id: string
              p_nome: string
              p_razao_social?: string
              p_telefone: string
              p_uf: string
            }
            Returns: undefined
          }
      atualizar_status_assinaturas: {
        Args: Record<PropertyKey, never>
        Returns: {
          escola_nome: string
          motivo: string
          status_anterior: string
          status_novo: string
        }[]
      }
      atualizar_status_financeiro_vencido: {
        Args: Record<PropertyKey, never>
        Returns: {
          marcados_atrasado: number
          revertidos_pendente: number
        }[]
      }
      atualizar_status_remessa: {
        Args: { p_acao: string; p_remessa_id: string }
        Returns: undefined
      }
      baixar_parcela_por_boleto_externo: {
        Args: {
          p_conta_bancaria_id?: string
          p_data_pagamento: string
          p_escola_id: string
          p_financeiro_id: string
          p_forma_pagamento?: string
          p_nosso_numero: string
          p_ref_evento?: string
          p_valor_pago: number
        }
        Returns: string
      }
      baixar_titulo_por_cobranca_bancaria: {
        Args: {
          p_conta_bancaria_id?: string
          p_data_pagamento: string
          p_escola_id: string
          p_forma_pagamento?: string
          p_gateway_cobranca_id: string
          p_ref_evento?: string
          p_valor_pago: number
        }
        Returns: string
      }
      boleto_email_situacao: {
        Args: { p_escola_id: string }
        Returns: {
          acessos: number
          email_destino: string
          email_enviado_em: string
          email_erro: string
          financeiro_id: string
        }[]
      }
      boleto_link_garantir: {
        Args: { p_financeiro_id: string }
        Returns: string
      }
      cancelar_assinatura_documento: {
        Args: { p_id: string }
        Returns: undefined
      }
      cancelar_inscricao_curso_extra: {
        Args: { p_data?: string; p_inscricao_id: string }
        Returns: number
      }
      clonar_papeis_modelo_para_escola: {
        Args: { p_escola_id: string }
        Returns: undefined
      }
      cobranca_contar_pendentes: {
        Args: { p_escola_id: string }
        Returns: number
      }
      cobranca_enfileirar_pendentes: {
        Args: { p_escola_id: string }
        Returns: number
      }
      cobranca_fila_reservar: {
        Args: { p_escola_id?: string; p_limite?: number }
        Returns: {
          atualizado_em: string
          criado_em: string
          escola_id: string
          financeiro_id: string | null
          id: string
          nosso_numero: string | null
          operacao: string
          processado_em: string | null
          proxima_tentativa_em: string
          status: string
          tentativas: number
          ultimo_erro: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "cobranca_fila"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      cobranca_registro_automatico: {
        Args: { p_escola_id: string }
        Returns: boolean
      }
      confirmar_pagamento_bancario: {
        Args: {
          p_comprovante_url?: string
          p_conta_bancaria_id?: string
          p_data?: string
          p_gateway_pagamento_id: string
        }
        Returns: string
      }
      confirmar_pagamento_financeiro: {
        Args: {
          p_data_pagamento: string
          p_forma_pagamento?: string
          p_id: string
          p_manter_desconto?: boolean
        }
        Returns: {
          boleto_linha_digitavel: string | null
          created_at: string
          curso_extra_inscricao_id: string | null
          data_pagamento: string | null
          data_vencimento: string
          descricao: string
          escola_id: string
          faturado: boolean
          faturado_em: string | null
          forma_pagamento: string | null
          gateway_cobranca_id: string | null
          gateway_erro: string | null
          gateway_registrado_em: string | null
          gateway_status: string | null
          gateway_txid: string | null
          id: string
          link_pagamento: string | null
          matricula_id: string
          pix_qr_code: string | null
          responsavel_cpf: string | null
          responsavel_email: string | null
          responsavel_nome: string | null
          responsavel_telefone: string | null
          status: string
          tipo: string
          updated_at: string
          valor: number
          valor_antes_pagamento: number | null
          valor_integral: number | null
        }
        SetofOptions: {
          from: "*"
          to: "financeiro"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      criar_filial:
        | {
            Args: {
              p_cidade?: string
              p_endereco?: string
              p_escola_origem_id: string
              p_nome_filial: string
              p_telefone?: string
              p_uf?: string
            }
            Returns: string
          }
        | {
            Args: {
              p_cep?: string
              p_cidade?: string
              p_endereco?: string
              p_escola_origem_id: string
              p_nome_filial: string
              p_telefone?: string
              p_uf?: string
            }
            Returns: string
          }
        | {
            Args: {
              p_cep?: string
              p_cidade?: string
              p_cnpj?: string
              p_email?: string
              p_endereco?: string
              p_escola_origem_id: string
              p_nome_filial: string
              p_telefone?: string
              p_uf?: string
            }
            Returns: string
          }
        | {
            Args: {
              p_cep?: string
              p_cidade?: string
              p_cnpj?: string
              p_email?: string
              p_endereco?: string
              p_escola_origem_id: string
              p_nome_filial: string
              p_razao_social?: string
              p_telefone?: string
              p_uf?: string
            }
            Returns: string
          }
      criar_novo_cliente_saas: {
        Args: {
          p_dias_trial?: number
          p_nome_escola: string
          p_plano_id: string
        }
        Returns: string
      }
      criar_remessa_pagamento: {
        Args: {
          p_conta_bancaria_id: string
          p_contas: string[]
          p_data_pagamento: string
          p_escola_id: string
          p_observacoes?: string
        }
        Returns: string
      }
      desfazer_confirmacao_pagamento: {
        Args: { p_id: string }
        Returns: {
          boleto_linha_digitavel: string | null
          created_at: string
          curso_extra_inscricao_id: string | null
          data_pagamento: string | null
          data_vencimento: string
          descricao: string
          escola_id: string
          faturado: boolean
          faturado_em: string | null
          forma_pagamento: string | null
          gateway_cobranca_id: string | null
          gateway_erro: string | null
          gateway_registrado_em: string | null
          gateway_status: string | null
          gateway_txid: string | null
          id: string
          link_pagamento: string | null
          matricula_id: string
          pix_qr_code: string | null
          responsavel_cpf: string | null
          responsavel_email: string | null
          responsavel_nome: string | null
          responsavel_telefone: string | null
          status: string
          tipo: string
          updated_at: string
          valor: number
          valor_antes_pagamento: number | null
          valor_integral: number | null
        }
        SetofOptions: {
          from: "*"
          to: "financeiro"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      email_n8n_segredo: { Args: Record<PropertyKey, never>; Returns: string }
      escolas_gerenciaveis_do_grupo: {
        Args: { p_escola_id: string }
        Returns: {
          eh_matriz: boolean
          escola_id: string
          nome: string
          posso_gerenciar: boolean
        }[]
      }
      estornar_faturamento_conta_a_pagar: {
        Args: { p_ids: string[] }
        Returns: number
      }
      estornar_faturamento_titulos: {
        Args: { p_ids: string[] }
        Returns: number
      }
      excluir_assinatura_documento: {
        Args: { p_id: string }
        Returns: undefined
      }
      excluir_cliente_saas: {
        Args: { p_escola_id: string }
        Returns: undefined
      }
      familia_achar_alunos: {
        Args: { p_email: string; p_telefone: string }
        Returns: {
          aluno_id: string
          escola_id: string
          parentesco: string
        }[]
      }
      familia_atividades_turma: {
        Args: { p_aluno_id: string; p_limite?: number }
        Returns: {
          data: string
          descricao: string
          disciplina: string
          id: string
          status: string
        }[]
      }
      familia_avisos: {
        Args: { p_aluno_id: string; p_limite?: number }
        Returns: {
          anexo_url: string
          autor: string
          canal: string
          id: string
          mensagem: string
          prioridade: string
          publicado_em: string
          titulo: string
        }[]
      }
      familia_boletim: {
        Args: { p_aluno_id: string }
        Returns: {
          aluno_id: string | null
          aulas: number | null
          conceito_b1: string | null
          conceito_b2: string | null
          conceito_b3: string | null
          conceito_b4: string | null
          disciplina: string | null
          disciplina_id: string | null
          escola_id: string | null
          faltas_b1: number | null
          faltas_b2: number | null
          faltas_b3: number | null
          faltas_b4: number | null
          frequencia_percentual: number | null
          matricula_id: string | null
          nota_b1: number | null
          nota_b2: number | null
          nota_b3: number | null
          nota_b4: number | null
          presencas: number | null
          recuperacao_1sem: number | null
          recuperacao_2sem: number | null
          tipo_avaliacao: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "v_boletim_bimestral"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      familia_calendario: {
        Args: Record<PropertyKey, never>
        Returns: {
          cor: string
          created_at: string
          data_fim: string | null
          data_inicio: string
          descricao: string | null
          escola_id: string
          id: string
          publico_alvo: string
          tipo: string
          titulo: string
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "eventos_calendario"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      familia_carteirinha: {
        Args: { p_aluno_id: string }
        Returns: {
          aluno_id: string
          codigo: string
          created_at: string
          emitida_em: string
          escola_id: string
          foto_url: string | null
          id: string
          qr_data: string | null
          status: string
          updated_at: string
          validade: string
        }[]
        SetofOptions: {
          from: "*"
          to: "carteirinhas"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      familia_documentos_pendentes: {
        Args: Record<PropertyKey, never>
        Returns: {
          aluno_nome: string
          criado_em: string
          expira_em: string
          id: string
          titulo: string
          token: string
        }[]
      }
      familia_financeiro: {
        Args: { p_aluno_id: string }
        Returns: {
          boleto_linha_digitavel: string
          data_pagamento: string
          data_vencimento: string
          descricao: string
          forma_pagamento: string
          gateway_status: string
          id: string
          pix_qr_code: string
          status: string
          tipo: string
          valor: number
          valor_integral: number
        }[]
      }
      familia_frequencia: {
        Args: { p_aluno_id: string }
        Returns: {
          aulas: number | null
          bimestre: number | null
          disciplina_id: string | null
          faltas: number | null
          faltas_justificadas: number | null
          matricula_id: string | null
          presencas: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "v_frequencia_chamada"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      familia_ids_alunos: {
        Args: Record<PropertyKey, never>
        Returns: string[]
      }
      familia_links_compras: {
        Args: { p_aluno_id: string }
        Returns: {
          ativo: boolean
          created_at: string
          criado_por: string | null
          escola_id: string
          id: string
          ordem: number
          orientacoes: string | null
          tipo: string
          titulo: string
          turma_id: string | null
          updated_at: string
          url: string
        }[]
        SetofOptions: {
          from: "*"
          to: "escola_links_compras"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      familia_lista_materiais: {
        Args: { p_aluno_id: string }
        Returns: {
          ano_letivo: number
          ativo: boolean
          created_at: string
          criado_por: string | null
          escola_id: string
          id: string
          itens: string
          material_didatico_texto: string | null
          material_didatico_url: string | null
          mochila_texto: string | null
          orientacoes: string | null
          titulo: string
          turma_id: string
          uniforme_texto: string | null
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "listas_materiais"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      familia_livros_leitura: {
        Args: { p_aluno_id: string; p_limite?: number }
        Returns: {
          autor: string
          id: string
          mes_previsto: number
          observacao: string
          titulo: string
        }[]
      }
      familia_meus_filhos: {
        Args: Record<PropertyKey, never>
        Returns: {
          aluno_id: string
          escola_id: string
          escola_nome: string
          nome: string
          parentesco: string
          turma_nome: string
        }[]
      }
      familia_normalizar_telefone: { Args: { p: string }; Returns: string }
      familia_ocorrencias: {
        Args: { p_aluno_id: string; p_limite?: number }
        Returns: {
          data_ocorrencia: string
          descricao: string
          id: string
          tipo: string
        }[]
      }
      familia_rematricula_status: {
        Args: { p_aluno_id: string; p_ano: number }
        Returns: {
          data_abertura: string
          observacoes: string
          status: string
        }[]
      }
      familia_sincronizar_vinculos: {
        Args: { p_pessoa: string }
        Returns: number
      }
      familia_turma_atual: { Args: { p_aluno_id: string }; Returns: string }
      faturar_contas_a_pagar: { Args: { p_ids: string[] }; Returns: number }
      faturar_titulos: { Args: { p_ids: string[] }; Returns: number }
      fn_data_por_extenso: { Args: { p_data?: string }; Returns: string }
      fn_frequencia_percentual: {
        Args: {
          p_bimestre?: number
          p_disciplina_id: string
          p_matricula_id: string
        }
        Returns: number
      }
      fn_numero_por_extenso: { Args: { n: number }; Returns: string }
      fn_tri_extenso: { Args: { n: number }; Returns: string }
      fn_valor_por_extenso: { Args: { p_valor: number }; Returns: string }
      gerar_conta_a_pagar_contrato: {
        Args: {
          p_ano: number
          p_contrato_id: string
          p_faturar_imediatamente?: boolean
          p_mes: number
        }
        Returns: string
      }
      gerar_documento:
        | {
            Args: {
              p_aluno_id: string
              p_template_id: string
              p_valores_manuais?: Json
            }
            Returns: string
          }
        | {
            Args: {
              p_aluno_id: string
              p_responsavel?: number
              p_template_id: string
              p_valores_manuais?: Json
            }
            Returns: string
          }
      gerar_faturas_do_mes: {
        Args: { p_ano?: number; p_mes?: number }
        Returns: {
          escola_id: string
          escola_nome: string
          fatura_id: string
          valor: number
        }[]
      }
      gerar_pagamentos_funcionarios: {
        Args: { p_ano?: number; p_escola_id: string; p_mes?: number }
        Returns: {
          out_conta_id: string
          out_funcionario_id: string
          out_funcionario_nome: string
          out_valor: number
        }[]
      }
      gerar_pagamentos_professores_pj: {
        Args: { p_ano?: number; p_escola_id: string; p_mes?: number }
        Returns: {
          out_conta_id: string
          out_professor_id: string
          out_professor_nome: string
          out_valor: number
        }[]
      }
      gerar_parcelas_curso_extra: {
        Args: { p_inscricao_id: string }
        Returns: undefined
      }
      gerar_parcelas_para_matricula: {
        Args: { p_matricula_id: string }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: { _user_id: string }; Returns: boolean }
      is_superadmin_erp: { Args: { p_user_id: string }; Returns: boolean }
      minhas_permissoes: {
        Args: { p_escola_id: string }
        Returns: {
          acao: string
          modulo_codigo: string
        }[]
      }
      montar_codigo_escola: {
        Args: { p_empresa: number; p_unidade: number }
        Returns: string
      }
      mov_bancaria_criar_e_vincular: {
        Args: {
          p_categoria: string
          p_descricao: string
          p_mov_id: string
          p_terceiro: string
        }
        Returns: string
      }
      mov_bancaria_vincular_titulo: {
        Args: {
          p_conta_a_pagar_id?: string
          p_financeiro_id?: string
          p_mov_id: string
          p_receita_avulsa_id?: string
        }
        Returns: undefined
      }
      mudar_plano_cliente: {
        Args: {
          p_escola_id: string
          p_novo_plano_id: string
          p_valor_negociado?: number
        }
        Returns: undefined
      }
      pessoa_vinculada_com_permissao: {
        Args: { p_acao: string; p_modulo: string; p_pessoa_id: string }
        Returns: boolean
      }
      plataforma_clientes_resumo: {
        Args: Record<PropertyKey, never>
        Returns: {
          alunos_ativos: number | null
          cidade: string | null
          data_fim_trial: string | null
          data_inicio: string | null
          dia_vencimento: number | null
          eh_matriz: boolean | null
          escola_ativa: boolean | null
          escola_codigo: string | null
          escola_id: string | null
          escola_nome: string | null
          grupo_codigo: string | null
          grupo_economico_id: string | null
          grupo_nome: string | null
          limite_alunos: number | null
          limite_usuarios: number | null
          plano_atual: string | null
          status_assinatura: string | null
          uf: string | null
          usuarios_ativos: number | null
          valor_mensal: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "v_clientes_resumo"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      plataforma_definir_codigo_escola: {
        Args: { p_codigo: string; p_escola_id: string }
        Returns: undefined
      }
      plataforma_distribuicao_por_plano: {
        Args: Record<PropertyKey, never>
        Returns: {
          plano: string | null
          qtd_clientes: number | null
          receita_do_plano: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "v_distribuicao_por_plano"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      plataforma_faturas: {
        Args: { p_ano?: number; p_mes?: number; p_status?: string }
        Returns: {
          competencia_ano: number
          competencia_mes: number
          criado_em: string
          data_pagamento: string
          data_vencimento: string
          escola_id: string
          escola_nome: string
          id: string
          status: string
          valor: number
        }[]
      }
      plataforma_overview: {
        Args: Record<PropertyKey, never>
        Returns: {
          em_trial: number | null
          escolas_ativas: number | null
          escolas_suspensas: number | null
          inadimplentes: number | null
          mrr_atual: number | null
          total_alunos_plataforma: number | null
          total_usuarios_plataforma: number | null
        }[]
        SetofOptions: {
          from: "*"
          to: "v_plataforma_overview"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      pode_ver_perfil_por_gestao: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      processar_faturamento_automatico: {
        Args: Record<PropertyKey, never>
        Returns: {
          escola_nome: string
          titulos_faturados: number
        }[]
      }
      processar_faturamento_automatico_contratos: {
        Args: Record<PropertyKey, never>
        Returns: {
          contrato_descricao: string
          resultado: string
        }[]
      }
      professor_alunos_turma: {
        Args: { p_turma_id: string }
        Returns: {
          aluno_id: string
          aluno_nome: string
        }[]
      }
      professor_atividades_turma: {
        Args: { p_limite?: number; p_turma_id: string }
        Returns: {
          created_at: string
          data: string
          descricao: string
          disciplina_nome: string
          id: string
          status: string
        }[]
      }
      professor_atualizar_status_atividade: {
        Args: { p_atividade_id: string; p_status: string }
        Returns: undefined
      }
      professor_bimestre_atual: {
        Args: { p_turma_id: string }
        Returns: number
      }
      professor_chamada_dia: {
        Args: { p_data?: string; p_turma_id: string }
        Returns: {
          aluno_id: string
          aluno_nome: string
          matricula_id: string
          observacao: string
          situacao: string
        }[]
      }
      professor_criar_atividade: {
        Args: {
          p_data: string
          p_descricao: string
          p_disciplina_id: string
          p_turma_id: string
        }
        Returns: string
      }
      professor_criar_livro_leitura: {
        Args: {
          p_autor: string
          p_mes_previsto: number
          p_observacao: string
          p_titulo: string
          p_turma_id: string
        }
        Returns: string
      }
      professor_criar_ocorrencia: {
        Args: {
          p_aluno_id: string
          p_data?: string
          p_descricao: string
          p_tipo: string
          p_turma_id: string
        }
        Returns: string
      }
      professor_disciplinas_turma: {
        Args: { p_turma_id: string }
        Returns: {
          disciplina_id: string
          nome: string
          tipo_avaliacao: string
        }[]
      }
      professor_livros_leitura_turma: {
        Args: { p_turma_id: string }
        Returns: {
          autor: string
          created_at: string
          id: string
          mes_previsto: number
          observacao: string
          titulo: string
        }[]
      }
      professor_minhas_turmas: {
        Args: Record<PropertyKey, never>
        Returns: {
          escola_id: string
          nome: string
          turma_id: string
        }[]
      }
      professor_notas_turma: {
        Args: {
          p_bimestre: number
          p_disciplina_id: string
          p_turma_id: string
        }
        Returns: {
          aluno_id: string
          aluno_nome: string
          conceito: string
          matricula_id: string
          nota: number
        }[]
      }
      professor_ocorrencias_turma: {
        Args: { p_limite?: number; p_turma_id: string }
        Returns: {
          aluno_id: string
          aluno_nome: string
          created_at: string
          data_ocorrencia: string
          descricao: string
          id: string
          tipo: string
        }[]
      }
      professor_salvar_notas: {
        Args: {
          p_bimestre: number
          p_disciplina_id: string
          p_notas: Json
          p_turma_id: string
        }
        Returns: undefined
      }
      provisionar_nova_escola: {
        Args: {
          p_cidade?: string
          p_cnpj?: string
          p_email?: string
          p_nome: string
          p_telefone?: string
          p_uf?: string
        }
        Returns: string
      }
      proximo_numero_empresa: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      reativar_cliente_saas: {
        Args: { p_escola_id: string }
        Returns: undefined
      }
      recalcular_financeiro_matricula: {
        Args: { p_matricula_id: string }
        Returns: undefined
      }
      recalcular_saldo_conta_bancaria: {
        Args: { p_conta_id: string }
        Returns: undefined
      }
      renovar_prazo_assinatura: { Args: { p_id: string }; Returns: undefined }
      resolver_liquidacao_externa: {
        Args: { p_acao: string; p_financeiro_id?: string; p_id: string }
        Returns: undefined
      }
      salvar_baixa_boleto_manual: {
        Args: { p_ativo: boolean; p_escola_id: string }
        Returns: undefined
      }
      salvar_chamada: {
        Args: {
          p_data: string
          p_horario_aula_id?: string
          p_observacao?: string
          p_presencas: Json
          p_turma_id: string
        }
        Returns: string
      }
      salvar_email_boleto: {
        Args: {
          p_ativo: boolean
          p_dias_antes: number
          p_escola_id: string
          p_responder_para?: string
        }
        Returns: undefined
      }
      salvar_integracao_sicredi: {
        Args: {
          p_agencia: string
          p_ambiente: string
          p_chave_pix: string
          p_codigo_acesso?: string
          p_codigo_beneficiario: string
          p_conta_bancaria_id?: string
          p_conta_corrente: string
          p_escola_id: string
          p_especie_documento?: string
          p_juros_mensal_percentual?: number
          p_multa_percentual?: number
          p_posto: string
          p_registrar_na_matricula?: boolean
          p_tipo_cobranca?: string
          p_x_api_key?: string
        }
        Returns: undefined
      }
      salvar_periodos_letivos: {
        Args: { p_ano_letivo: number; p_escola_id: string; p_periodos: Json }
        Returns: undefined
      }
      sicredi_cron_ok: { Args: { p_segredo: string }; Returns: boolean }
      solicitar_assinatura_documento:
        | {
            Args: {
              p_aluno_id: string
              p_template_id: string
              p_valores_manuais?: Json
            }
            Returns: {
              assinatura_id: string
              assinatura_token: string
            }[]
          }
        | {
            Args: {
              p_aluno_id: string
              p_responsavel?: number
              p_template_id: string
              p_valores_manuais?: Json
            }
            Returns: {
              assinatura_id: string
              assinatura_token: string
            }[]
          }
      suspender_cliente_saas: {
        Args: { p_escola_id: string; p_motivo?: string }
        Returns: undefined
      }
      usuario_tem_acesso_escola: {
        Args: { p_escola_id: string }
        Returns: boolean
      }
      usuario_tem_permissao: {
        Args: { p_acao: string; p_escola_id: string; p_modulo_codigo: string }
        Returns: boolean
      }
      usuarios_disponiveis_para_professor: {
        Args: { p_escola_id: string }
        Returns: {
          email: string
          papel_nome: string
          user_id: string
        }[]
      }
      vincular_administrador_escola: {
        Args: { p_escola_id: string; p_user_email: string }
        Returns: undefined
      }
      vincular_usuario_a_escola: {
        Args: { p_email: string; p_escola_id: string; p_papel_id: string }
        Returns: undefined
      }
      vincular_usuario_multi_escola: {
        Args: { p_email: string; p_escola_ids: string[]; p_papel_nome: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "staff"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "staff"],
    },
  },
} as const
