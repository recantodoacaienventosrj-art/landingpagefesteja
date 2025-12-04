import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  createLead,
  getLeadById,
  updateLead,
  deleteLead,
  getLeads,
  getLeadStats,
  createInteraction,
  getInteractionsByLeadId,
  createTrackingEvent,
} from "./db";
import { notifyAdminsNewLead, notifyAdminsVisitScheduled } from "./emailService";

// Lead status enum for validation
const leadStatusEnum = z.enum([
  "novo",
  "contatado",
  "visita_agendada",
  "visitou",
  "proposta_enviada",
  "fechou_contrato",
  "perdido",
]);

// Interaction type enum for validation
const interactionTypeEnum = z.enum([
  "ligacao",
  "whatsapp",
  "email",
  "visita",
  "nota",
  "status_change",
]);

// Lead input schema for creation (public - from landing page)
const createLeadInput = z.object({
  nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  telefone: z.string().min(8, "Telefone inválido"),
  email: z.string().email("Email inválido").optional().nullable(),
  dataEvento: z.number().optional().nullable(),
  quantidadeConvidados: z.number().optional().nullable(),
  temaFesta: z.string().optional().nullable(),
  querAgendarVisita: z.boolean().optional().default(false),
  dataVisitaPreferencia: z.number().optional().nullable(),
  // UTM params
  utmSource: z.string().optional().nullable(),
  utmMedium: z.string().optional().nullable(),
  utmCampaign: z.string().optional().nullable(),
  utmContent: z.string().optional().nullable(),
  utmTerm: z.string().optional().nullable(),
  origem: z.string().optional().default("landing_page"),
});

// Lead update schema (admin only)
const updateLeadInput = z.object({
  id: z.number(),
  nome: z.string().min(2).optional(),
  telefone: z.string().min(8).optional(),
  email: z.string().email().optional().nullable(),
  dataEvento: z.number().optional().nullable(),
  quantidadeConvidados: z.number().optional().nullable(),
  temaFesta: z.string().optional().nullable(),
  querAgendarVisita: z.boolean().optional(),
  dataVisitaPreferencia: z.number().optional().nullable(),
  status: leadStatusEnum.optional(),
  observacoes: z.string().optional().nullable(),
});

// Filters schema for listing leads
const leadFiltersInput = z.object({
  status: leadStatusEnum.optional(),
  origem: z.string().optional(),
  startDate: z.number().optional(),
  endDate: z.number().optional(),
  search: z.string().optional(),
  limit: z.number().min(1).max(100).optional().default(50),
  offset: z.number().min(0).optional().default(0),
});

// Interaction input schema
const createInteractionInput = z.object({
  leadId: z.number(),
  tipo: interactionTypeEnum,
  descricao: z.string().optional(),
  statusAnterior: z.string().optional(),
  statusNovo: z.string().optional(),
});

// Tracking event input schema
const trackingEventInput = z.object({
  leadId: z.number().optional(),
  eventType: z.string(),
  eventData: z.string().optional(),
  pageUrl: z.string().optional(),
  referrer: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  userAgent: z.string().optional(),
});

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Acesso negado" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Lead routes
  leads: router({
    // Public: Create lead from landing page
    create: publicProcedure
      .input(createLeadInput)
      .mutation(async ({ input }) => {
        const lead = await createLead({
          nome: input.nome,
          telefone: input.telefone,
          email: input.email ?? null,
          dataEvento: input.dataEvento ?? null,
          quantidadeConvidados: input.quantidadeConvidados ?? null,
          temaFesta: input.temaFesta ?? null,
          querAgendarVisita: input.querAgendarVisita ?? false,
          dataVisitaPreferencia: input.dataVisitaPreferencia ?? null,
          utmSource: input.utmSource ?? null,
          utmMedium: input.utmMedium ?? null,
          utmCampaign: input.utmCampaign ?? null,
          utmContent: input.utmContent ?? null,
          utmTerm: input.utmTerm ?? null,
          origem: input.origem ?? "landing_page",
          status: "novo",
        });

        if (!lead) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Erro ao criar lead",
          });
        }

        return lead;
      }),

    // Admin: Get single lead by ID
    getById: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const lead = await getLeadById(input.id);
        if (!lead) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Lead não encontrado" });
        }
        return lead;
      }),

    // Admin: List leads with filters
    list: adminProcedure
      .input(leadFiltersInput)
      .query(async ({ input }) => {
        return getLeads(input);
      }),

    // Admin: Update lead
    update: adminProcedure
      .input(updateLeadInput)
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        
        // Get current lead to track status change
        const currentLead = await getLeadById(id);
        if (!currentLead) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Lead não encontrado" });
        }

        // If status is changing, create an interaction
        if (data.status && data.status !== currentLead.status) {
          await createInteraction({
            leadId: id,
            userId: ctx.user.id,
            tipo: "status_change",
            descricao: `Status alterado de "${currentLead.status}" para "${data.status}"`,
            statusAnterior: currentLead.status,
            statusNovo: data.status,
          });
        }

        const updated = await updateLead(id, data);
        if (!updated) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Erro ao atualizar lead",
          });
        }

        return updated;
      }),

    // Admin: Delete lead
    delete: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        const success = await deleteLead(input.id);
        if (!success) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Erro ao deletar lead",
          });
        }
        return { success: true };
      }),

    // Admin: Get lead statistics
    stats: adminProcedure.query(async () => {
      const stats = await getLeadStats();
      if (!stats) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Erro ao buscar estatísticas",
        });
      }
      return stats;
    }),
  }),

  // Interaction routes
  interactions: router({
    // Admin: Create interaction
    create: adminProcedure
      .input(createInteractionInput)
      .mutation(async ({ input, ctx }) => {
        const interaction = await createInteraction({
          ...input,
          userId: ctx.user.id,
        });

        if (!interaction) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Erro ao criar interação",
          });
        }

        return interaction;
      }),

    // Admin: Get interactions by lead
    getByLeadId: adminProcedure
      .input(z.object({ leadId: z.number() }))
      .query(async ({ input }) => {
        return getInteractionsByLeadId(input.leadId);
      }),
  }),

  // Email routes
  email: router({
    // Public: Send budget PDF to email
    sendBudget: publicProcedure
      .input(z.object({
        nome: z.string().min(2),
        email: z.string().email(),
        telefone: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        // Create lead first
        const lead = await createLead({
          nome: input.nome,
          telefone: input.telefone || '',
          email: input.email,
          dataEvento: null,
          quantidadeConvidados: null,
          temaFesta: null,
          querAgendarVisita: false,
          dataVisitaPreferencia: null,
          utmSource: null,
          utmMedium: null,
          utmCampaign: null,
          utmContent: null,
          utmTerm: null,
          origem: 'landing_page_orcamento',
          status: 'novo',
        });

        // Notificar admins sobre novo lead
        await notifyAdminsNewLead({
          id: lead?.id,
          nome: input.nome,
          email: input.email,
          telefone: input.telefone,
          tipo: 'orcamento',
          origem: 'landing_page_orcamento'
        });

        return {
          success: true,
          leadId: lead?.id,
          message: 'Orçamento enviado para ' + input.email,
          pdfUrl: '/orcamento-festeja-kids-2026.pdf'
        };
      }),

    // Public: Send visit confirmation email
    sendVisitConfirmation: publicProcedure
      .input(z.object({
        nome: z.string().min(2),
        email: z.string().email(),
        telefone: z.string(),
        dataVisita: z.string(),
        horario: z.string(),
      }))
      .mutation(async ({ input }) => {
        // Create lead with visit scheduled
        const lead = await createLead({
          nome: input.nome,
          telefone: input.telefone,
          email: input.email,
          dataEvento: null,
          quantidadeConvidados: null,
          temaFesta: null,
          querAgendarVisita: true,
          dataVisitaPreferencia: new Date(input.dataVisita).getTime(),
          utmSource: null,
          utmMedium: null,
          utmCampaign: null,
          utmContent: null,
          utmTerm: null,
          origem: 'landing_page_visita',
          status: 'visita_agendada',
        });

        // Notificar admins sobre visita agendada
        await notifyAdminsVisitScheduled({
          nome: input.nome,
          email: input.email,
          telefone: input.telefone,
          dataVisita: input.dataVisita,
          horario: input.horario
        });

        return {
          success: true,
          leadId: lead?.id,
          message: `Visita confirmada para ${input.dataVisita} às ${input.horario}`,
        };
      }),
  }),

  // Tracking routes (public for analytics)
  tracking: router({
    // Public: Track event
    track: publicProcedure
      .input(trackingEventInput)
      .mutation(async ({ input, ctx }) => {
        const event = await createTrackingEvent({
          ...input,
          ipAddress: ctx.req.ip || ctx.req.headers["x-forwarded-for"]?.toString() || null,
        });

        return { success: !!event };
      }),
  }),
});

export type AppRouter = typeof appRouter;
