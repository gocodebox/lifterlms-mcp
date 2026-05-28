# LifterLMS MCP Server

## Problem

AI assistants (Claude, ChatGPT, Cursor, etc.) can't interact with LifterLMS sites directly. Building courses, managing enrollments, and querying student progress all require manual admin panel work or raw REST API calls. An MCP server would let any MCP-compatible AI client CRUD on LifterLMS resources conversationally.

## Appetite

Small batch — 1-2 days. The LifterLMS REST API (`llms/v1`) already does the heavy lifting. This is a translation layer, not new functionality.

## Solution

A **standalone Node.js MCP server** using stdio transport that wraps the LifterLMS REST API. Same architecture as [Elementor-MCP](https://github.com/aguaitech/Elementor-MCP) — no WordPress plugin required.

### Architecture

```
MCP Client (Claude Desktop / Cursor / ChatGPT / etc.)
    │  stdio (JSON-RPC)
    ▼
Node.js MCP Server (lifterlms-mcp)
    │  @modelcontextprotocol/sdk
    │  Zod validation
    │
    │  HTTP (axios + Basic Auth)
    ▼
WordPress REST API (/wp-json/llms/v1/*)
    ▼
LifterLMS Plugin
```

### Auth

WordPress Application Passwords over HTTP Basic Auth. Three env vars:

- `WP_URL` — WordPress site URL (e.g. `https://mysite.com`)
- `WP_APP_USER` — WordPress admin username
- `WP_APP_PASSWORD` — Application Password (Settings → Application Passwords)

No MCP-level auth — security relies on the WP Application Password's capabilities.

### Tools

Organized by resource. Each tool maps to one LifterLMS REST API call.

#### Courses
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `list_courses` | GET | `/llms/v1/courses` | List courses with pagination, search, ordering |
| `get_course` | GET | `/llms/v1/courses/{id}` | Get course details |
| `create_course` | POST | `/llms/v1/courses` | Create a new course |
| `update_course` | PATCH | `/llms/v1/courses/{id}` | Update course properties |
| `delete_course` | DELETE | `/llms/v1/courses/{id}` | Delete a course |
| `get_course_content` | GET | `/llms/v1/courses/{id}/content` | Get course structure (sections + lessons) |
| `get_course_enrollments` | GET | `/llms/v1/courses/{id}/enrollments` | List students enrolled in a course |

#### Sections
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `list_sections` | GET | `/llms/v1/sections` | List sections |
| `get_section` | GET | `/llms/v1/sections/{id}` | Get section details |
| `create_section` | POST | `/llms/v1/sections` | Create a section in a course |
| `update_section` | PATCH | `/llms/v1/sections/{id}` | Update section properties |
| `delete_section` | DELETE | `/llms/v1/sections/{id}` | Delete a section |

#### Lessons
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `list_lessons` | GET | `/llms/v1/lessons` | List lessons |
| `get_lesson` | GET | `/llms/v1/lessons/{id}` | Get lesson details |
| `create_lesson` | POST | `/llms/v1/lessons` | Create a lesson in a section |
| `update_lesson` | PATCH | `/llms/v1/lessons/{id}` | Update lesson content/settings |
| `delete_lesson` | DELETE | `/llms/v1/lessons/{id}` | Delete a lesson |

#### Memberships
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `list_memberships` | GET | `/llms/v1/memberships` | List memberships |
| `get_membership` | GET | `/llms/v1/memberships/{id}` | Get membership details |
| `create_membership` | POST | `/llms/v1/memberships` | Create a membership |
| `update_membership` | PATCH | `/llms/v1/memberships/{id}` | Update membership |
| `delete_membership` | DELETE | `/llms/v1/memberships/{id}` | Delete a membership |

#### Access Plans (Pricing)
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `list_access_plans` | GET | `/llms/v1/access-plans` | List access plans |
| `get_access_plan` | GET | `/llms/v1/access-plans/{id}` | Get plan details |
| `create_access_plan` | POST | `/llms/v1/access-plans` | Create a pricing plan |
| `update_access_plan` | PATCH | `/llms/v1/access-plans/{id}` | Update plan pricing/settings |
| `delete_access_plan` | DELETE | `/llms/v1/access-plans/{id}` | Delete a plan |

#### Students
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `list_students` | GET | `/llms/v1/students` | List students (filter by enrollment) |
| `get_student` | GET | `/llms/v1/students/{id}` | Get student details |
| `create_student` | POST | `/llms/v1/students` | Create a student account |
| `update_student` | PATCH | `/llms/v1/students/{id}` | Update student info |
| `delete_student` | DELETE | `/llms/v1/students/{id}` | Delete a student |

#### Enrollments
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `list_enrollments` | GET | `/llms/v1/students/{id}/enrollments` | List a student's enrollments |
| `enroll_student` | POST | `/llms/v1/students/{id}/enrollments` | Enroll a student in a course/membership |
| `update_enrollment` | PATCH | `/llms/v1/students/{id}/enrollments/{post_id}` | Update enrollment status |
| `unenroll_student` | DELETE | `/llms/v1/students/{id}/enrollments/{post_id}` | Remove enrollment |

#### Student Progress
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `get_progress` | GET | `/llms/v1/students/{id}/progress/{post_id}` | Get student's progress in a course/lesson |
| `update_progress` | PATCH | `/llms/v1/students/{id}/progress/{post_id}` | Mark lessons complete, update progress |
| `delete_progress` | DELETE | `/llms/v1/students/{id}/progress/{post_id}` | Reset progress |

#### Pages (WordPress, not LifterLMS)
| Tool | Method | Endpoint | Description |
|------|--------|----------|-------------|
| `list_pages` | GET | `/wp/v2/pages` | List WordPress pages (handbook pages, landing pages, etc.) |
| `get_page` | GET | `/wp/v2/pages/{id}` | Get page details, with `context=edit` for raw block markup |
| `create_page` | POST | `/wp/v2/pages` | Create a new page (Gutenberg block markup or HTML) |
| `update_page` | PATCH | `/wp/v2/pages/{id}` | Update title, content, slug, status, parent |
| `delete_page` | DELETE | `/wp/v2/pages/{id}` | Trash a page (`force=true` for permanent deletion) |

**Total: 44 tools** covering the full LifterLMS content and enrollment lifecycle, plus generic WordPress page CRUD for handbook-style content.

### Resources (Read-Only Context)

MCP resources give the AI passive context without requiring a tool call.

| Resource | URI | Description |
|----------|-----|-------------|
| `site-info` | `lifterlms://site/info` | Site URL, LifterLMS version, active integrations |
| `course-catalog` | `lifterlms://courses/catalog` | Summary of all courses (id, title, status, enrollment count) |
| `membership-catalog` | `lifterlms://memberships/catalog` | Summary of all memberships |

### File Structure

```
lifterlms-mcp/
├── PLAN.md
├── README.md
├── package.json
├── smithery.yaml          # Smithery.ai deployment config
├── Dockerfile
├── src/
│   ├── index.js           # MCP server setup, tool registration, stdio transport
│   ├── auth.js            # Axios client with WP Application Password auth
│   ├── tools/
│   │   ├── courses.js     # Course + section + lesson tools
│   │   ├── memberships.js # Membership tools
│   │   ├── access-plans.js
│   │   ├── students.js    # Student + enrollment + progress tools
│   │   └── site.js        # Site info resource
│   └── lib/
│       └── wp-api.js      # Generic WP REST API helper (GET/POST/PATCH/DELETE)
└── test/
    ├── .test.env.template
    └── test-courses.js
```

### Configuration (Claude Desktop example)

```json
{
  "mcpServers": {
    "lifterlms": {
      "command": "npx",
      "args": ["-y", "@gocodebox/lifterlms-mcp"],
      "env": {
        "WP_URL": "https://mysite.com",
        "WP_APP_USER": "admin",
        "WP_APP_PASSWORD": "xxxx xxxx xxxx xxxx xxxx xxxx"
      }
    }
  }
}
```

## Rabbit Holes

- **Quiz API** — LifterLMS quizzes use a custom data structure (questions, choices, correct answers). The REST API doesn't have a dedicated quiz endpoint in `llms/v1`. Could add quiz support later via the `wp/v2/llms_quiz` post type endpoint, but the schema is complex. Ship without it, add in v2.
- **Achievements/Certificates** — Nice to have but not core. Skip for v1.
- **Bulk operations** — Creating an entire course with sections, lessons, and plans in one call. Tempting but complex. Let the AI make sequential calls — it's good at that.
- **SSE transport** — Some MCP clients support HTTP+SSE instead of stdio. Stick with stdio for v1 (simpler, more compatible). Add SSE later if needed.
- **Webhooks** — LifterLMS has a webhook API. Could register webhooks to push events to the AI. Out of scope for v1.

## No Gos

- **No WordPress plugin component.** This is a standalone Node.js server. The WP site just needs LifterLMS + Application Passwords (both standard).
- **No custom PHP endpoints.** Everything goes through the existing `llms/v1` REST API. If the API can't do it, we don't do it.
- **No credential storage.** Env vars only. No config files with passwords.
- **No write operations without explicit tool calls.** The AI must call a tool to modify anything — no implicit side effects from resources.

## Dependencies

- `@modelcontextprotocol/sdk` — MCP server SDK
- `axios` — HTTP client for WP REST API
- `zod` — Input validation for tool parameters

## Prerequisites

- WordPress site with LifterLMS plugin active
- LifterLMS REST API enabled (on by default)
- WordPress Application Password for an admin user
- Node.js 18+

## Publishing

- npm package: `@gocodebox/lifterlms-mcp`
- Smithery.ai listing for one-click install
- GitHub: `gocodebox/lifterlms-mcp`
