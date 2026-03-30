/**
 * Basic smoke test — verifies the API client can connect and list courses.
 *
 * Usage:
 *   cp test/.test.env.template test/.test.env
 *   # Fill in your WP credentials
 *   source test/.test.env && node test/test-courses.js
 */

import { initializeApiClient } from "../src/auth.js";
import { apiGet } from "../src/lib/wp-api.js";

async function run() {
  initializeApiClient();

  console.log("Testing: list courses...");
  const courses = await apiGet("/courses", { per_page: 5 });
  console.log(`Found ${Array.isArray(courses) ? courses.length : 0} courses`);

  if (Array.isArray(courses) && courses.length > 0) {
    const first = courses[0];
    console.log(`First course: [${first.id}] ${first.title?.rendered || first.title}`);

    console.log("\nTesting: get course content...");
    const content = await apiGet(`/courses/${first.id}/content`);
    console.log(`Course has ${Array.isArray(content) ? content.length : 0} sections`);
  }

  console.log("\nAll tests passed.");
}

run().catch((err) => {
  console.error("Test failed:", err.message);
  process.exit(1);
});
