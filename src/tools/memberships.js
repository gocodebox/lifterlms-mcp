import { z } from "zod";
import { apiGet, apiPost, apiPatch, apiDelete } from "../lib/wp-api.js";

export function registerMembershipTools(server) {
  server.tool(
    "list_memberships",
    "List LifterLMS memberships with optional filtering and pagination",
    {
      page: z.number().int().positive().optional().describe("Page number"),
      per_page: z.number().int().min(1).max(100).optional().describe("Items per page (max 100)"),
      order: z.enum(["asc", "desc"]).optional().describe("Sort order"),
      orderby: z.string().optional().describe("Sort field"),
      search: z.string().optional().describe("Search term"),
      status: z.enum(["publish", "draft", "pending", "private"]).optional().describe("Filter by status"),
    },
    async (params) => {
      const data = await apiGet("/memberships", params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_membership",
    "Get details of a specific LifterLMS membership",
    {
      id: z.number().int().positive().describe("Membership ID"),
      context: z.enum(["view", "edit"]).optional().describe("Response context"),
    },
    async ({ id, context }) => {
      const params = context ? { context } : {};
      const data = await apiGet(`/memberships/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "create_membership",
    "Create a new LifterLMS membership",
    {
      title: z.string().describe("Membership title"),
      content: z.string().optional().describe("Membership description (HTML)"),
      status: z.enum(["publish", "draft", "pending", "private"]).optional().describe("Post status (default draft)"),
      catalog_visibility: z.enum(["catalog_search", "catalog", "search", "hidden"]).optional().describe("Catalog visibility"),
    },
    async (params) => {
      const data = await apiPost("/memberships", params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "update_membership",
    "Update an existing LifterLMS membership",
    {
      id: z.number().int().positive().describe("Membership ID"),
      title: z.string().optional().describe("Membership title"),
      content: z.string().optional().describe("Membership description (HTML)"),
      status: z.enum(["publish", "draft", "pending", "private"]).optional().describe("Post status"),
      catalog_visibility: z.enum(["catalog_search", "catalog", "search", "hidden"]).optional().describe("Catalog visibility"),
    },
    async ({ id, ...params }) => {
      const data = await apiPatch(`/memberships/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "delete_membership",
    "Delete a LifterLMS membership",
    {
      id: z.number().int().positive().describe("Membership ID"),
      force: z.boolean().optional().describe("Bypass trash and force delete"),
    },
    async ({ id, force }) => {
      const params = force ? { force: true } : {};
      const data = await apiDelete(`/memberships/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}
