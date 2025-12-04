import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarDays } from "lucide-react";
import { toast } from "sonner";
import { useEffect } from "react";

export default function Calendario() {
  useEffect(() => {
    toast.info("Funcionalidade em desenvolvimento");
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Calendário</h1>
          <p className="text-muted-foreground">
            Visualize visitas e eventos agendados
          </p>
        </div>

        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <CalendarDays className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Em breve</h3>
            <p className="text-muted-foreground text-center max-w-md">
              O calendário de visitas e eventos estará disponível em breve.
              Por enquanto, você pode gerenciar os leads pela página de Leads.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
