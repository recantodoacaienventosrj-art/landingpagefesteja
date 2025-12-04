import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  MapPin, 
  ArrowLeft,
  CheckCircle2,
  MessageCircle,
  Phone,
  User,
  Mail
} from "lucide-react";
import { motion } from "framer-motion";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { usePageTracking } from "@/hooks/useTracking";
import { 
  trackFormStart, 
  trackFieldFilled, 
  trackVisitScheduled,
  trackWhatsAppClick
} from "@/lib/tracking";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { format, addDays, isSunday } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function Agendar() {
  usePageTracking('Agendar Visita', 'funnel_stage_2');
  const [, setLocation] = useLocation();
  
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    email: ''
  });
  const [formStarted, setFormStarted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const createLead = trpc.leads.create.useMutation();

  const availableTimes = [
    '09:00', '10:00', '11:00', '14:00', '15:00', '16:00', '17:00'
  ];

  const handleInputChange = (field: string, value: string) => {
    if (!formStarted) {
      setFormStarted(true);
      trackFormStart('visit_scheduling_form');
    }
    trackFieldFilled('visit_scheduling_form', field);
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
      trackFieldFilled('visit_scheduling_form', 'date');
    }
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    trackFieldFilled('visit_scheduling_form', 'time');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nome || !formData.telefone || !selectedDate || !selectedTime) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    setIsSubmitting(true);
    
    try {
      await createLead.mutateAsync({
        nome: formData.nome,
        email: formData.email || '',
        telefone: formData.telefone,
        dataEvento: null,
        dataVisitaPreferencia: selectedDate.getTime(),
        origem: 'landing_page_agenda',
        querAgendarVisita: true
      });
      
      trackVisitScheduled({
        dataVisita: format(selectedDate, 'yyyy-MM-dd'),
        horario: selectedTime
      });
      
      toast.success("Visita agendada com sucesso!");
      
      setTimeout(() => {
        setLocation('/visita-agendada');
      }, 1500);
      
    } catch (error) {
      toast.error("Erro ao agendar. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Desabilitar domingos e datas passadas
  const disabledDays = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today || isSunday(date);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-pink-50">
      {/* Header simples */}
      <header className="bg-white/80 backdrop-blur-sm shadow-sm">
        <div className="container flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="h-5 w-5" />
            <span>Voltar</span>
          </Link>
          <img 
            src="/logo-festeja-kids.png" 
            alt="Festeja Kids" 
            className="h-10 w-auto"
          />
        </div>
      </header>

      {/* ÚNICA SEÇÃO - AGENDAMENTO */}
      <main className="container py-8 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-5xl mx-auto"
        >
          {/* Título */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-primary/20 rounded-full px-4 py-2 mb-4">
              <CalendarIcon className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Agende sua visita</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Conheça nosso espaço
            </h1>
            <p className="text-muted-foreground">
              Selecione uma data e horário para visitar o salão
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Calendário */}
            <Card className="bg-white shadow-xl border-0">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5 text-primary" />
                  Selecione a data
                </h3>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleDateSelect}
                  disabled={disabledDays}
                  locale={ptBR}
                  className="rounded-md border w-full"
                  fromDate={new Date()}
                  toDate={addDays(new Date(), 60)}
                />
                
                {selectedDate && (
                  <div className="mt-6">
                    <h4 className="font-semibold mb-3 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-primary" />
                      Horários para {format(selectedDate, "dd/MM", { locale: ptBR })}
                    </h4>
                    <div className="grid grid-cols-4 gap-2">
                      {availableTimes.map((time) => (
                        <Button
                          key={time}
                          variant={selectedTime === time ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleTimeSelect(time)}
                          className="font-medium"
                        >
                          {time}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Formulário */}
            <Card className="bg-white shadow-xl border-0">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold mb-4">Seus dados</h3>
                
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="nome" className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Nome completo *
                    </Label>
                    <Input
                      id="nome"
                      placeholder="Seu nome"
                      value={formData.nome}
                      onChange={(e) => handleInputChange('nome', e.target.value)}
                      required
                      className="h-11"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="telefone" className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      WhatsApp *
                    </Label>
                    <Input
                      id="telefone"
                      placeholder="(21) 99999-9999"
                      value={formData.telefone}
                      onChange={(e) => handleInputChange('telefone', e.target.value)}
                      required
                      className="h-11"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="email" className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      E-mail (opcional)
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="h-11"
                    />
                  </div>

                  {/* Resumo */}
                  {selectedDate && selectedTime && (
                    <div className="p-4 bg-primary/5 rounded-lg border border-primary/20">
                      <p className="font-semibold text-sm">Resumo:</p>
                      <p className="text-muted-foreground text-sm">
                        {format(selectedDate, "EEEE, dd 'de' MMMM", { locale: ptBR })} às {selectedTime}
                      </p>
                    </div>
                  )}
                  
                  <Button 
                    type="submit" 
                    className="w-full h-12 text-lg font-bold"
                    disabled={isSubmitting || !selectedDate || !selectedTime}
                  >
                    {isSubmitting ? 'Agendando...' : 'Confirmar Agendamento'}
                    <CheckCircle2 className="ml-2 h-5 w-5" />
                  </Button>
                  
                  {/* WhatsApp alternativo */}
                  <Button 
                    type="button"
                    variant="outline"
                    className="w-full h-11 font-semibold"
                    asChild
                    onClick={() => trackWhatsAppClick('agenda_page')}
                  >
                    <a 
                      href={`https://wa.me/5521972530586?text=Olá! Gostaria de agendar uma visita${selectedDate ? ` para ${format(selectedDate, "dd/MM/yyyy")}` : ''}${selectedTime ? ` às ${selectedTime}` : ''}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="mr-2 h-5 w-5" />
                      Agendar via WhatsApp
                    </a>
                  </Button>
                </form>

                {/* Endereço */}
                <div className="mt-6 p-4 bg-secondary/50 rounded-lg flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">Local da visita</p>
                    <p className="text-sm text-muted-foreground">
                      Rua Sirici, 644 – Marechal Hermes, RJ
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
