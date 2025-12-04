import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Phone, 
  MessageCircle,
  CheckCircle2,
  Calendar,
  Mail,
  User,
  Download,
  Users,
  PartyPopper,
  Sparkles,
  Star
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { useState } from "react";
import { usePageTracking } from "@/hooks/useTracking";
import { 
  trackButtonClick, 
  trackFormStart, 
  trackFieldFilled, 
  trackLeadCaptured,
  trackWhatsAppClick,
  trackGoogleAdsConversion
} from "@/lib/tracking";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

export default function Home() {
  usePageTracking('Home', 'landing_page');
  
  // Estado do formulário de orçamento
  const [orcamentoForm, setOrcamentoForm] = useState({
    nome: '',
    email: '',
    telefone: '',
    dataEvento: '',
    numeroConvidados: ''
  });
  const [formStarted, setFormStarted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orcamentoEnviado, setOrcamentoEnviado] = useState(false);
  
  const sendBudget = trpc.email.sendBudget.useMutation();
  const createLead = trpc.leads.create.useMutation();

  const handleInputChange = (field: string, value: string) => {
    if (!formStarted) {
      setFormStarted(true);
      trackFormStart('orcamento_form');
    }
    trackFieldFilled('orcamento_form', field);
    setOrcamentoForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmitOrcamento = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!orcamentoForm.nome || !orcamentoForm.email) {
      toast.error("Por favor, preencha nome e e-mail");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Salvar lead no banco de dados
      await createLead.mutateAsync({
        nome: orcamentoForm.nome,
        telefone: orcamentoForm.telefone || '',
        email: orcamentoForm.email,
        dataEvento: orcamentoForm.dataEvento ? new Date(orcamentoForm.dataEvento).getTime() : null,
        quantidadeConvidados: orcamentoForm.numeroConvidados ? parseInt(orcamentoForm.numeroConvidados) : null,
        origem: 'landing_page_orcamento'
      });
      
      // Enviar email com orçamento (também notifica admins)
      await sendBudget.mutateAsync({
        nome: orcamentoForm.nome,
        email: orcamentoForm.email,
        telefone: orcamentoForm.telefone || undefined
      });
      
      trackLeadCaptured({
        nome: orcamentoForm.nome,
        email: orcamentoForm.email,
        telefone: orcamentoForm.telefone,
        dataEvento: orcamentoForm.dataEvento,
        numeroConvidados: orcamentoForm.numeroConvidados,
        origem: 'orcamento'
      });
      
      // Google Ads - Conversão de Lead
      trackGoogleAdsConversion(`lead-${Date.now()}`);
      
      setOrcamentoEnviado(true);
      toast.success("Orçamento enviado! Verifique seu e-mail.");
      
      // Abrir PDF em nova aba
      window.open('/orcamento-festeja-kids-2026.pdf', '_blank');
      
    } catch (error) {
      toast.error("Erro ao enviar. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppClick = () => {
    trackWhatsAppClick('home_form');
  };

  const handleAgendarClick = () => {
    trackButtonClick('agendar_visita', 'home_form');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-yellow-50 to-cyan-100">
      {/* Header com logo */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm shadow-sm">
        <div className="container flex items-center justify-center h-16">
          <img 
            src="/logo-festeja-kids.png" 
            alt="Festeja Kids" 
            className="h-12 w-auto"
          />
        </div>
      </header>

      {/* Fundo colorido com confetes */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Balões decorativos */}
        <div className="absolute top-20 left-10 w-16 h-20 bg-pink-400 rounded-full opacity-60 animate-bounce" style={{ animationDelay: '0s', animationDuration: '3s' }} />
        <div className="absolute top-32 right-16 w-12 h-16 bg-yellow-400 rounded-full opacity-60 animate-bounce" style={{ animationDelay: '0.5s', animationDuration: '2.5s' }} />
        <div className="absolute top-48 left-1/4 w-14 h-18 bg-cyan-400 rounded-full opacity-50 animate-bounce" style={{ animationDelay: '1s', animationDuration: '3.5s' }} />
        <div className="absolute top-24 right-1/3 w-10 h-14 bg-purple-400 rounded-full opacity-50 animate-bounce" style={{ animationDelay: '1.5s', animationDuration: '2.8s' }} />
        <div className="absolute bottom-40 left-20 w-12 h-16 bg-green-400 rounded-full opacity-40 animate-bounce" style={{ animationDelay: '0.8s', animationDuration: '3.2s' }} />
        <div className="absolute bottom-60 right-24 w-14 h-18 bg-orange-400 rounded-full opacity-50 animate-bounce" style={{ animationDelay: '1.2s', animationDuration: '2.6s' }} />
        
        {/* Estrelas decorativas */}
        <Sparkles className="absolute top-40 left-1/2 w-8 h-8 text-yellow-500 opacity-60 animate-pulse" />
        <Star className="absolute top-60 right-1/4 w-6 h-6 text-pink-500 opacity-50 animate-pulse" style={{ animationDelay: '0.5s' }} />
        <Sparkles className="absolute bottom-32 left-1/3 w-10 h-10 text-cyan-500 opacity-40 animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      {/* SEÇÃO PRINCIPAL - FORMULÁRIO */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 pb-10 px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <Card className="bg-white shadow-2xl border-0 rounded-3xl overflow-hidden">
            <CardContent className="p-6 md:p-8">
              {!orcamentoEnviado ? (
                <>
                  {/* Título enfeitado */}
                  <div className="text-center mb-6">
                    <div className="flex justify-center mb-4">
                      <div className="relative">
                        <div className="w-20 h-20 bg-gradient-to-br from-pink-500 via-purple-500 to-cyan-500 rounded-full flex items-center justify-center shadow-lg">
                          <PartyPopper className="h-10 w-10 text-white" />
                        </div>
                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center">
                          <Sparkles className="h-4 w-4 text-white" />
                        </div>
                      </div>
                    </div>
                    
                    <h1 className="text-3xl md:text-4xl font-extrabold mb-2">
                      <span className="bg-gradient-to-r from-pink-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent">
                        Receba Nosso
                      </span>
                      <br />
                      <span className="bg-gradient-to-r from-yellow-500 via-orange-500 to-pink-500 bg-clip-text text-transparent">
                        Orçamento!
                      </span>
                    </h1>
                    
                    <p className="text-gray-600 text-sm">
                      Preencha e receba via e-mail
                    </p>
                  </div>
                  
                  <form onSubmit={handleSubmitOrcamento} className="space-y-4">
                    {/* Nome */}
                    <div className="space-y-1">
                      <Label htmlFor="nome" className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        <User className="h-4 w-4 text-pink-500" />
                        Nome completo *
                      </Label>
                      <Input
                        id="nome"
                        placeholder="Seu nome"
                        value={orcamentoForm.nome}
                        onChange={(e) => handleInputChange('nome', e.target.value)}
                        required
                        className="h-12 rounded-xl border-gray-200 focus:border-pink-500 focus:ring-pink-500"
                      />
                    </div>
                    
                    {/* Email */}
                    <div className="space-y-1">
                      <Label htmlFor="email" className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        <Mail className="h-4 w-4 text-purple-500" />
                        E-mail *
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="seu@email.com"
                        value={orcamentoForm.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                        required
                        className="h-12 rounded-xl border-gray-200 focus:border-purple-500 focus:ring-purple-500"
                      />
                    </div>
                    
                    {/* Telefone */}
                    <div className="space-y-1">
                      <Label htmlFor="telefone" className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        <Phone className="h-4 w-4 text-cyan-500" />
                        WhatsApp
                      </Label>
                      <Input
                        id="telefone"
                        placeholder="(21) 99999-9999"
                        value={orcamentoForm.telefone}
                        onChange={(e) => handleInputChange('telefone', e.target.value)}
                        className="h-12 rounded-xl border-gray-200 focus:border-cyan-500 focus:ring-cyan-500"
                      />
                    </div>
                    
                    {/* Data do Evento */}
                    <div className="space-y-1">
                      <Label htmlFor="dataEvento" className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        <Calendar className="h-4 w-4 text-orange-500" />
                        Data do Evento
                      </Label>
                      <Input
                        id="dataEvento"
                        type="date"
                        value={orcamentoForm.dataEvento}
                        onChange={(e) => handleInputChange('dataEvento', e.target.value)}
                        className="h-12 rounded-xl border-gray-200 focus:border-orange-500 focus:ring-orange-500"
                      />
                    </div>
                    
                    {/* Número de Convidados */}
                    <div className="space-y-1">
                      <Label htmlFor="numeroConvidados" className="flex items-center gap-2 text-sm font-medium text-gray-700">
                        <Users className="h-4 w-4 text-green-500" />
                        Número de Convidados
                      </Label>
                      <Input
                        id="numeroConvidados"
                        type="number"
                        placeholder="Ex: 80"
                        value={orcamentoForm.numeroConvidados}
                        onChange={(e) => handleInputChange('numeroConvidados', e.target.value)}
                        className="h-12 rounded-xl border-gray-200 focus:border-green-500 focus:ring-green-500"
                      />
                    </div>
                    
                    {/* Botão 1: Receber Orçamento - Colorido */}
                    <Button 
                      type="submit" 
                      className="w-full h-14 text-lg font-bold rounded-xl bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500 hover:from-pink-600 hover:via-purple-600 hover:to-cyan-600 shadow-lg"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Enviando...' : 'Receber Orçamento'}
                      <Download className="ml-2 h-5 w-5" />
                    </Button>
                    
                    {/* Botão 2: Agendar Visita - Preto */}
                    <Button 
                      type="button"
                      className="w-full h-12 font-semibold rounded-xl bg-gray-900 hover:bg-black text-white"
                      asChild
                      onClick={handleAgendarClick}
                    >
                      <Link href="/agendar">
                        <Calendar className="mr-2 h-5 w-5" />
                        Agendar Visita
                      </Link>
                    </Button>
                    
                    {/* Botão 3: WhatsApp - Verde */}
                    <Button 
                      type="button"
                      className="w-full h-12 font-semibold rounded-xl bg-green-500 hover:bg-green-600 text-white"
                      asChild
                      onClick={handleWhatsAppClick}
                    >
                      <a href="https://wa.me/5521972530586" target="_blank" rel="noopener noreferrer">
                        <MessageCircle className="mr-2 h-5 w-5" />
                        Contato via WhatsApp
                      </a>
                    </Button>
                  </form>
                </>
              ) : (
                <div className="text-center py-8">
                  <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <CheckCircle2 className="h-12 w-12 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">
                    Orçamento Enviado!
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Verifique seu e-mail. O PDF também foi aberto em uma nova aba.
                  </p>
                  
                  <div className="space-y-3">
                    <Button 
                      className="w-full h-12 font-bold rounded-xl bg-gray-900 hover:bg-black text-white"
                      asChild
                    >
                      <Link href="/agendar">
                        <Calendar className="mr-2 h-5 w-5" />
                        Agendar uma Visita
                      </Link>
                    </Button>
                    
                    <Button 
                      className="w-full h-12 font-semibold rounded-xl bg-green-500 hover:bg-green-600 text-white"
                      asChild
                      onClick={handleWhatsAppClick}
                    >
                      <a href="https://wa.me/5521972530586" target="_blank" rel="noopener noreferrer">
                        <MessageCircle className="mr-2 h-5 w-5" />
                        Falar no WhatsApp
                      </a>
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Rodapé discreto */}
          <p className="text-center text-xs text-gray-500 mt-4">
            Festeja Kids • Marechal Hermes, RJ • (21) 97253-0586
          </p>
        </motion.div>
      </section>
    </div>
  );
}
