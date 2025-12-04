import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { 
  Search, 
  Phone, 
  Mail, 
  Calendar, 
  MessageCircle,
  Eye,
  Edit,
  Trash2,
  Loader2,
  Filter,
  X
} from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

type LeadStatus = "novo" | "contatado" | "visita_agendada" | "visitou" | "proposta_enviada" | "fechou_contrato" | "perdido";

const statusLabels: Record<LeadStatus, string> = {
  novo: "Novo",
  contatado: "Contatado",
  visita_agendada: "Visita Agendada",
  visitou: "Visitou",
  proposta_enviada: "Proposta Enviada",
  fechou_contrato: "Fechou Contrato",
  perdido: "Perdido",
};

const statusColors: Record<LeadStatus, string> = {
  novo: "bg-blue-100 text-blue-700 border-blue-200",
  contatado: "bg-yellow-100 text-yellow-700 border-yellow-200",
  visita_agendada: "bg-purple-100 text-purple-700 border-purple-200",
  visitou: "bg-cyan-100 text-cyan-700 border-cyan-200",
  proposta_enviada: "bg-orange-100 text-orange-700 border-orange-200",
  fechou_contrato: "bg-green-100 text-green-700 border-green-200",
  perdido: "bg-red-100 text-red-700 border-red-200",
};

export default function Leads() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editStatus, setEditStatus] = useState<LeadStatus>("novo");
  const [editNotes, setEditNotes] = useState("");

  const utils = trpc.useUtils();

  const { data, isLoading } = trpc.leads.list.useQuery({
    search: search || undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
    limit: 100,
  });

  const updateMutation = trpc.leads.update.useMutation({
    onSuccess: () => {
      toast.success("Lead atualizado com sucesso!");
      utils.leads.list.invalidate();
      utils.leads.stats.invalidate();
      setIsEditOpen(false);
    },
    onError: (error) => {
      toast.error("Erro ao atualizar lead: " + error.message);
    },
  });

  const deleteMutation = trpc.leads.delete.useMutation({
    onSuccess: () => {
      toast.success("Lead excluído com sucesso!");
      utils.leads.list.invalidate();
      utils.leads.stats.invalidate();
    },
    onError: (error) => {
      toast.error("Erro ao excluir lead: " + error.message);
    },
  });

  const handleView = (lead: any) => {
    setSelectedLead(lead);
    setIsViewOpen(true);
  };

  const handleEdit = (lead: any) => {
    setSelectedLead(lead);
    setEditStatus(lead.status);
    setEditNotes(lead.observacoes || "");
    setIsEditOpen(true);
  };

  const handleSaveEdit = () => {
    if (!selectedLead) return;
    updateMutation.mutate({
      id: selectedLead.id,
      status: editStatus,
      observacoes: editNotes,
    });
  };

  const handleDelete = (lead: any) => {
    if (confirm(`Tem certeza que deseja excluir o lead "${lead.nome}"?`)) {
      deleteMutation.mutate({ id: lead.id });
    }
  };

  const formatDate = (timestamp: number | null) => {
    if (!timestamp) return "-";
    return format(new Date(timestamp), "dd/MM/yyyy", { locale: ptBR });
  };

  const formatPhone = (phone: string) => {
    const numbers = phone.replace(/\D/g, "");
    if (numbers.length === 11) {
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
    }
    return phone;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Leads</h1>
            <p className="text-muted-foreground">
              Gerencie todos os leads capturados
            </p>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome, telefone ou email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select
                value={statusFilter}
                onValueChange={(value) => setStatusFilter(value as LeadStatus | "all")}
              >
                <SelectTrigger className="w-full md:w-[200px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filtrar por status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {(search || statusFilter !== "all") && (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setSearch("");
                    setStatusFilter("all");
                  }}
                >
                  <X className="h-4 w-4 mr-2" />
                  Limpar
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Table */}
        <Card>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </div>
            ) : !data?.leads?.length ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">Nenhum lead encontrado</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Contato</TableHead>
                      <TableHead>Data do Evento</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Origem</TableHead>
                      <TableHead>Criado em</TableHead>
                      <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.leads.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{lead.nome}</p>
                            {lead.querAgendarVisita && (
                              <span className="text-xs text-purple-600">
                                Quer agendar visita
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <div className="flex items-center gap-1 text-sm">
                              <Phone className="h-3 w-3" />
                              {formatPhone(lead.telefone)}
                            </div>
                            {lead.email && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Mail className="h-3 w-3" />
                                {lead.email}
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {lead.dataEvento ? (
                            <div className="flex items-center gap-1 text-sm">
                              <Calendar className="h-3 w-3" />
                              {formatDate(lead.dataEvento)}
                            </div>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={statusColors[lead.status as LeadStatus]}
                          >
                            {statusLabels[lead.status as LeadStatus] || lead.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {lead.origem || "landing_page"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-sm text-muted-foreground">
                            {format(new Date(lead.createdAt), "dd/MM/yy HH:mm")}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleView(lead)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(lead)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-destructive hover:text-destructive"
                              onClick={() => handleDelete(lead)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="text-green-600 hover:text-green-700"
                              asChild
                            >
                              <a
                                href={`https://wa.me/55${lead.telefone.replace(/\D/g, "")}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <MessageCircle className="h-4 w-4" />
                              </a>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* View Dialog */}
        <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Detalhes do Lead</DialogTitle>
            </DialogHeader>
            {selectedLead && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Nome</Label>
                    <p className="font-medium">{selectedLead.nome}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Status</Label>
                    <Badge
                      variant="outline"
                      className={statusColors[selectedLead.status as LeadStatus]}
                    >
                      {statusLabels[selectedLead.status as LeadStatus]}
                    </Badge>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Telefone</Label>
                    <p>{formatPhone(selectedLead.telefone)}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Email</Label>
                    <p>{selectedLead.email || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Data do Evento</Label>
                    <p>{formatDate(selectedLead.dataEvento)}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Convidados</Label>
                    <p>{selectedLead.quantidadeConvidados || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Tema</Label>
                    <p>{selectedLead.temaFesta || "-"}</p>
                  </div>
                  <div>
                    <Label className="text-muted-foreground">Origem</Label>
                    <p>{selectedLead.origem || "landing_page"}</p>
                  </div>
                </div>
                {selectedLead.querAgendarVisita && (
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <p className="text-sm text-purple-700 font-medium">
                      Cliente quer agendar visita
                    </p>
                    {selectedLead.dataVisitaPreferencia && (
                      <p className="text-sm text-purple-600">
                        Preferência: {formatDate(selectedLead.dataVisitaPreferencia)}
                      </p>
                    )}
                  </div>
                )}
                {selectedLead.observacoes && (
                  <div>
                    <Label className="text-muted-foreground">Observações</Label>
                    <p className="text-sm mt-1">{selectedLead.observacoes}</p>
                  </div>
                )}
                {(selectedLead.utmSource || selectedLead.utmMedium || selectedLead.utmCampaign) && (
                  <div className="p-3 bg-muted rounded-lg">
                    <Label className="text-muted-foreground text-xs">UTM Params</Label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {selectedLead.utmSource && (
                        <span className="text-xs bg-background px-2 py-1 rounded">
                          source: {selectedLead.utmSource}
                        </span>
                      )}
                      {selectedLead.utmMedium && (
                        <span className="text-xs bg-background px-2 py-1 rounded">
                          medium: {selectedLead.utmMedium}
                        </span>
                      )}
                      {selectedLead.utmCampaign && (
                        <span className="text-xs bg-background px-2 py-1 rounded">
                          campaign: {selectedLead.utmCampaign}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsViewOpen(false)}>
                Fechar
              </Button>
              <Button
                onClick={() => {
                  setIsViewOpen(false);
                  handleEdit(selectedLead);
                }}
              >
                Editar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Edit Dialog */}
        <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Editar Lead</DialogTitle>
              <DialogDescription>
                Atualize o status e adicione observações
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={editStatus}
                  onValueChange={(value) => setEditStatus(value as LeadStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(statusLabels).map(([value, label]) => (
                      <SelectItem key={value} value={value}>
                        {label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Observações</Label>
                <Textarea
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Adicione notas sobre este lead..."
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsEditOpen(false)}>
                Cancelar
              </Button>
              <Button
                onClick={handleSaveEdit}
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                Salvar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
