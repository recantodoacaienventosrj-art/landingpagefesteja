import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, PartyPopper, Heart, ArrowLeft, Instagram } from "lucide-react";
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

export default function ContratoFechado() {
  useEffect(() => {
    // Fire conversion event - highest value conversion
    pushToDataLayer("conversion_contract_signed", {
      conversion_type: "contract_signed",
      page: "contrato-fechado",
    });

    // Also fire purchase event for Google Ads
    pushToDataLayer("purchase", {
      transaction_id: `FK-${Date.now()}`,
      value: 1,
      currency: "BRL",
    });
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center p-4">
      <Card className="max-w-lg w-full shadow-xl border-0">
        <CardContent className="p-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
            className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-100 flex items-center justify-center"
          >
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h1 className="text-3xl font-bold text-foreground mb-4">
              Parabéns! <PartyPopper className="inline w-8 h-8" />
            </h1>
            
            <p className="text-xl text-green-600 font-semibold mb-4">
              Seu contrato foi fechado com sucesso!
            </p>

            <p className="text-lg text-muted-foreground mb-6">
              Agora é só aguardar o grande dia! Nossa equipe está preparando 
              tudo com muito carinho para fazer uma festa inesquecível.
            </p>

            <div className="bg-gradient-to-r from-pink-50 to-yellow-50 rounded-xl p-6 mb-6">
              <div className="flex items-center justify-center gap-2 mb-3">
                <Heart className="h-5 w-5 text-pink-500" />
                <h3 className="font-semibold text-foreground">
                  Obrigado pela confiança!
                </h3>
                <Heart className="h-5 w-5 text-pink-500" />
              </div>
              <p className="text-sm text-muted-foreground">
                Ficamos muito felizes em fazer parte desse momento especial.
                Qualquer dúvida, estamos à disposição!
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button asChild className="flex-1 bg-pink-500 hover:bg-pink-600">
                <a 
                  href="https://instagram.com/festejakids" 
                  target="_blank" 
                  rel="noopener noreferrer"
                >
                  <Instagram className="mr-2 h-4 w-4" />
                  Siga no Instagram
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
