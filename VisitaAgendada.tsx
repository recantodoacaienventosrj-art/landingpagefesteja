import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarCheck, PartyPopper, MapPin, Phone, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";

// Push event to GTM dataLayer
function pushToDataLayer(event: string, data?: Record<string, unknown>) {
  if (typeof window !== "undefined" && (window as unknown as { dataLayer?: unknown[] }).dataLayer) {
    (window as unknown as { dataLayer: unknown[] }).dataLayer.push({
      event,
      ...data,
    });
  }
}

export default function VisitaAgendada() {
  useEffect(() => {
    // Fire conversion event
    pushToDataLayer("conversion_visit_scheduled", {
      conversion_type: "visit_scheduled",
      page: "visita-agendada",
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 to-white flex items-center justify-center p-4">
      <Card className="max-w-lg w-full shadow-xl border-0">
        <CardContent className="p-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
            className="w-20 h-20 mx-auto mb-6 rounded-full bg-purple-100 flex items-center justify-center"
          >
            <CalendarCheck className="w-10 h-10 text-purple-600" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h1 className="text-3xl font-bold text-foreground mb-4">
              Visita Confirmada! <PartyPopper className="inline w-8 h-8" />
            </h1>
            
            <p className="text-lg text-muted-foreground mb-6">
              Estamos ansiosos para receber você e sua família!
              Nossa equipe entrará em contato para confirmar os detalhes.
            </p>

            <div className="bg-purple-50 rounded-xl p-6 mb-6 text-left">
              <h3 className="font-semibold text-purple-800 mb-4">
                Informações do local:
              </h3>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-purple-600 mt-0.5" />
                  <div>
                    <p className="font-medium">Festeja Kids</p>
                    <p className="text-sm text-muted-foreground">
                      Rua Sirici, 644 – Marechal Hermes, RJ
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-purple-600" />
                  <p className="text-sm">(21) 97253-0586</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild className="flex-1">
                <a 
                  href="https://wa.me/5521972530586" 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  Falar no WhatsApp
                </a>
              </Button>
              <Button variant="outline" asChild className="flex-1">
                <Link href="/">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Voltar ao site
                </Link>
              </Button>
            </div>
          </motion.div>
        </CardContent>
      </Card>
    </div>
  );
}
