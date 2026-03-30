import { z } from "zod";
import { apiGet, apiPost, apiPatch, apiDelete } from "../lib/wp-api.js";

const paginationParams = {
  page: z.number().int().positive().optional().describe("Page number (default 1)"),
  per_page: z.number().int().min(1).max(100).optional().describe("Items per page (default 10, max 100)"),
  order: z.enum(["asc", "desc"]).optional().describe("Sort order"),
  orderby: z.string().optional().describe("Sort field (e.g. title, date, id)"),
  search: z.string().optional().describe("Search term"),
};

export function registerCourseTools(server) {
  // --- Courses ---

  server.tool(
    "list_courses",
    "List LifterLMS courses with optional filtering, search, and pagination",
    {
      ...paginationParams,
      status: z.enum(["publish", "draft", "pending", "private"]).optional().describe("Filter by status"),
    },
    async (params) => {
      const data = await apiGet("/courses", params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_course",
    "Get details of a specific LifterLMS course by ID",
    {
      id: z.number().int().positive().describe("Course ID"),
      context: z.enum(["view", "edit"]).optional().describe("Response context (default view)"),
    },
    async ({ id, context }) => {
      const params = context ? { context } : {};
      const data = await apiGet(`/courses/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "create_course",
    "Create a new LifterLMS course",
    {
      title: z.string().describe("Course title"),
      content: z.string().optional().describe("Course description/content (HTML)"),
      status: z.enum(["publish", "draft", "pending", "private"]).optional().describe("Post status (default draft)"),
      catalog_visibility: z.enum(["catalog_search", "catalog", "search", "hidden"]).optional().describe("Catalog visibility"),
    },
    async (params) => {
      const data = await apiPost("/courses", params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "update_course",
    "Update an existing LifterLMS course",
    {
      id: z.number().int().positive().describe("Course ID"),
      title: z.string().optional().describe("Course title"),
      content: z.string().optional().describe("Course description/content (HTML)"),
      status: z.enum(["publish", "draft", "pending", "private"]).optional().describe("Post status"),
      catalog_visibility: z.enum(["catalog_search", "catalog", "search", "hidden"]).optional().describe("Catalog visibility"),
    },
    async ({ id, ...params }) => {
      const data = await apiPatch(`/courses/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "delete_course",
    "Delete a LifterLMS course",
    {
      id: z.number().int().positive().describe("Course ID"),
      force: z.boolean().optional().describe("Bypass trash and force delete (default false)"),
    },
    async ({ id, force }) => {
      const params = force ? { force: true } : {};
      const data = await apiDelete(`/courses/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_course_content",
    "Get the full structure of a course (sections and lessons)",
    {
      id: z.number().int().positive().describe("Course ID"),
    },
    async ({ id }) => {
      const data = await apiGet(`/courses/${id}/content`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_course_enrollments",
    "List students enrolled in a specific course",
    {
      id: z.number().int().positive().describe("Course ID"),
      ...paginationParams,
    },
    async ({ id, ...params }) => {
      const data = await apiGet(`/courses/${id}/enrollments`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // --- Sections ---

  server.tool(
    "list_sections",
    "List LifterLMS sections, optionally filtered by parent course",
    {
      ...paginationParams,
      parent: z.number().int().positive().optional().describe("Filter by parent course ID"),
    },
    async (params) => {
      const data = await apiGet("/sections", params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_section",
    "Get details of a specific section",
    {
      id: z.number().int().positive().describe("Section ID"),
    },
    async ({ id }) => {
      const data = await apiGet(`/sections/${id}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "create_section",
    "Create a new section in a course",
    {
      title: z.string().describe("Section title"),
      parent_id: z.number().int().positive().describe("Parent course ID"),
      order: z.number().int().nonnegative().optional().describe("Sort order within the course"),
    },
    async (params) => {
      const data = await apiPost("/sections", params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "update_section",
    "Update an existing section",
    {
      id: z.number().int().positive().describe("Section ID"),
      title: z.string().optional().describe("Section title"),
      order: z.number().int().nonnegative().optional().describe("Sort order within the course"),
    },
    async ({ id, ...params }) => {
      const data = await apiPatch(`/sections/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "delete_section",
    "Delete a section",
    {
      id: z.number().int().positive().describe("Section ID"),
      force: z.boolean().optional().describe("Bypass trash and force delete (default false)"),
    },
    async ({ id, force }) => {
      const params = force ? { force: true } : {};
      const data = await apiDelete(`/sections/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // --- Lessons ---

  server.tool(
    "list_lessons",
    "List LifterLMS lessons, optionally filtered by parent section",
    {
      ...paginationParams,
      parent: z.number().int().positive().optional().describe("Filter by parent section ID"),
    },
    async (params) => {
      const data = await apiGet("/lessons", params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_lesson",
    "Get details of a specific lesson",
    {
      id: z.number().int().positive().describe("Lesson ID"),
      context: z.enum(["view", "edit"]).optional().describe("Response context (default view)"),
    },
    async ({ id, context }) => {
      const params = context ? { context } : {};
      const data = await apiGet(`/lessons/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "create_lesson",
    "Create a new lesson in a section",
    {
      title: z.string().describe("Lesson title"),
      content: z.string().optional().describe("Lesson content (HTML)"),
      parent_id: z.number().int().positive().describe("Parent section ID"),
      order: z.number().int().nonnegative().optional().describe("Sort order within the section"),
      status: z.enum(["publish", "draft", "pending", "private"]).optional().describe("Post status (default draft)"),
      drip_method: z.enum(["none", "date", "enrollment", "start", "prerequisite"]).optional().describe("Content drip method"),
      drip_days: z.number().int().nonnegative().optional().describe("Days to drip (for enrollment/start/prerequisite methods)"),
      drip_date: z.string().optional().describe("Specific drip date (YYYY-MM-DD, for date method)"),
      points: z.number().int().nonnegative().optional().describe("Points awarded for completion"),
    },
    async (params) => {
      const data = await apiPost("/lessons", params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "update_lesson",
    "Update an existing lesson",
    {
      id: z.number().int().positive().describe("Lesson ID"),
      title: z.string().optional().describe("Lesson title"),
      content: z.string().optional().describe("Lesson content (HTML)"),
      order: z.number().int().nonnegative().optional().describe("Sort order within the section"),
      status: z.enum(["publish", "draft", "pending", "private"]).optional().describe("Post status"),
      drip_method: z.enum(["none", "date", "enrollment", "start", "prerequisite"]).optional().describe("Content drip method"),
      drip_days: z.number().int().nonnegative().optional().describe("Days to drip"),
      drip_date: z.string().optional().describe("Specific drip date (YYYY-MM-DD)"),
      points: z.number().int().nonnegative().optional().describe("Points awarded for completion"),
    },
    async ({ id, ...params }) => {
      const data = await apiPatch(`/lessons/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "delete_lesson",
    "Delete a lesson",
    {
      id: z.number().int().positive().describe("Lesson ID"),
      force: z.boolean().optional().describe("Bypass trash and force delete (default false)"),
    },
    async ({ id, force }) => {
      const params = force ? { force: true } : {};
      const data = await apiDelete(`/lessons/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}
