import { z } from "zod";
import { apiGet, apiPost, apiPatch, apiDelete } from "../lib/wp-api.js";

export function registerAccessPlanTools(server) {
  server.tool(
    "list_access_plans",
    "List LifterLMS access plans (pricing options for courses/memberships)",
    {
      page: z.number().int().positive().optional().describe("Page number"),
      per_page: z.number().int().min(1).max(100).optional().describe("Items per page (max 100)"),
      order: z.enum(["asc", "desc"]).optional().describe("Sort order"),
      orderby: z.string().optional().describe("Sort field"),
    },
    async (params) => {
      const data = await apiGet("/access-plans", params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_access_plan",
    "Get details of a specific access plan",
    {
      id: z.number().int().positive().describe("Access plan ID"),
    },
    async ({ id }) => {
      const data = await apiGet(`/access-plans/${id}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "create_access_plan",
    "Create a new access plan (pricing option) for a course or membership",
    {
      title: z.string().describe("Plan name"),
      post_id: z.number().int().positive().describe("ID of the course or membership this plan belongs to"),
      price: z.number().nonnegative().describe("Plan price (0 for free)"),
      frequency: z.number().int().min(0).max(6).optional().describe("Billing frequency: 0 = one-time, 1-6 = recurring every N periods"),
      period: z.enum(["year", "month", "week", "day"]).optional().describe("Billing period (for recurring plans)"),
      length: z.number().int().nonnegative().optional().describe("Number of billing cycles (0 = unlimited)"),
      access_expiration: z.enum(["lifetime", "limited-period", "limited-date"]).optional().describe("Access expiration type"),
      access_expires: z.string().optional().describe("Access expiration date (YYYY-MM-DD, for limited-date)"),
      access_length: z.number().int().positive().optional().describe("Access length value (for limited-period)"),
      access_period: z.enum(["year", "month", "week", "day"]).optional().describe("Access length period (for limited-period)"),
      sku: z.string().optional().describe("SKU identifier"),
      enroll_text: z.string().optional().describe("Enrollment button text"),
    },
    async (params) => {
      const data = await apiPost("/access-plans", params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "update_access_plan",
    "Update an existing access plan",
    {
      id: z.number().int().positive().describe("Access plan ID"),
      title: z.string().optional().describe("Plan name"),
      price: z.number().nonnegative().optional().describe("Plan price"),
      frequency: z.number().int().min(0).max(6).optional().describe("Billing frequency"),
      period: z.enum(["year", "month", "week", "day"]).optional().describe("Billing period"),
      length: z.number().int().nonnegative().optional().describe("Number of billing cycles"),
      access_expiration: z.enum(["lifetime", "limited-period", "limited-date"]).optional().describe("Access expiration type"),
      access_expires: z.string().optional().describe("Access expiration date"),
      access_length: z.number().int().positive().optional().describe("Access length value"),
      access_period: z.enum(["year", "month", "week", "day"]).optional().describe("Access length period"),
      sku: z.string().optional().describe("SKU identifier"),
      enroll_text: z.string().optional().describe("Enrollment button text"),
    },
    async ({ id, ...params }) => {
      const data = await apiPatch(`/access-plans/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "delete_access_plan",
    "Delete an access plan",
    {
      id: z.number().int().positive().describe("Access plan ID"),
      force: z.boolean().optional().describe("Bypass trash and force delete"),
    },
    async ({ id, force }) => {
      const params = force ? { force: true } : {};
      const data = await apiDelete(`/access-plans/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}
