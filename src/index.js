#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { initializeApiClient } from "./auth.js";
import { registerCourseTools } from "./tools/courses.js";
import { registerMembershipTools } from "./tools/memberships.js";
import { registerAccessPlanTools } from "./tools/access-plans.js";
import { registerStudentTools } from "./tools/students.js";
import { registerPageTools } from "./tools/pages.js";
import { registerSiteResources } from "./tools/site.js";

async function main() {
  initializeApiClient();

  const server = new McpServer({
    name: "LifterLMS MCP",
    version: "1.0.0",
  });

  registerCourseTools(server);
  registerMembershipTools(server);
  registerAccessPlanTools(server);
  registerStudentTools(server);
  registerPageTools(server);
  registerSiteResources(server);

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Fatal:", error.message);
  process.exit(1);
});
