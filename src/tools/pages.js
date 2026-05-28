import { z } from "zod";
import { wpGet, wpPost, wpPatch, wpDelete } from "../lib/wp-api.js";

const PAGES_PATH = "/wp/v2/pages";

export function registerPageTools(server) {
  server.tool(
    "list_pages",
    "List WordPress pages with optional filtering, search, and pagination. Useful for handbook pages, landing pages, and other non-LifterLMS content.",
    {
      page: z.number().int().positive().optional().describe("Page number (default 1)"),
      per_page: z.number().int().min(1).max(100).optional().describe("Items per page (default 10, max 100)"),
      search: z.string().optional().describe("Search term matched against title and content"),
      slug: z.string().optional().describe("Filter by exact slug"),
      status: z.enum(["publish", "future", "draft", "pending", "private", "any"]).optional().describe("Filter by status (default publish)"),
      parent: z.number().int().nonnegative().optional().describe("Filter to children of a specific parent page (use 0 for top-level pages)"),
      order: z.enum(["asc", "desc"]).optional().describe("Sort order"),
      orderby: z.enum(["author", "date", "id", "include", "modified", "parent", "relevance", "slug", "title", "menu_order"]).optional().describe("Sort field"),
    },
    async (params) => {
      const data = await wpGet(PAGES_PATH, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_page",
    "Get a WordPress page by ID. Use context=edit to receive the raw block markup needed for round-trip editing.",
    {
      id: z.number().int().positive().describe("Page ID"),
      context: z.enum(["view", "edit"]).optional().describe("Response context. Use edit to get raw content with Gutenberg block markup (default view)"),
    },
    async ({ id, context }) => {
      const params = context ? { context } : {};
      const data = await wpGet(`${PAGES_PATH}/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "create_page",
    "Create a new WordPress page. Content accepts Gutenberg block markup (HTML with wp:* block delimiters) or plain HTML.",
    {
      title: z.string().describe("Page title"),
      content: z.string().optional().describe("Page content (Gutenberg block markup or HTML)"),
      slug: z.string().optional().describe("URL slug (auto-generated from title if omitted)"),
      status: z.enum(["publish", "future", "draft", "pending", "private"]).optional().describe("Post status (default draft)"),
      parent: z.number().int().nonnegative().optional().describe("Parent page ID (0 for top-level)"),
      excerpt: z.string().optional().describe("Page excerpt"),
      menu_order: z.number().int().optional().describe("Sort order for menus"),
    },
    async (params) => {
      const data = await wpPost(PAGES_PATH, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "update_page",
    "Update an existing WordPress page. Only the fields you pass are changed.",
    {
      id: z.number().int().positive().describe("Page ID"),
      title: z.string().optional().describe("Page title"),
      content: z.string().optional().describe("Page content (Gutenberg block markup or HTML)"),
      slug: z.string().optional().describe("URL slug"),
      status: z.enum(["publish", "future", "draft", "pending", "private"]).optional().describe("Post status"),
      parent: z.number().int().nonnegative().optional().describe("Parent page ID (0 for top-level)"),
      excerpt: z.string().optional().describe("Page excerpt"),
      menu_order: z.number().int().optional().describe("Sort order for menus"),
    },
    async ({ id, ...params }) => {
      const data = await wpPatch(`${PAGES_PATH}/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "delete_page",
    "Delete a WordPress page. Trashes by default (recoverable); pass force=true for permanent deletion.",
    {
      id: z.number().int().positive().describe("Page ID"),
      force: z.boolean().optional().describe("Bypass trash and force permanent deletion (default false)"),
    },
    async ({ id, force }) => {
      const params = force ? { force: true } : {};
      const data = await wpDelete(`${PAGES_PATH}/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}
