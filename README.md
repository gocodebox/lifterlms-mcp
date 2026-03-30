# LifterLMS MCP Server

An [MCP (Model Context Protocol)](https://modelcontextprotocol.io) server that connects AI assistants to your LifterLMS site. Manage courses, lessons, memberships, enrollments, and student progress through natural conversation.

Works with **Claude Desktop**, **Cursor**, **Claude Code**, and any MCP-compatible client.

## Quick Start

### 1. Create a WordPress Application Password

In your WordPress admin: **Users → Your Profile → Application Passwords**

Enter a name (e.g. "MCP Server") and click **Add New Application Password**. Copy the password.

### 2. Configure Your MCP Client

**Claude Desktop** (`~/Library/Application Support/Claude/claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "lifterlms": {
      "command": "npx",
      "args": ["-y", "@gocodebox/lifterlms-mcp"],
      "env": {
        "WP_URL": "https://your-site.com",
        "WP_APP_USER": "your-username",
        "WP_APP_PASSWORD": "xxxx xxxx xxxx xxxx xxxx xxxx"
      }
    }
  }
}
```

**Claude Code**:

```json
{
  "mcpServers": {
    "lifterlms": {
      "command": "npx",
      "args": ["-y", "@gocodebox/lifterlms-mcp"],
      "env": {
        "WP_URL": "https://your-site.com",
        "WP_APP_USER": "your-username",
        "WP_APP_PASSWORD": "xxxx xxxx xxxx xxxx xxxx xxxx"
      }
    }
  }
}
```

### 3. Start Using It

Ask your AI assistant things like:

- "List all my courses"
- "Create a new course called 'Introduction to Python' with 3 sections"
- "Enroll student #42 in course #15"
- "Show me the progress for all students in the JavaScript course"
- "Create a $49/month access plan for the Photography membership"

## Tools

### Courses (7 tools)
| Tool | Description |
|------|-------------|
| `list_courses` | List courses with search, filtering, and pagination |
| `get_course` | Get course details by ID |
| `create_course` | Create a new course |
| `update_course` | Update course title, content, status, visibility |
| `delete_course` | Delete a course |
| `get_course_content` | Get full course structure (sections + lessons) |
| `get_course_enrollments` | List enrolled students |

### Sections (5 tools)
| Tool | Description |
|------|-------------|
| `list_sections` | List sections, filter by course |
| `get_section` | Get section details |
| `create_section` | Create a section in a course |
| `update_section` | Update section title or order |
| `delete_section` | Delete a section |

### Lessons (5 tools)
| Tool | Description |
|------|-------------|
| `list_lessons` | List lessons, filter by section |
| `get_lesson` | Get lesson details |
| `create_lesson` | Create a lesson with content, drip settings, points |
| `update_lesson` | Update lesson properties |
| `delete_lesson` | Delete a lesson |

### Memberships (5 tools)
| Tool | Description |
|------|-------------|
| `list_memberships` | List memberships |
| `get_membership` | Get membership details |
| `create_membership` | Create a membership |
| `update_membership` | Update membership properties |
| `delete_membership` | Delete a membership |

### Access Plans (5 tools)
| Tool | Description |
|------|-------------|
| `list_access_plans` | List pricing plans |
| `get_access_plan` | Get plan details |
| `create_access_plan` | Create one-time or recurring pricing |
| `update_access_plan` | Update plan pricing or settings |
| `delete_access_plan` | Delete a plan |

### Students (5 tools)
| Tool | Description |
|------|-------------|
| `list_students` | List students, filter by enrollment |
| `get_student` | Get student details |
| `create_student` | Create a student account |
| `update_student` | Update student info |
| `delete_student` | Delete a student |

### Enrollments (4 tools)
| Tool | Description |
|------|-------------|
| `list_enrollments` | List a student's enrollments |
| `enroll_student` | Enroll in a course or membership |
| `update_enrollment` | Update enrollment status |
| `unenroll_student` | Remove enrollment |

### Student Progress (3 tools)
| Tool | Description |
|------|-------------|
| `get_progress` | Get progress in a course/lesson |
| `update_progress` | Mark lessons complete |
| `delete_progress` | Reset progress |

## Resources

The server also provides read-only MCP resources for passive context:

| Resource | URI | Description |
|----------|-----|-------------|
| Site Info | `lifterlms://site/info` | Site name, URL, timezone |
| Course Catalog | `lifterlms://courses/catalog` | Summary of all courses |
| Membership Catalog | `lifterlms://memberships/catalog` | Summary of all memberships |

## Requirements

- **Node.js 18+**
- **WordPress** with [LifterLMS](https://lifterlms.com) active
- **Application Passwords** enabled (default in WordPress 5.6+)
- An admin user with LifterLMS management capabilities

## Development

```bash
git clone https://github.com/gocodebox/lifterlms-mcp.git
cd lifterlms-mcp
npm install

# Test against a live site
cp test/.test.env.template test/.test.env
# Edit test/.test.env with your credentials
source test/.test.env && node test/test-courses.js

# Run the server locally (stdio)
WP_URL=https://your-site.com WP_APP_USER=admin WP_APP_PASSWORD="xxxx xxxx" node src/index.js
```

## Architecture

```
MCP Client (Claude / Cursor / etc.)
    │  stdio (JSON-RPC)
    ▼
lifterlms-mcp (Node.js)
    │  axios + Basic Auth
    ▼
WordPress REST API (/wp-json/llms/v1/*)
    ▼
LifterLMS Plugin
```

The server is a thin translation layer. Every tool maps to one LifterLMS REST API call. No custom PHP, no WordPress plugin — just the standard `llms/v1` API that ships with LifterLMS.

## License

GPL-3.0-or-later
