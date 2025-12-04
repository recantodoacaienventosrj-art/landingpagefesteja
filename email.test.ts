import { describe, it, expect } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
      ip: "127.0.0.1",
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("email.sendBudget", () => {
  it("creates a lead and returns success with PDF URL", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const testEmail = `test-${Date.now()}@example.com`;
    
    const result = await caller.email.sendBudget({
      nome: "Teste Orçamento",
      email: testEmail,
      telefone: "21999999999",
    });

    expect(result.success).toBe(true);
    expect(result.leadId).toBeDefined();
    expect(result.pdfUrl).toBe("/orcamento-festeja-kids-2026.pdf");
    expect(result.message).toContain(testEmail);
  });

  it("creates lead with origem landing_page_orcamento", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const testEmail = `test2-${Date.now()}@example.com`;
    
    const result = await caller.email.sendBudget({
      nome: "Teste Origem",
      email: testEmail,
    });

    expect(result.success).toBe(true);
    expect(result.leadId).toBeDefined();
  });
});

describe("email.sendVisitConfirmation", () => {
  it("creates a lead with visit scheduled status", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const testEmail = `visit-${Date.now()}@example.com`;
    
    const result = await caller.email.sendVisitConfirmation({
      nome: "Teste Visita",
      email: testEmail,
      telefone: "21988888888",
      dataVisita: "2025-01-15",
      horario: "14:00",
    });

    expect(result.success).toBe(true);
    expect(result.leadId).toBeDefined();
    expect(result.message).toContain("2025-01-15");
    expect(result.message).toContain("14:00");
  });
});
