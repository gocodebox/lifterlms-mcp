import { z } from "zod";
import { apiGet, apiPost, apiPatch, apiDelete } from "../lib/wp-api.js";

export function registerStudentTools(server) {
  // --- Students ---

  server.tool(
    "list_students",
    "List LifterLMS students with optional filtering by enrollment",
    {
      page: z.number().int().positive().optional().describe("Page number"),
      per_page: z.number().int().min(1).max(100).optional().describe("Items per page (max 100)"),
      order: z.enum(["asc", "desc"]).optional().describe("Sort order"),
      orderby: z.string().optional().describe("Sort field (e.g. id, email, name, registered_date)"),
      search: z.string().optional().describe("Search by name or email"),
      enrolled_in: z.string().optional().describe("Comma-separated course/membership IDs to filter by enrollment"),
      enrolled_not_in: z.string().optional().describe("Comma-separated course/membership IDs to exclude"),
    },
    async (params) => {
      const data = await apiGet("/students", params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "get_student",
    "Get details of a specific student",
    {
      id: z.number().int().positive().describe("Student (user) ID"),
    },
    async ({ id }) => {
      const data = await apiGet(`/students/${id}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "create_student",
    "Create a new student account",
    {
      email: z.string().email().describe("Student email address"),
      username: z.string().optional().describe("Username (defaults to email)"),
      password: z.string().optional().describe("Password (auto-generated if omitted)"),
      first_name: z.string().optional().describe("First name"),
      last_name: z.string().optional().describe("Last name"),
    },
    async (params) => {
      const data = await apiPost("/students", params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "update_student",
    "Update an existing student's information",
    {
      id: z.number().int().positive().describe("Student (user) ID"),
      email: z.string().email().optional().describe("Email address"),
      first_name: z.string().optional().describe("First name"),
      last_name: z.string().optional().describe("Last name"),
      password: z.string().optional().describe("New password"),
    },
    async ({ id, ...params }) => {
      const data = await apiPatch(`/students/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "delete_student",
    "Delete a student account",
    {
      id: z.number().int().positive().describe("Student (user) ID"),
      reassign: z.number().int().nonnegative().optional().describe("User ID to reassign content to"),
    },
    async ({ id, reassign }) => {
      const params = reassign !== undefined ? { reassign } : {};
      const data = await apiDelete(`/students/${id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // --- Enrollments ---

  server.tool(
    "list_enrollments",
    "List a student's enrollments in courses and memberships",
    {
      student_id: z.number().int().positive().describe("Student (user) ID"),
      page: z.number().int().positive().optional().describe("Page number"),
      per_page: z.number().int().min(1).max(100).optional().describe("Items per page (max 100)"),
    },
    async ({ student_id, ...params }) => {
      const data = await apiGet(`/students/${student_id}/enrollments`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "enroll_student",
    "Enroll a student in a course or membership",
    {
      student_id: z.number().int().positive().describe("Student (user) ID"),
      post_id: z.number().int().positive().describe("Course or membership ID to enroll in"),
      trigger: z.string().optional().describe("Enrollment trigger (e.g. admin_enroll)"),
    },
    async ({ student_id, ...params }) => {
      const data = await apiPost(`/students/${student_id}/enrollments`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "update_enrollment",
    "Update a student's enrollment status",
    {
      student_id: z.number().int().positive().describe("Student (user) ID"),
      post_id: z.number().int().positive().describe("Course or membership ID"),
      status: z.string().describe("New enrollment status (e.g. enrolled, expired, cancelled)"),
    },
    async ({ student_id, post_id, ...params }) => {
      const data = await apiPatch(`/students/${student_id}/enrollments/${post_id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "unenroll_student",
    "Remove a student's enrollment from a course or membership",
    {
      student_id: z.number().int().positive().describe("Student (user) ID"),
      post_id: z.number().int().positive().describe("Course or membership ID"),
    },
    async ({ student_id, post_id }) => {
      const data = await apiDelete(`/students/${student_id}/enrollments/${post_id}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  // --- Student Progress ---

  server.tool(
    "get_progress",
    "Get a student's progress in a course or lesson",
    {
      student_id: z.number().int().positive().describe("Student (user) ID"),
      post_id: z.number().int().positive().describe("Course or lesson ID"),
    },
    async ({ student_id, post_id }) => {
      const data = await apiGet(`/students/${student_id}/progress/${post_id}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "update_progress",
    "Update a student's progress (e.g. mark lessons complete)",
    {
      student_id: z.number().int().positive().describe("Student (user) ID"),
      post_id: z.number().int().positive().describe("Course or lesson ID"),
      status: z.string().optional().describe("Progress status (e.g. complete, incomplete)"),
    },
    async ({ student_id, post_id, ...params }) => {
      const data = await apiPatch(`/students/${student_id}/progress/${post_id}`, params);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  server.tool(
    "delete_progress",
    "Reset a student's progress for a course or lesson",
    {
      student_id: z.number().int().positive().describe("Student (user) ID"),
      post_id: z.number().int().positive().describe("Course or lesson ID"),
    },
    async ({ student_id, post_id }) => {
      const data = await apiDelete(`/students/${student_id}/progress/${post_id}`);
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}
