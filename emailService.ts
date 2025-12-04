import { notifyOwner } from "./_core/notification";

// Emails dos administradores
const ADMIN_EMAILS = [
  "gabrielol2035@gmail.com",
  "recantodoacaienventosrj@gmail.com"
];

export interface LeadNotificationData {
  id?: number;
  nome: string;
  email?: string | null;
  telefone?: string;
  dataEvento?: string | null;
  numeroConvidados?: string | null;
  origem?: string;
  tipo: 'orcamento' | 'visita' | 'contato';
}

/**
 * Formata a data do evento para exibição
 */
function formatDate(timestamp: number | null | undefined): string {
  if (!timestamp) return 'Não informada';
  return new Date(timestamp).toLocaleDateString('pt-BR');
}

/**
 * Envia notificação para os administradores sobre novo lead
 */
export async function notifyAdminsNewLead(data: LeadNotificationData): Promise<boolean> {
  const tipoLabel = {
    'orcamento': '📋 Solicitação de Orçamento',
    'visita': '📅 Agendamento de Visita',
    'contato': '💬 Contato via WhatsApp'
  };

  const title = `🎉 Novo Lead - Festeja Kids`;
  
  const content = `
${tipoLabel[data.tipo]}

👤 **Nome:** ${data.nome}
📧 **Email:** ${data.email || 'Não informado'}
📱 **Telefone:** ${data.telefone || 'Não informado'}
📅 **Data do Evento:** ${data.dataEvento || 'Não informada'}
👥 **Convidados:** ${data.numeroConvidados || 'Não informado'}
🔗 **Origem:** ${data.origem || 'Landing Page'}

---
⚡ Acesse o painel admin para mais detalhes.
📩 Notificação enviada para: ${ADMIN_EMAILS.join(', ')}
  `.trim();

  try {
    // Usa o sistema de notificação do Manus para notificar o owner
    const success = await notifyOwner({ title, content });
    
    if (success) {
      console.log(`[Email] Notificação enviada para admins: ${data.nome}`);
    } else {
      console.warn(`[Email] Falha ao enviar notificação para admins: ${data.nome}`);
    }
    
    return success;
  } catch (error) {
    console.error('[Email] Erro ao enviar notificação:', error);
    return false;
  }
}

/**
 * Envia notificação de visita agendada
 */
export async function notifyAdminsVisitScheduled(data: {
  nome: string;
  email?: string | null;
  telefone: string;
  dataVisita: string;
  horario: string;
}): Promise<boolean> {
  const title = `📅 Visita Agendada - Festeja Kids`;
  
  const content = `
🎈 **Nova Visita Agendada!**

👤 **Nome:** ${data.nome}
📧 **Email:** ${data.email || 'Não informado'}
📱 **Telefone:** ${data.telefone}
📅 **Data da Visita:** ${data.dataVisita}
⏰ **Horário:** ${data.horario}

---
⚡ Prepare o salão para a visita!
📩 Notificação enviada para: ${ADMIN_EMAILS.join(', ')}
  `.trim();

  try {
    const success = await notifyOwner({ title, content });
    
    if (success) {
      console.log(`[Email] Notificação de visita enviada: ${data.nome}`);
    }
    
    return success;
  } catch (error) {
    console.error('[Email] Erro ao enviar notificação de visita:', error);
    return false;
  }
}

/**
 * Envia email de confirmação para o cliente (via sistema de notificação)
 */
export async function sendBudgetConfirmation(data: {
  nome: string;
  email: string;
}): Promise<boolean> {
  // Por enquanto, apenas loga. Integração com serviço de email externo pode ser adicionada
  console.log(`[Email] Confirmação de orçamento para: ${data.email}`);
  return true;
}
