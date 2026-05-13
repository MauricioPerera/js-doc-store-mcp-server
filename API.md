# js-doc-store-mcp-server API Reference

This document provides detailed information about the MCP (Model Context Protocol) interface exposed by the js-doc-store-mcp-server.

## 📋 MCP Protocol Overview

The server implements the MCP 2024-11-05 standard using JSON-RPC 2.0 over HTTP. All requests should be sent to the `/mcp` endpoint with `Content-Type: application/json`.

### Request Format
```json
{
  "jsonrpc": "2.0",
  "id": "<request-id>",
  "method": "<method-name>",
  "params": <method-parameters>
}
```

### Response Format
#### Success
```json
{
  "jsonrpc": "2.0",
  "result": <result-data>,
  "id": "<request-id>"
}
```

#### Error
```json
{
  "jsonrpc": "2.0",
  "error": {
    "code": <error-code>,
    "message": "<error-message>"
  },
  "id": "<request-id>"
}
```

## 🔧 Available Methods

### `initialize`
Performs the MCP initialization handshake.

**Parameters:** None

**Result:**
```json
{
  "protocolVersion": "2024-11-05",
  "capabilities": {
    "tools": {},
    "resources": {}
  },
  "serverInfo": {
    "name": "js-doc-store-mcp-server",
    "version": "1.0.0"
  }
}
```

### `tools/list`
Lists all available tools.

**Parameters:** None

**Result:**
```json
{
  "tools": [
    {
      "name": "string",
      "description": "string",
      "inputSchema": {
        "type": "object",
        "properties": { ... },
        "required": [ ... ]
      }
    },
    ...
  ]
}
```

### `tools/call`
Executes a specific tool.

**Parameters:**
```json
{
  "name": "<tool-name>",
  "arguments": { <tool-specific-arguments> }
}
```

**Result:** Varies by tool (see individual tool documentation below)

---

## 🛠️ Tool Reference

### `query_table`
Query documents from a table in js-doc-store-server.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tableName` | string | Yes | Name of the table to query |
| `filter` | object | No | Query filter object (default: `{}`) |
| `limit` | integer | No | Maximum results to return (default: `100`) |
| `sort` | object | No | Sort criteria object (default: `{}`) |

**Example:**
```json
{
  "tableName": "skills",
  "filter": { "tags": { "$in": ["mcp", "test"] } },
  "limit": 10,
  "sort": { "name": 1 }
}
```

**Result:** Same as js-doc-store-server's `/admin/query` endpoint:
```json
{
  "success": true,
  "data": [ ... ], // Array of matching documents
  "count": <number> // Optional: total count if available
}
```

### `insert_document`
Insert a document into a table.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tableName` | string | Yes | Name of the table |
| `data` | object | Yes | Document data to insert |

**Example:**
```json
{
  "tableName": "skills",
  "data": {
    "name": "Example Skill",
    "description": "A skill demonstrated via MCP",
    "tags": ["example", "mcp"],
    "level": "intermediate"
  }
}
```

**Result:** Same as js-doc-store-server's `/admin/insert` endpoint:
```json
{
  "success": true,
  "id": "<generated-document-id>",
  "message": "Document inserted successfully"
}
```

### `update_document`
Update documents matching a filter.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tableName` | string | Yes | Name of the table |
| `filter` | object | Yes | Filter to select documents to update |
| `update` | object | Yes | Update operations to apply |

**Supported Update Operators:**
- `$set`: Set field to specific value
- `$unset`: Remove field
- `$inc`: Increment numeric value
- `$mul`: Multiply numeric value
- `$rename`: Rename field
- `$min`: Update only if value is less than current
- `$max`: Update only if value is greater than current
- `$currentDate`: Set field to current date
- `$push`: Append to array
- `$pull`: Remove from array
- `$addToSet`: Add to array if not present
- `$pop`: Remove first/last element from array

**Example:**
```json
{
  "tableName": "skills",
  "filter": { "status": "draft" },
  "update": { "$set": { "status": "published", "updatedAt": { "$date": {} } } }
}
```

**Result:** Same as js-doc-store-server's `/admin/update` endpoint:
```json
{
  "success": true,
  "count": <number>, // Number of documents updated
  "message": "<number> documents updated"
}
```

### `remove_document`
Remove documents matching a filter.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tableName` | string | Yes | Name of the table |
| `filter` | object | No | Filter to select documents to remove (default: `{}` removes ALL documents) |

**⚠️ Warning:** Omitting the filter or using an empty filter `{}` will remove ALL documents in the table!

**Example:**
```json
{
  "tableName": "skills",
  "filter": { "status": "deprecated" }
}
```

**Result:** Same as js-doc-store-server's `/admin/remove` endpoint:
```json
{
  "success": true,
  "count": <number>, // Number of documents removed
  "message": "<number> documents removed"
}
```

### `create_table`
Create a new table with specified columns.

**Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `tableName` | string | Yes | Name of the table to create |
| `columns` | array | Yes | Array of column definition objects |

**Column Definition:**
| Property | Type | Required | Description |
|----------|------|----------|-------------|
| `name` | string | Yes | Column name |
| `type` | string | Yes | Data type: `text`, `number`, `boolean`, `date` |
| `required` | boolean | No | Whether field is required (default: `false`) |
| `default` | any | No | Default value for new documents |

**Example:**
```json
{
  "tableName": "projects",
  "columns": [
    { "name": "title", "type": "text", "required": true },
    { "name": "description", "type": "text" },
    { "name": "startDate", "type": "date" },
    { "name": "budget", "type": "number", "default": 0 },
    { "name": "active", "type": "boolean", "default": true }
  ]
}
```

**Result:** Same as js-doc-store-server's `/admin/create-table` endpoint:
```json
{
  "success": true,
  "message": "Table '<tableName>' created successfully"
}
```

### `list_public_tables`
List tables configured as public in js-doc-store-server.

**Parameters:** None

**Result:** Same as js-doc-store-server's `/public/tables` endpoint:
```json
{
  "success": true,
  "tables": [ "table1", "table2", ... ] // Array of table names
}
```

## 🔐 Authentication

The MCP server handles authentication with the js-doc-store-server automatically:
- If `JDS_TOKEN` is set in environment, it uses that token directly
- If `JDS_EMAIL` and `JDS_PASSWORD` are set, it logs in to obtain a JWT token
- If neither is provided, only public endpoints (`list_public_tables`) are accessible

All tools requiring authentication will return an error if no valid token is available.

## 📝 Error Codes

The server uses standard JSON-RPC error codes:
- `-32600`: Invalid Request (malformed JSON, missing method, etc.)
- `-32601`: Method not found
- `-32602`: Invalid params
- `-32603`: Internal error (includes js-doc-store-server errors)

js-doc-store-server errors are propagated with message format:
`"JDS server error: <status-code> - <error-message>"`

## 🌐 Endpoints

### `/mcp` (POST)
Main MCP endpoint for JSON-RPC 2.0 requests.
- **Content-Type:** `application/json`
- **Required:** Valid JSON-RPC 2.0 request object

### `/health` (GET)
Simple health check endpoint.
- **Response:** `{ "status": "OK", "timestamp": "<ISO-8601-date>" }`

## 📚 Related Documentation

- [README.md](./README.md) - Quick start, configuration, and deployment guide
- [USAGE.md](./USAGE.md) - Detailed usage examples and tutorials
- [js-doc-store-server Documentation](../js-doc-store-server/README.md) - Underlying server documentation

## 🔄 Version History

### v1.1.0 (Current)
- Added CRUD operations: `update_document`, `remove_document`, `create_table`
- Enhanced `tools/list` with detailed input schemas
- Improved error handling and propagation

### v1.0.0
- Initial release with basic tools:
  - `query_table`
  - `insert_document`
  - `list_public_tables`
  - MCP initialization and tool listing