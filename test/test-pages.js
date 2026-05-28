/**
 * Smoke test — verifies the wp_pages tool family against a live WordPress site.
 *
 * Usage:
 *   cp test/.test.env.template test/.test.env
 *   # Fill in your WP credentials
 *   source test/.test.env && node test/test-pages.js
 *
 * Read-only by default. Set TEST_WRITE=1 to exercise create/update/delete
 * against a throwaway page.
 */

import { initializeApiClient } from "../src/auth.js";
import { wpGet, wpPost, wpPatch, wpDelete } from "../src/lib/wp-api.js";

async function run() {
  initializeApiClient();

  console.log("Testing: list pages (top-level)...");
  const pages = await wpGet("/wp/v2/pages", { per_page: 5, parent: 0 });
  console.log(`Found ${Array.isArray(pages) ? pages.length : 0} top-level pages`);

  if (Array.isArray(pages) && pages.length > 0) {
    const first = pages[0];
    console.log(`First page: [${first.id}] ${first.title?.rendered || first.title}`);

    console.log("\nTesting: get page (context=edit)...");
    const edit = await wpGet(`/wp/v2/pages/${first.id}`, { context: "edit" });
    const raw = edit.content?.raw || "";
    console.log(`Got page with ${raw.split(/\s+/).length} content words (raw block markup)`);
  }

  if (process.env.TEST_WRITE === "1") {
    console.log("\nTesting: create + update + delete (throwaway page)...");
    const created = await wpPost("/wp/v2/pages", {
      title: "MCP wp_pages smoke test (delete me)",
      slug: `mcp-wp-pages-test-${Date.now()}`,
      status: "draft",
      content: "<!-- wp:paragraph --><p>Test page.</p><!-- /wp:paragraph -->",
    });
    console.log(`  created id=${created.id}`);

    const updated = await wpPatch(`/wp/v2/pages/${created.id}`, {
      content: "<!-- wp:paragraph --><p>Updated test page.</p><!-- /wp:paragraph -->",
    });
    console.log(`  updated content (${updated.content?.raw?.length || 0} bytes raw)`);

    const deleted = await wpDelete(`/wp/v2/pages/${created.id}`, { force: true });
    console.log(`  deleted: ${deleted.deleted ? "ok" : JSON.stringify(deleted).slice(0, 80)}`);
  } else {
    console.log("\n(Skipping write tests. Set TEST_WRITE=1 to exercise create/update/delete.)");
  }

  console.log("\nAll tests passed.");
}

run().catch((err) => {
  console.error("Test failed:", err.message);
  process.exit(1);
});
