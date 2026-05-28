import { apiGet, wpGet } from "../lib/wp-api.js";

export function registerSiteResources(server) {
  server.resource(
    "site-info",
    "lifterlms://site/info",
    "WordPress site identity: name, description, URL, home URL, and timezone",
    async () => {
      const info = await wpGet("/");
      return {
        contents: [
          {
            uri: "lifterlms://site/info",
            mimeType: "application/json",
            text: JSON.stringify(
              {
                name: info.name,
                description: info.description,
                url: info.url,
                home: info.home,
                gmt_offset: info.gmt_offset,
                timezone_string: info.timezone_string,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  server.resource(
    "course-catalog",
    "lifterlms://courses/catalog",
    "Summary of all LifterLMS courses (id, title, status)",
    async () => {
      const courses = await apiGet("/courses", { per_page: 100 });
      const summary = (Array.isArray(courses) ? courses : []).map((c) => ({
        id: c.id,
        title: c.title?.rendered || c.title,
        status: c.status,
        permalink: c.permalink,
      }));
      return {
        contents: [
          {
            uri: "lifterlms://courses/catalog",
            mimeType: "application/json",
            text: JSON.stringify(summary, null, 2),
          },
        ],
      };
    }
  );

  server.resource(
    "membership-catalog",
    "lifterlms://memberships/catalog",
    "Summary of all LifterLMS memberships (id, title, status)",
    async () => {
      const memberships = await apiGet("/memberships", { per_page: 100 });
      const summary = (Array.isArray(memberships) ? memberships : []).map((m) => ({
        id: m.id,
        title: m.title?.rendered || m.title,
        status: m.status,
        permalink: m.permalink,
      }));
      return {
        contents: [
          {
            uri: "lifterlms://memberships/catalog",
            mimeType: "application/json",
            text: JSON.stringify(summary, null, 2),
          },
        ],
      };
    }
  );
}
