import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { 
  Users, 
  UserPlus, 
  CalendarCheck, 
  PartyPopper, 
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const statusLabels: Record<string, string> = {
  novo: "Novos",
  contatado: "Contatados",
  visita_agendada: "Visita Agendada",
  visitou: "Visitaram",
  proposta_enviada: "Proposta Enviada",
  fechou_contrato: "Fecharam Contrato",
  perdido: "Perdidos",
};

const statusColors: Record<string, string> = {
  novo: "bg-blue-500",
  contatado: "bg-yellow-500",
  visita_agendada: "bg-purple-500",
  visitou: "bg-cyan-500",
  proposta_enviada: "bg-orange-500",
  fechou_contrato: "bg-green-500",
  perdido: "bg-red-500",
};

export default function Dashboard() {
  const { data: stats, isLoading } = trpc.leads.stats.useQuery();
  const { data: recentLeads } = trpc.leads.list.useQuery({ limit: 5 });

  const conversionRate = stats?.total && stats.byStatus?.fechou_contrato
    ? ((stats.byStatus.fechou_contrato / stats.total) * 100).toFixed(1)
    : "0";

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground">
            Visão geral dos leads e conversões
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total de Leads
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold">{stats?.total || 0}</div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Leads Novos
              </CardTitle>
              <UserPlus className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold text-blue-600">
                  {stats?.byStatus?.novo || 0}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Contratos Fechados
              </CardTitle>
              <PartyPopper className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold text-green-600">
                  {stats?.byStatus?.fechou_contrato || 0}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Taxa de Conversão
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-8 w-20" />
              ) : (
                <div className="text-2xl font-bold text-primary">
                  {conversionRate}%
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Status Distribution */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Funil de Vendas</CardTitle>
              <CardDescription>Distribuição de leads por status</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Skeleton key={i} className="h-8 w-full" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {Object.entries(stats?.byStatus || {}).map(([status, count]) => {
                    const percentage = stats?.total 
                      ? ((count / stats.total) * 100).toFixed(0) 
                      : 0;
                    return (
                      <div key={status} className="space-y-1">
                        <div className="flex items-center justify-between text-sm">
                          <span className="font-medium">
                            {statusLabels[status] || status}
                          </span>
                          <span className="text-muted-foreground">
                            {count} ({percentage}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className={`h-full rounded-full ${statusColors[status] || "bg-gray-500"}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Leads Recentes</CardTitle>
              <CardDescription>Últimos leads cadastrados</CardDescription>
            </CardHeader>
            <CardContent>
              {!recentLeads?.leads?.length ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Nenhum lead cadastrado ainda
                </p>
              ) : (
                <div className="space-y-4">
                  {recentLeads.leads.map((lead) => (
                    <div
                      key={lead.id}
                      className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0"
                    >
                      <div className="space-y-1">
                        <p className="font-medium text-sm">{lead.nome}</p>
                        <p className="text-xs text-muted-foreground">
                          {lead.telefone}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                            lead.status === "novo"
                              ? "bg-blue-100 text-blue-700"
                              : lead.status === "fechou_contrato"
                              ? "bg-green-100 text-green-700"
                              : lead.status === "perdido"
                              ? "bg-red-100 text-red-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {statusLabels[lead.status] || lead.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <a
                href="/admin/leads"
                className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="font-medium">Ver Leads</p>
                  <p className="text-sm text-muted-foreground">
                    Gerenciar todos os leads
                  </p>
                </div>
              </a>

              <a
                href="/admin/leads?status=novo"
                className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="font-medium">Leads Pendentes</p>
                  <p className="text-sm text-muted-foreground">
                    Leads aguardando contato
                  </p>
                </div>
              </a>

              <a
                href="/admin/calendario"
                className="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                  <CalendarCheck className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium">Calendário</p>
                  <p className="text-sm text-muted-foreground">
                    Ver visitas agendadas
                  </p>
                </div>
              </a>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
