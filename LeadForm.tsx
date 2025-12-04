import { useState, useEffect } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Loader2, CheckCircle2, PartyPopper } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

const leadSchema = z.object({
  nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  telefone: z.string().min(10, "Telefone inválido").max(15),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  dataEvento: z.date().optional(),
  querAgendarVisita: z.boolean().optional(),
  dataVisitaPreferencia: z.date().optional(),
});

type LeadFormData = z.infer<typeof leadSchema>;

interface LeadFormProps {
  onSuccess?: () => void;
  compact?: boolean;
}

// Get UTM params from URL
function getUtmParams() {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  return {
    utmSource: params.get("utm_source") || undefined,
    utmMedium: params.get("utm_medium") || undefined,
    utmCampaign: params.get("utm_campaign") || undefined,
    utmContent: params.get("utm_content") || undefined,
    utmTerm: params.get("utm_term") || undefined,
  };
}

// Push event to GTM dataLayer
function pushToDataLayer(event: string, data?: Record<string, unknown>) {
  if (typeof window !== "undefined" && (window as unknown as { dataLayer?: unknown[] }).dataLayer) {
    (window as unknown as { dataLayer: unknown[] }).dataLayer.push({
      event,
      ...data,
    });
  }
}

export function LeadForm({ onSuccess, compact = false }: LeadFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [showVisitDate, setShowVisitDate] = useState(false);
  const [dataEvento, setDataEvento] = useState<Date | undefined>();
  const [dataVisitaPreferencia, setDataVisitaPreferencia] = useState<Date | undefined>();
  const [querAgendarVisita, setQuerAgendarVisita] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadSchema),
    defaultValues: {
      nome: "",
      telefone: "",
      email: "",
      querAgendarVisita: false,
    },
  });

  useEffect(() => {
    setShowVisitDate(querAgendarVisita);
  }, [querAgendarVisita]);

  const createLead = trpc.leads.create.useMutation({
    onSuccess: (data) => {
      setSubmitted(true);
      
      // Push conversion event to GTM
      pushToDataLayer("lead_submitted", {
        lead_id: data.id,
        wants_visit: data.querAgendarVisita,
        event_date: data.dataEvento ? new Date(data.dataEvento).toISOString() : null,
      });

      // If user wants to schedule visit, push additional event
      if (data.querAgendarVisita) {
        pushToDataLayer("visit_scheduled", {
          lead_id: data.id,
          visit_date: data.dataVisitaPreferencia 
            ? new Date(data.dataVisitaPreferencia).toISOString() 
            : null,
        });
      }

      onSuccess?.();
    },
    onError: (error) => {
      console.error("Error creating lead:", error);
      pushToDataLayer("lead_error", {
        error_message: error.message,
      });
    },
  });

  const onSubmit: SubmitHandler<LeadFormData> = async (data) => {
    const utmParams = getUtmParams();
    
    await createLead.mutateAsync({
      nome: data.nome,
      telefone: data.telefone.replace(/\D/g, ""),
      email: data.email || null,
      dataEvento: dataEvento ? dataEvento.getTime() : null,
      querAgendarVisita: querAgendarVisita,
      dataVisitaPreferencia: dataVisitaPreferencia 
        ? dataVisitaPreferencia.getTime() 
        : null,
      ...utmParams,
    });
  };

  // Format phone number as user types
  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    if (numbers.length <= 2) return numbers;
    if (numbers.length <= 7) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
    return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7, 11)}`;
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-8 px-4"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
          className="w-20 h-20 mx-auto mb-4 rounded-full bg-green-100 flex items-center justify-center"
        >
          <CheckCircle2 className="w-10 h-10 text-green-600" />
        </motion.div>
        <h3 className="text-2xl font-bold text-foreground mb-2">
          Recebemos seu contato! <PartyPopper className="inline w-6 h-6" />
        </h3>
        <p className="text-muted-foreground">
          Em breve nossa equipe entrará em contato com você.
          {querAgendarVisita && " Confirmaremos sua visita em até 24 horas!"}
        </p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="nome" className="text-foreground font-semibold">
          Nome completo *
        </Label>
        <Input
          id="nome"
          placeholder="Seu nome"
          {...register("nome")}
          className={cn(
            "h-12 text-base",
            errors.nome && "border-destructive"
          )}
        />
        {errors.nome && (
          <p className="text-sm text-destructive">{errors.nome.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="telefone" className="text-foreground font-semibold">
          WhatsApp / Telefone *
        </Label>
        <Input
          id="telefone"
          placeholder="(21) 99999-9999"
          {...register("telefone", {
            onChange: (e) => {
              e.target.value = formatPhone(e.target.value);
            },
          })}
          className={cn(
            "h-12 text-base",
            errors.telefone && "border-destructive"
          )}
        />
        {errors.telefone && (
          <p className="text-sm text-destructive">{errors.telefone.message}</p>
        )}
      </div>

      {!compact && (
        <>
          <div className="space-y-2">
            <Label htmlFor="email" className="text-foreground font-semibold">
              E-mail
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              {...register("email")}
              className={cn(
                "h-12 text-base",
                errors.email && "border-destructive"
              )}
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="text-foreground font-semibold">
              Data prevista do evento
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className={cn(
                    "w-full h-12 justify-start text-left font-normal",
                    !dataEvento && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dataEvento ? (
                    format(dataEvento, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
                  ) : (
                    "Selecione uma data"
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dataEvento}
                  onSelect={setDataEvento}
                  disabled={(date) => date < new Date()}
                  locale={ptBR}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </>
      )}

      <div className="flex items-center space-x-3 py-2">
        <Checkbox
          id="querAgendarVisita"
          checked={querAgendarVisita}
          onCheckedChange={(checked) => setQuerAgendarVisita(checked as boolean)}
          className="h-5 w-5"
        />
        <Label 
          htmlFor="querAgendarVisita" 
          className="text-foreground font-medium cursor-pointer"
        >
          Quero agendar uma visita ao salão
        </Label>
      </div>

      <AnimatePresence>
        {showVisitDate && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2 overflow-hidden"
          >
            <Label className="text-foreground font-semibold">
              Preferência de data para visita
            </Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className={cn(
                    "w-full h-12 justify-start text-left font-normal",
                    !dataVisitaPreferencia && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dataVisitaPreferencia ? (
                    format(dataVisitaPreferencia, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })
                  ) : (
                    "Selecione uma data"
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={dataVisitaPreferencia}
                  onSelect={setDataVisitaPreferencia}
                  disabled={(date) => date < new Date()}
                  locale={ptBR}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full h-14 text-lg font-bold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl transition-all"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Enviando...
          </>
        ) : (
          <>
            <PartyPopper className="mr-2 h-5 w-5" />
            Quero saber mais!
          </>
        )}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        Ao enviar, você concorda em receber contato da nossa equipe.
      </p>
    </form>
  );
}

export default LeadForm;
