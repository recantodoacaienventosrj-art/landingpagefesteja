import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Settings } from "lucide-react";
import { toast } from "sonner";
import { useEffect } from "react";

export default function Configuracoes() {
  useEffect(() => {
    toast.info("Funcionalidade em desenvolvimento");
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Configurações</h1>
          <p className="text-muted-foreground">
            Gerencie as configurações do sistema
          </p>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Settings className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Em breve</h3>
            <p className="text-muted-foreground text-center max-w-md">
              Configurações de notificações, integrações e preferências
              estarão disponíveis em breve.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
