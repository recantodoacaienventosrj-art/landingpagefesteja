import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@festejakids.com.br",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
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

describe("leads.create", () => {
  it("creates a lead with valid input", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.leads.create({
      nome: "João Silva",
      telefone: "21999999999",
      email: "joao@email.com",
      querAgendarVisita: true,
    });

    expect(result).toBeDefined();
    expect(result.nome).toBe("João Silva");
    expect(result.telefone).toBe("21999999999");
    expect(result.status).toBe("novo");
  });

  it("creates a lead with UTM params", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.leads.create({
      nome: "Maria Santos",
      telefone: "21988888888",
      utmSource: "google",
      utmMedium: "cpc",
      utmCampaign: "festas-infantis",
    });

    expect(result).toBeDefined();
    expect(result.utmSource).toBe("google");
    expect(result.utmMedium).toBe("cpc");
    expect(result.utmCampaign).toBe("festas-infantis");
  });
});

describe("leads.stats", () => {
  it("returns lead statistics for admin", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const stats = await caller.leads.stats();

    expect(stats).toBeDefined();
    expect(typeof stats.total).toBe("number");
    expect(stats.byStatus).toBeDefined();
  });
});

describe("leads.list", () => {
  it("lists leads for admin with pagination", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.leads.list({
      limit: 10,
      offset: 0,
    });

    expect(result).toBeDefined();
    expect(Array.isArray(result.leads)).toBe(true);
    expect(typeof result.total).toBe("number");
  });

  it("filters leads by status", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.leads.list({
      status: "novo",
      limit: 10,
    });

    expect(result).toBeDefined();
    result.leads.forEach((lead) => {
      expect(lead.status).toBe("novo");
    });
  });
});
