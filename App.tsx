import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import VisitaAgendada from "./pages/VisitaAgendada";
import ContratoFechado from "./pages/ContratoFechado";
import Obrigado from "./pages/Obrigado";
import Agendar from "./pages/Agendar";
import Dashboard from "./pages/admin/Dashboard";
import Leads from "./pages/admin/Leads";
import Calendario from "./pages/admin/Calendario";
import Relatorios from "./pages/admin/Relatorios";
import Configuracoes from "./pages/admin/Configuracoes";

function Router() {
  return (
    <Switch>
      {/* Public Routes */}
      <Route path="/" component={Home} />
      <Route path="/agendar" component={Agendar} />
      <Route path="/visita-agendada" component={VisitaAgendada} />
      <Route path="/contrato-fechado" component={ContratoFechado} />
      <Route path="/obrigado" component={Obrigado} />
      
      {/* Admin Routes (CRM) */}
      <Route path="/admin" component={Dashboard} />
      <Route path="/admin/leads" component={Leads} />
      <Route path="/admin/calendario" component={Calendario} />
      <Route path="/admin/relatorios" component={Relatorios} />
      <Route path="/admin/configuracoes" component={Configuracoes} />
      
      {/* Fallback */}
      <Route path="/404" component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
