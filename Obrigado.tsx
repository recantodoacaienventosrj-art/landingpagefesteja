import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  CheckCircle2, 
  PartyPopper, 
  Calendar, 
  Phone, 
  Instagram,
  MessageCircle,
  Heart,
  Sparkles
} from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { useEffect } from "react";
import { trackContractSigned, trackGoogleAdsConversion } from "@/lib/tracking";

export default function Obrigado() {
  useEffect(() => {
    // Disparar evento de conversão - Contrato Fechado
    trackContractSigned({
      valor: 500,
      pacote: 'Festa Infantil'
    });

    // Disparar eventos para Facebook Pixel e Google Analytics
    if (typeof window !== 'undefined') {
      // Facebook Pixel - Purchase Event
      if ((window as any).fbq) {
        (window as any).fbq('track', 'Purchase', {
          content_name: 'Contrato Festa Infantil',
          content_category: 'Festa',
          currency: 'BRL'
        });
      }

      // Google Analytics - Conversion Event
      if ((window as any).gtag) {
        (window as any).gtag('event', 'conversion', {
          'event_category': 'Contrato',
          'event_label': 'Contrato Fechado',
          'value': 1
        });
      }

      // Google Ads - Conversão de Compra
      trackGoogleAdsConversion(`contract-${Date.now()}`);

      // DataLayer para GTM
      if ((window as any).dataLayer) {
        (window as any).dataLayer.push({
          event: 'contract_signed',
          conversion_type: 'purchase',
          page: 'obrigado'
        });
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary/10 via-background to-background">
      {/* Header simples */}
      <header className="bg-white shadow-sm">
        <div className="container flex items-center justify-center h-16">
          <Link href="/">
            <img 
              src="/logo-festeja-kids.png" 
              alt="Festeja Kids" 
              className="h-12 w-auto"
            />
          </Link>
        </div>
      </header>

      <main className="container py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl mx-auto text-center"
        >
          {/* Ícone de sucesso animado */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="relative inline-block mb-8"
          >
            <div className="w-32 h-32 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-16 w-16 text-green-600" />
            </div>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute -top-2 -right-2"
            >
              <Sparkles className="h-8 w-8 text-yellow-500" />
            </motion.div>
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              className="absolute -bottom-2 -left-2"
            >
              <PartyPopper className="h-8 w-8 text-pink-500" />
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
              Parabéns!
            </h1>
            <p className="text-xl text-primary font-semibold mb-2">
              Seu contrato foi fechado com sucesso!
            </p>
            <p className="text-lg text-muted-foreground mb-8">
              Estamos muito felizes em fazer parte desse momento especial. 
              A festa do seu filho vai ser inesquecível!
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card className="bg-white shadow-xl border-0 mb-8">
              <CardContent className="p-8">
                <div className="flex items-center justify-center gap-2 mb-6">
                  <Heart className="h-6 w-6 text-red-500 fill-red-500" />
                  <h3 className="text-xl font-bold">Obrigado pela confiança!</h3>
                  <Heart className="h-6 w-6 text-red-500 fill-red-500" />
                </div>
                
                <p className="text-muted-foreground mb-6">
                  Nossa equipe entrará em contato em breve para confirmar todos os detalhes 
                  da festa. Enquanto isso, siga-nos nas redes sociais para acompanhar 
                  novidades e inspirações!
                </p>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-primary/5 rounded-lg">
                    <Calendar className="h-8 w-8 text-primary mx-auto mb-2" />
                    <p className="font-semibold">Próximos passos</p>
                    <p className="text-sm text-muted-foreground">
                      Aguarde nosso contato para alinhar os detalhes
                    </p>
                  </div>
                  <div className="p-4 bg-primary/5 rounded-lg">
                    <Phone className="h-8 w-8 text-primary mx-auto mb-2" />
                    <p className="font-semibold">Dúvidas?</p>
                    <p className="text-sm text-muted-foreground">
                      Fale conosco pelo WhatsApp
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Button 
              size="lg" 
              className="font-bold"
              asChild
            >
              <a href="https://wa.me/5521972530586?text=Olá! Acabei de fechar o contrato e gostaria de tirar algumas dúvidas." target="_blank" rel="noopener noreferrer">
                <MessageCircle className="mr-2 h-5 w-5" />
                Falar no WhatsApp
              </a>
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="font-bold"
              asChild
            >
              <a href="https://instagram.com/festejakids" target="_blank" rel="noopener noreferrer">
                <Instagram className="mr-2 h-5 w-5" />
                Seguir no Instagram
              </a>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-12"
          >
            <Link href="/" className="text-primary hover:underline">
              ← Voltar para o site
            </Link>
          </motion.div>
        </motion.div>
      </main>

      {/* Footer simples */}
      <footer className="py-6 bg-foreground text-white/60">
        <div className="container text-center">
          <p>© 2025 Festeja Kids - Todos os direitos reservados</p>
        </div>
      </footer>
    </div>
  );
}
