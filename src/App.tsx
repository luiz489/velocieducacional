import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, Outlet, useLocation } from "react-router-dom";
import { toast } from "sonner";
import { usePermissoes } from "@/hooks/usePermissoes";
import { ROTA_MODULO } from "@/lib/permissoesRotas";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/AppLayout";
import { useAuth } from "@/hooks/useAuth";
import Dashboard from "@/pages/Dashboard";
import Alunos from "@/pages/Alunos";
import Turmas from "@/pages/Turmas";
import Matriculas from "@/pages/Matriculas";
import FinanceiroPage from "@/pages/Financeiro";
import CentralFaturamento from "@/pages/CentralFaturamento";
import ParametrizacoesFinanceiras from "@/pages/ParametrizacoesFinanceiras";
import Pedagogico from "@/pages/Pedagogico";
import HistoricoEscolar from "@/pages/HistoricoEscolar";
import Chamada from "@/pages/Chamada";
import PeriodosLetivos from "@/pages/PeriodosLetivos";
import Ocorrencias from "@/pages/Ocorrencias";
import ContasPagar from "@/pages/ContasPagar";
import RemessaPagamentos from "@/pages/RemessaPagamentos";
import Contratos from "@/pages/Contratos";
import Compras from "@/pages/Compras";
import Configuracoes from "@/pages/Configuracoes";
import Filiais from "@/pages/Filiais";
import Fornecedores from "@/pages/Fornecedores";
import MatrizesCurriculares from "@/pages/MatrizesCurriculares";
import Disciplinas from "@/pages/Disciplinas";
import Categorias from "@/pages/Categorias";
import Atendimento from "@/pages/Atendimento";
import Avisos from "@/pages/Avisos";
import AvisosWhatsapp from "@/pages/AvisosWhatsapp";
import LinksCompra from "@/pages/LinksCompra";
import ListasMateriais from "@/pages/ListasMateriais";
import DiagnosticoLoginFamilia from "@/pages/DiagnosticoLoginFamilia";
import AutorizadosBuscar from "@/pages/AutorizadosBuscar";
import CanalSigiloso from "@/pages/CanalSigiloso";
import Horarios from "@/pages/Horarios";
import Professores from "@/pages/Professores";
import Calendario from "@/pages/Calendario";
import Rematricula from "@/pages/Rematricula";
import Carteirinhas from "@/pages/Carteirinhas";
import Etiquetas from "@/pages/Etiquetas";
import Documentos from "@/pages/Documentos";
import GerarDocumento from "@/pages/GerarDocumento";
import Assinaturas from "@/pages/Assinaturas";
import AssinarDocumento from "@/pages/AssinarDocumento";
import BoletoPublico from "@/pages/BoletoPublico";
import VerAssinatura from "@/pages/VerAssinatura";
import PlanosFinanceirosTurma from "@/pages/PlanosFinanceirosTurma";
import CursosExtra from "@/pages/CursosExtra";
import ContasBancarias from "@/pages/ContasBancarias";
import PagamentosProfessores from "@/pages/PagamentosProfessores";
import Funcionarios from "@/pages/Funcionarios";
import PagamentosFuncionarios from "@/pages/PagamentosFuncionarios";
import AppMobile from "@/pages/AppMobile";
import AppFinanceiro from "@/pages/AppFinanceiro";
import Suporte from "@/pages/Suporte";
import Login from "@/pages/Login";
import RedefinirSenha from "@/pages/RedefinirSenha";
import NotFound from "@/pages/NotFound";
import { PlataformaLayout } from "@/components/plataforma/PlataformaLayout";
import VisaoGeral from "@/pages/plataforma/VisaoGeral";
import Clientes from "@/pages/plataforma/Clientes";
import Faturamento from "@/pages/plataforma/Faturamento";
import Planos from "@/pages/plataforma/Planos";
import Orcamentos from "@/pages/plataforma/Orcamentos";
import ContratosSaas from "@/pages/plataforma/ContratosSaas";
import ChamadosSuporte from "@/pages/plataforma/ChamadosSuporte";
import { EscolaProvider } from "@/contexts/EscolaContext";

const queryClient = new QueryClient();

function RotaProtegida() {
  const location = useLocation();
  const { can, loading } = usePermissoes();
  const modulo = ROTA_MODULO[location.pathname];
  const bloqueado = !loading && !!modulo && !can(modulo);

  useEffect(() => {
    if (bloqueado) toast.error("Você não tem acesso a essa área.");
  }, [bloqueado, location.pathname]);

  if (loading && modulo) return null;
  if (bloqueado) return <Navigate to="/" replace />;
  return <Outlet />;
}

function ProtectedRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route element={<RotaProtegida />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/suporte" element={<Suporte />} />
        <Route path="/alunos" element={<Alunos />} />
        <Route path="/turmas" element={<Turmas />} />
        <Route path="/matriculas" element={<Matriculas />} />
        <Route path="/financeiro" element={<FinanceiroPage />} />
        <Route path="/faturamento" element={<CentralFaturamento />} />
        <Route path="/parametrizacoes-financeiras" element={<ParametrizacoesFinanceiras />} />
        <Route path="/contas-a-pagar" element={<ContasPagar />} />
        <Route path="/remessa-pagamentos" element={<RemessaPagamentos />} />
        <Route path="/planos-financeiros" element={<PlanosFinanceirosTurma />} />
        <Route path="/cursos-extras" element={<CursosExtra />} />
        <Route path="/contas-bancarias" element={<ContasBancarias />} />
        <Route path="/pagamentos-professores" element={<PagamentosProfessores />} />
        <Route path="/funcionarios" element={<Funcionarios />} />
        <Route path="/pagamentos-funcionarios" element={<PagamentosFuncionarios />} />
        <Route path="/contratos" element={<Contratos />} />
        <Route path="/compras" element={<Compras />} />
        <Route path="/notas" element={<Pedagogico />} />
        <Route path="/historico-escolar" element={<HistoricoEscolar />} />
        <Route path="/chamada" element={<Chamada />} />
        <Route path="/periodos-letivos" element={<PeriodosLetivos />} />
        <Route path="/ocorrencias" element={<Ocorrencias />} />
            <Route path="/fornecedores" element={<Fornecedores />} />
            <Route path="/matrizes-curriculares" element={<MatrizesCurriculares />} />
            <Route path="/disciplinas" element={<Disciplinas />} />
            <Route path="/categorias" element={<Categorias />} />
            <Route path="/avisos" element={<Avisos />} />
            <Route path="/avisos-whatsapp" element={<AvisosWhatsapp />} />
            <Route path="/atendimento" element={<Atendimento />} />
            <Route path="/links-compra" element={<LinksCompra />} />
            <Route path="/listas-materiais" element={<ListasMateriais />} />
            <Route path="/diagnostico-login-familia" element={<DiagnosticoLoginFamilia />} />
            <Route path="/autorizados-buscar" element={<AutorizadosBuscar />} />
            <Route path="/canal-sigiloso" element={<CanalSigiloso />} />
            <Route path="/horarios" element={<Horarios />} />
            <Route path="/calendario" element={<Calendario />} />
            <Route path="/rematricula" element={<Rematricula />} />
            <Route path="/carteirinhas" element={<Carteirinhas />} />
            <Route path="/etiquetas" element={<Etiquetas />} />
            <Route path="/documentos" element={<Documentos />} />
            <Route path="/documentos/gerar" element={<GerarDocumento />} />
            <Route path="/assinaturas" element={<Assinaturas />} />
            <Route path="/assinaturas/ver" element={<VerAssinatura />} />
            <Route path="/professores" element={<Professores />} />
            <Route path="/configuracoes" element={<Configuracoes />} />
            <Route path="/filiais" element={<Filiais />} />
            <Route path="/admin" element={<Configuracoes />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function AuthRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Login />;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <EscolaProvider>
          <Routes>
            <Route path="/login" element={<AuthRoute />} />
            <Route path="/redefinir-senha" element={<RedefinirSenha />} />
            <Route path="/assinar/:token" element={<AssinarDocumento />} />
            <Route path="/boleto/:token" element={<BoletoPublico />} />
            <Route path="/app" element={<AppMobile />} />
            <Route path="/app/financeiro" element={<AppFinanceiro />} />
            <Route path="/plataforma" element={<PlataformaLayout />}>
              <Route index element={<VisaoGeral />} />
              <Route path="clientes" element={<Clientes />} />
              <Route path="planos" element={<Planos />} />
              <Route path="orcamentos" element={<Orcamentos />} />
              <Route path="contratos" element={<ContratosSaas />} />
              <Route path="faturamento" element={<Faturamento />} />
              <Route path="chamados" element={<ChamadosSuporte />} />
            </Route>
            <Route path="/*" element={<ProtectedRoutes />} />
          </Routes>
        </EscolaProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
