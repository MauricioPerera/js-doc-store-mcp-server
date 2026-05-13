# js-doc-store-mcp-server Usage Guide

This document provides detailed usage examples and tutorials for the js-doc-store-mcp-server.

## 🚀 Getting Started

### Prerequisites
- Node.js >= 14
- A running js-doc-store-server instance (local or remote)
- Basic understanding of JSON-RPC 2.0 and MCP concepts

### Installation
```bash
# Clone or copy the repository
git clone <repository-url>
cd js-doc-store-mcp-server

# Install dependencies
npm install
```

### Configuration
Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```
# js-doc-store-server connection
JDS_SERVER_URL=http://localhost:3000

# Authentication (choose one method)
# Method 1: Direct token (obtain from js-doc-store-server login)
# JDS_TOKEN=your_jwt_token_here

# Method 2: Email/password (recommended for development)
JDS_EMAIL=admin@example.com
JDS_PASSWORD=Admin123!

# MCP server port
MCP_PORT=3001
```

### Starting the Server
```bash
npm start
```

You should see output similar to:
```
Successfully logged in to JDS server
MCP Server running on http://localhost:3001
Configured to connect to JDS server at: http://localhost:3000
Authenticated with JDS server
```

## 🔧 Basic Operations Examples

All examples use `curl` to send JSON-RPC 2.0 requests to `http://localhost:3001/mcp`. Adjust the URL and port as needed for your setup.

### 1. Initialize Connection
First step when connecting an MCP client:
```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "initialize",
    "params": {}
  }'
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "result": {
    "protocolVersion": "2024-11-05",
    "capabilities": {
      "tools": {},
      "resources": {}
    },
    "serverInfo": {
      "name": "js-doc-store-mcp-server",
      "version": "1.0.0"
    }
  },
  "id": 1
}
```

### 2. List Available Tools
Discover what operations are available:
```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/list",
    "params": {}
  }'
```

### 3. List Public Tables
Check what tables are publicly accessible (no auth required):
```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 3,
    "method": "tools/call",
    "params": {
      "name": "list_public_tables",
      "arguments": {}
    }
  }'
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\"success\":true,\"tables\":[]}"
      }
    ]
  },
  "id": 3
}
```

## 📚 Intermediate Examples: Working with Data

### Creating a Table for Demonstrations
Let's create a table to work with throughout these examples:
```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 4,
    "method": "tools/call",
    "params": {
      "name": "create_table",
      "arguments": {
        "tableName": "demo_articles",
        "columns": [
          { "name": "title", "type": "text", "required": true },
          { "name": "content", "type": "text" },
          { "name": "author", "type": "text" },
          { "name": "publishedDate", "type": "date" },
          { "name": "tags", "type": "text" },
          { "name": "views", "type": "number", "default": 0 },
          { "name": "status", "type": "text", "default": "draft" }
        ]
      }
    }
  }'
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\"success\":true,\"message\":\"Table 'demo_articles' created successfully\"}"
      }
    ]
  },
  "id": 4
}
```

### Inserting Documents
Add some sample articles:
```bash
# Insert first article
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 5,
    "method": "tools/call",
    "params": {
      "name": "insert_document",
      "arguments": {
        "tableName": "demo_articles",
        "data": {
          "title": "Introduction to MCP",
          "content": "Model Context Protocol (MCP) is a new standard for connecting AI agents to data sources...",
          "author": "Alice Developer",
          "publishedDate": "2024-01-15",
          "tags": "mcp,ai,protocol",
          "views": 1250,
          "status": "published"
        }
      }
    }
  }'
```

```bash
# Insert second article
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 6,
    "method": "tools/call",
    "params": {
      "name": "insert_document",
      "arguments": {
        "tableName": "demo_articles",
        "data": {
          "title": "Advanced Vector Search Techniques",
          "content": "Learn how to optimize vector search performance with quantization and hybrid search...",
          "author": "Bob Engineer",
          "publishedDate": "2024-01-20",
          "tags": "vector,search,optimization",
          "views": 890,
          "status": "published"
        }
      }
    }
  }'
```

```bash
# Insert a draft article
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 7,
    "method": "tools/call",
    "params": {
      "name": "insert_document",
      "arguments": {
        "tableName": "demo_articles",
        "data": {
          "title": "Future of AI Integration",
          "content": "Exploring upcoming trends in AI-assisted development...",
          "author": "Charlie Architect",
          "publishedDate": "2024-02-01",
          "tags": "ai,future,trends",
          "views": 0,
          "status": "draft"
        }
      }
    }
  }'
```

Each insert should return:
```json
{
  "jsonrpc": "2.0",
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\"success\":true,\"id\":\"<generated-id>\",\"message\":\"Document inserted successfully\"}"
      }
    ]
  },
  "id": <request-id>
}
```

### Querying Documents
Retrieve published articles:
```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 8,
    "method": "tools/call",
    "params": {
      "name": "query_table",
      "arguments": {
        "tableName": "demo_articles",
        "filter": { "status": "published" },
        "limit": 10,
        "sort": { "views": -1 }
      }
    }
  }'
```

**Response (simplified):**
```json
{
  "jsonrpc": "2.0",
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\"success\":true,\"data\":[{\"_id\":\"<id1>\",\"title\":\"Introduction to MCP\",\"author\":\"Alice Developer\",\"views\":1250,\"status\":\"published\",...},{\"_id\":\"<id2>\",\"title\":\"Advanced Vector Search Techniques\",\"author\":\"Bob Engineer\",\"views\":890,\"status\":\"published\",...}]}"
      }
    ]
  },
  "id": 8
}
```

Search by tags (using regex):
```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 9,
    "method": "tools/call",
    "params": {
      "name": "query_table",
      "arguments": {
        "tableName": "demo_articles",
        "filter": { "tags": { "$regex": "mcp|ai", "$options": "i" } },
        "limit": 5
      }
    }
  }'
```

### Updating Documents
Publish the draft article:
```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 10,
    "method": "tools/call",
    "params": {
      "name": "update_document",
      "arguments": {
        "tableName": "demo_articles",
        "filter": { "title": "Future of AI Integration" },
        "update": { "$set": { "status": "published" } }
      }
    }
  }'
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\"success\":true,\"count\":1,\"message\":\"1 documents updated\"}"
      }
    ]
  },
  "id": 10
}
```

Increment view count for an article:
```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 11,
    "method": "tools/call",
    "params": {
      "name": "update_document",
      "arguments": {
        "tableName": "demo_articles",
        "filter": { "title": "Introduction to MCP" },
        "update": { "$inc": { "views": 1 } }
      }
    }
  }'
```

### Removing Documents
Remove outdated content (example):
```bash
# First, let's insert something to remove
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 12,
    "method": "tools/call",
    "params": {
      "name": "insert_document",
      "arguments": {
        "tableName": "demo_articles",
        "data": {
          "title": "Outdated Technology",
          "content": "This technology is no longer relevant...",
          "author": "Historian",
          "publishedDate": "2020-01-01",
          "tags": "obsolete",
          "views": 10,
          "status": "archived"
        }
      }
    }
  }'
```

Then remove it:
```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 13,
    "method": "tools/call",
    "params": {
      "name": "remove_document",
      "arguments": {
        "tableName": "demo_articles",
        "filter": { "tags": "obsolete" }
      }
    }
  }'
```

**Response:**
```json
{
  "jsonrpc": "2.0",
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\"success\":true,\"count\":1,\"message\":\"1 documents removed\"}"
      }
    ]
  },
  "id": 13
}
```

## 🏗️ Advanced Examples

### Complex Queries with Multiple Conditions
Find articles with high views or recent publication:
```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 14,
    "method": "tools/call",
    "params": {
      "name": "query_table",
      "arguments": {
        "tableName": "demo_articles",
        "filter": {
          "$or": [
            { "views": { "$gt": 1000 } },
            { "publishedDate": { "$gte": "2024-01-18" } }
          ]
        },
        "limit": 10,
        "sort": { "publishedDate": -1 }
      }
    }
  }'
```

### Updating Multiple Fields
Update an article with multiple changes:
```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 15,
    "method": "tools/call",
    "params": {
      "name": "update_document",
      "arguments": {
        "tableName": "demo_articles",
        "filter": { "title": "Introduction to MCP" },
        "update": {
          "$set": {
            "views": 1500,
            "lastUpdated": { "$date": {} },
            "status": "featured"
          },
          "$currentDate": { "lastModified": true }
        }
      }
    }
  }'
```

### Bulk Operations Pattern
While the MCP server doesn't have native bulk operations, you can implement patterns like:

**Find all drafts and publish them:**
1. Query for drafts: `query_table` with filter `{ status: "draft" }`
2. For each result, call `update_document` to set status to "published"

**Archive old articles:**
1. Query articles older than 1 year: `query_table` with filter `{ publishedDate: { $lt: "2023-01-01" } }`
2. For each result, call `update_document` to set status to "archived"

## 🔐 Authentication Examples

### Using Direct Token
If you have a JWT token from js-doc-store-server:
1. Set in `.env`: `JDS_TOKEN=your_token_here`
2. Start server: `npm start`
3. All authenticated tools will work automatically

### Using Email/Password Login
1. Set in `.env`: 
   ```
   JDS_EMAIL=your-email@example.com
   JDS_PASSWORD=your-password
   ```
2. Start server: `npm start`
3. Server will automatically log in and obtain token
4. Check logs for: "Successfully logged in to JDS server"

### Public-Only Mode
If no credentials are provided:
1. Leave `JDS_TOKEN`, `JDS_EMAIL`, and `JDS_PASSWORD` empty in `.env`
2. Start server: `npm start`
3. You'll see: "Running in public-only mode (no authentication)"
4. Only `list_public_tables` will work; other tools will return auth errors

## 🐳 Docker Usage

### Building the Image
```bash
docker build -t js-doc-store-mcp-server .
```

### Running the Container
```bash
docker run -d \
  -p 3001:3001 \
  -e JDS_SERVER_URL=http://host.docker.internal:3000 \
  -e JDS_EMAIL=admin@example.com \
  -e JDS_PASSWORD=Admin123! \
  --name js-doc-store-mcp \
  js-doc-store-mcp-server
```

> **Note**: For Docker on Windows/Mac accessing host localhost, use `host.docker.internal`. On Linux, use the host's IP address or `172.17.0.1` for the default bridge gateway.

### Using Docker Compose
Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  mcp-server:
    build: .
    ports:
      - "3001:3001"
    environment:
      - JDS_SERVER_URL=http://host.docker.internal:3000
      - JDS_EMAIL=admin@example.com
      - JDS_PASSWORD=Admin123!
    restart: unless-stopped
```

Then run:
```bash
docker-compose up -d
```

## 🔧 Troubleshooting

### Connection Issues
**Error**: "Failed to login to JDS server: Error: Request failed with status code 401"
- **Cause**: Invalid credentials or js-doc-store-server not accessible
- **Solution**: 
  1. Verify `JDS_SERVER_URL` is correct
  2. Check that js-doc-store-server is running at that URL
  3. Validate email/password credentials
  4. Test connection: `curl http://your-jds-url/public/tables`

**Error**: "No response from JDS server"
- **Cause**: Network connectivity issue or server down
- **Solution**:
  1. Check network connection to JDS server
  2. Verify firewall rules allow the connection
  3. Test with: `curl -v http://your-jds-url/public/tables`

### MCP Protocol Issues
**Error**: "Invalid JSON-RPC version"
- **Cause**: Missing or incorrect `jsonrpc` field
- **Solution**: Ensure all requests include `"jsonrpc": "2.0"`

**Error**: "Method not found: <method-name>"
- **Cause**: Trying to call a non-existent method
- **Solution**: Use `tools/list` to see available methods

**Error**: "Unknown tool: <tool-name>"
- **Cause**: Tool name incorrect in `tools/call`
- **Solution**: Check spelling and case; use exact tool names from `tools/list`

### Data Operation Issues
**Error**: "JDS server error: 400 - tableName is required"
- **Cause**: Missing required parameter
- **Solution**: Check tool documentation for required parameters

**Error**: "JDS server error: 400 - Invalid filter format"
- **Cause**: Malformed query filter
- **Solution**: Use valid MongoDB-style query syntax (js-doc-store uses similar format)

**Error**: Attempting to remove all documents
- **Cause**: Empty filter `{}` in `remove_document`
- **Solution**: Always specify a filter unless you intentionally want to delete everything
- **Prevention**: Consider adding a safety check in your application code

## 📈 Performance Tips

### Query Optimization
1. **Use indexes**: Ensure your js-doc-store-server has appropriate indexes for frequent query fields
2. **Limit results**: Always use `limit` parameter unless you need all documents
3. **Selective filters**: Make filters as specific as possible to reduce scanned documents

### Update/Remove Best Practices
1. **Test filters first**: Run equivalent `query_table` with same filter to see what will be affected
2. **Use transactions**: For critical operations, consider doing them in batches with verification
3. **Backup**: Always have a backup strategy for production data

### Connection Management
1. **Reuse connections**: The MCP server maintains a single authenticated connection
2. **Token expiration**: If using long-running processes, monitor for 401 errors and restart
3. **Health checks**: Use `/health` endpoint to monitor MCP server status

## 🔄 Integration Patterns

### With Claude Code or Other MCP Clients
1. Configure client to connect to `http://localhost:3001/mcp`
2. Client will automatically call `initialize` and `tools/list`
3. Available tools appear in the client's interface
4. Use natural language to invoke tools (client handles JSON-RPC formatting)

### As a Microservice
1. Deploy behind API gateway or load balancer
2. Use reverse proxy (nginx, traefik) for TLS termination
3. Scale horizontally (stateless design)
4. Monitor with standard Node.js PM2 or process managers

### Event-Driven Architecture
1. Use MCP server to respond to events from other systems
2. Combine with message queues (RabbitMQ, Apache Kafka) for async processing
3. Implement webhook pattern: external system → MCP server → js-doc-store-server

## 📋 Complete Example Workflow

Here's a complete example of creating a knowledge base article workflow:

### 1. Create Category Table
```bash
# Create categories table
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 100,
    "method": "tools/call",
    "params": {
      "name": "create_table",
      "arguments": {
        "tableName": "article_categories",
        "columns": [
          { "name": "name", "type": "text", "required": true },
          { "name": "description", "type": "text" },
          { "name": "slug", "type": "text", "required": true, "unique": true }
        ]
      }
    }
  }'
```

### 2. Insert Categories
```bash
# Insert some categories
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 101,
    "method": "tools/call",
    "params": {
      "name": "insert_document",
      "arguments": {
        "tableName": "article_categories",
        "data": { "name": "Artificial Intelligence", "slug": "ai", "description": "Articles about AI and machine learning" }
      }
    }
  }'

curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 102,
    "method": "tools/call",
    "params": {
      "name": "insert_document",
      "arguments": {
        "tableName": "article_categories",
        "data": { "name": "Web Development", "slug": "webdev", "description": "Frontend and backend web development" }
      }
    }
  }'
```

### 3. Create Articles Table with Category Reference
```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 103,
    "method": "tools/call",
    "params": {
      "name": "create_table",
      "arguments": {
        "tableName": "knowledge_base",
        "columns": [
          { "name": "title", "type": "text", "required": true },
          { "name": "content", "type": "text" },
          { "name": "categoryId", "type": "text" }, // References article_categories._id
          { "name": "author", "type": "text" },
          { "name": "publishedDate", "type": "date" },
          { "name": "tags", "type": "text" },
          { "name": "views", "type": "number", "default": 0 },
          { "name": "status", "type": "text", "default": "draft" },
          { "name": "featured", "type": "boolean", "default": false }
        ]
      }
    }
  }'
```

### 4. Publish an Article
```bash
# First get a category ID (simplified - in reality you'd query first)
# Then insert article
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 104,
    "method": "tools/call",
    "params": {
      "name": "insert_document",
      "arguments": {
        "tableName": "knowledge_base",
        "data": {
          "title": "Understanding Transformers in NLP",
          "content": "Transformer architectures have revolutionized natural language processing...",
          "categoryId": "ai-category-id-from-previous-step",
          "author": "Dr. NLP Expert",
          "publishedDate": "2024-01-25",
          "tags": "nlp,transformers,deep-learning",
          "views": 0,
          "status": "draft",
          "featured": true
        }
      }
    }
  }'

# Then publish it
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 105,
    "method": "tools/call",
    "params": {
      "name": "update_document",
      "arguments": {
        "tableName": "knowledge_base",
        "filter": { "title": "Understanding Transformers in NLP" },
        "update": { "$set": { "status": "published" } }
      }
    }
  }'
```

### 5. Query Published Articles
```bash
curl -X POST http://localhost:3001/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 106,
    "method": "tools/call",
    "params": {
      "name": "query_table",
      "arguments": {
        "tableName": "knowledge_base",
        "filter": { "status": "published", "featured": true },
        "limit": 10,
        "sort": { "publishedDate": -1 },
        "projection": { "title": 1, "author": 1, "publishedDate": 1, "views": 1 }
      }
    }
  }'
```

## 📄 Appendix: JSON-RPC 2.0 Specification Details

### Request Object Properties
- `jsonrpc`: STRING - Must be exactly "2.0"
- `method`: STRING - Name of the method to be invoked
- `params`: ARRAY or OBJECT - Parameters to pass to the method
- `id`: STRING, NUMBER, or NULL - Request identifier (must be same in response)

### Response Object Properties
- `jsonrpc`: STRING - Must be exactly "2.0"
- `result`: ANY - Returned data (absent if error occurred)
- `error`: OBJECT - Error object (absent if no error occurred)
- `id`: STRING, NUMBER, or NULL - Must match request id

### Error Object Properties
- `code`: NUMBER - Error code indicating error type
- `message`: STRING - Short description of error
- `data`: ANY - Optional additional error information

### Standard Error Codes
- `-32700`: Parse error (Invalid JSON)
- `-32600`: Invalid Request (missing method, invalid params, etc.)
- `-32601`: Method not found
- `-32602`: Invalid params
- `-32603`: Internal error
- `-32000 to -32099`: Server error (reserved for implementation-defined errors)

## 📚 Resources

- [MCP Specification 2024-11-05](https://modelcontextprotocol.io/spec)
- [JSON-RPC 2.0 Specification](https://www.jsonrpc.org/specification)
- [js-doc-store-server Documentation](../js-doc-store-server/README.md)
- [js-doc-store-server API Reference](../js-doc-store-server/API.md)

--- 
*Last updated: $(date)*