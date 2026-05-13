const express = require('express');
const axios = require('axios');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
app.use(express.json()); // for parsing application/json

const JDS_SERVER_URL = process.env.JDS_SERVER_URL || 'http://localhost:3000';
const MCP_PORT = process.env.MCP_PORT || 3001;

// Authentication state
let jdsToken = null;

// Initialize authentication
async function initAuth() {
  // If token is provided directly, use it
  if (process.env.JDS_TOKEN) {
    jdsToken = process.env.JDS_TOKEN;
    console.log('Using provided JDS_TOKEN');
    return;
  }

  // If email/password provided, login
  if (process.env.JDS_EMAIL && process.env.JDS_PASSWORD) {
    try {
      const response = await axios.post(`${JDS_SERVER_URL}/auth/login`, {
        email: process.env.JDS_EMAIL,
        password: process.env.JDS_PASSWORD
      });
      if (response.data.success && response.data.token) {
        jdsToken = response.data.token;
        console.log('Successfully logged in to JDS server');
        return;
      } else {
        throw new Error('Login failed: ' + (response.data.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Failed to login to JDS server:', error.message);
      process.exit(1);
    }
  }

  // If no auth method provided, we'll proceed without token for public endpoints only
  console.warn('No JDS authentication provided. Only public endpoints will be available.');
}

// Make authenticated request to JDS server
async function jdsRequest(method, endpoint, data = null) {
  const url = `${JDS_SERVER_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json'
  };

  if (jdsToken) {
    headers.Authorization = `Bearer ${jdsToken}`;
  }

  try {
    const response = await axios({
      method,
      url,
      headers,
      data: data === null ? undefined : data
    });
    return response.data;
  } catch (error) {
    // Handle Axios error
    if (error.response) {
      // Server responded with error status
      throw new Error(`JDS server error: ${error.response.status} - ${error.response.data.message || error.response.data.error || 'Unknown error'}`);
    } else if (error.request) {
      // No response received
      throw new Error('No response from JDS server');
    } else {
      // Other error
      throw new Error(`Error setting up request: ${error.message}`);
    }
  }
}

// MCP Handler - Process JSON-RPC 2.0 requests
app.post('/mcp', async (req, res) => {
  try {
    const { jsonrpc, id, method, params } = req.body;

    // Validate JSON-RPC
    if (jsonrpc !== '2.0') {
      return res.status(400).json({
        jsonrpc: '2.0',
        error: { code: -32600, message: 'Invalid JSON-RPC version' },
        id: id || null
      });
    }

    let result;
    switch (method) {
      case 'initialize':
        // MCP initialization handshake
        result = {
          protocolVersion: '2024-11-05',
          capabilities: {
            tools: {},
            resources: {}
          },
          serverInfo: {
            name: 'js-doc-store-mcp-server',
            version: '1.0.0'
          }
        };
        break;

      case 'tools/list':
        // List available tools
        result = {
          tools: [
            {
              name: 'query_table',
              description: 'Query documents from a table in js-doc-store',
              inputSchema: {
                type: 'object',
                properties: {
                  tableName: { type: 'string', description: 'Name of the table to query' },
                  filter: { type: 'object', description: 'Filter object for the query (optional)', default: {} },
                  limit: { type: 'integer', description: 'Maximum number of results to return (optional)', default: 100 },
                  sort: { type: 'object', description: 'Sort object (optional)', default: {} }
                },
                required: ['tableName']
              }
            },
            {
              name: 'insert_document',
              description: 'Insert a document into a table in js-doc-store',
              inputSchema: {
                type: 'object',
                properties: {
                  tableName: { type: 'string', description: 'Name of the table to insert into' },
                  data: { type: 'object', description: 'Document data to insert' }
                },
                required: ['tableName', 'data']
              }
            },
            {
              name: 'update_document',
              description: 'Update documents in a table in js-doc-store',
              inputSchema: {
                type: 'object',
                properties: {
                  tableName: { type: 'string', description: 'Name of the table to update' },
                  filter: { type: 'object', description: 'Filter object to select documents to update', default: {} },
                  update: { type: 'object', description: 'Update object to apply to matched documents' }
                },
                required: ['tableName', 'update']
              }
            },
            {
              name: 'remove_document',
              description: 'Remove documents from a table in js-doc-store',
              inputSchema: {
                type: 'object',
                properties: {
                  tableName: { type: 'string', description: 'Name of the table to remove from' },
                  filter: { type: 'object', description: 'Filter object to select documents to remove (optional)', default: {} }
                },
                required: ['tableName']
              }
            },
            {
              name: 'create_table',
              description: 'Create a new table in js-doc-store',
              inputSchema: {
                type: 'object',
                properties: {
                  tableName: { type: 'string', description: 'Name of the table to create' },
                  columns: {
                    type: 'array',
                    description: 'Array of column definitions',
                    items: {
                      type: 'object',
                      properties: {
                        name: { type: 'string' },
                        type: { type: 'string', enum: ['text', 'number', 'boolean', 'date'] },
                        required: { type: 'boolean', default: false }
                      },
                      required: ['name', 'type']
                    }
                  }
                },
                required: ['tableName', 'columns']
              }
            },
            {
              name: 'list_public_tables',
              description: 'List tables configured as public in js-doc-store',
              inputSchema: {
                type: 'object',
                properties: {},
                additionalProperties: false
              }
            }
          ]
        };
        break;

      case 'tools/call':
        // Execute a tool
        const { name: toolName, arguments: toolArgs } = params;
        let toolResult;

        switch (toolName) {
          case 'query_table':
            const queryResponse = await jdsRequest('POST', '/admin/query', {
              tableName: toolArgs.tableName,
              filter: toolArgs.filter || {},
              limit: toolArgs.limit || 100,
              sort: toolArgs.sort || {}
            });
            toolResult = queryResponse;
            break;

          case 'insert_document':
            const insertResponse = await jdsRequest('POST', '/admin/insert', {
              tableName: toolArgs.tableName,
              data: toolArgs.data
            });
            toolResult = insertResponse;
            console.log("insertResult:", toolResult);
            break;

          case 'update_document':
            const updateResponse = await jdsRequest('POST', '/admin/update', {
              tableName: toolArgs.tableName,
              filter: toolArgs.filter || {},
              update: toolArgs.update
            });
            toolResult = updateResponse;
            break;

          case 'remove_document':
            const removeResponse = await jdsRequest('POST', '/admin/remove', {
              tableName: toolArgs.tableName,
              filter: toolArgs.filter || {}
            });
            toolResult = removeResponse;
            break;

          case 'create_table':
            const createTableResponse = await jdsRequest('POST', '/admin/create-table', {
              tableName: toolArgs.tableName,
              columns: toolArgs.columns
            });
            toolResult = createTableResponse;
            break;

          case 'list_public_tables':
            const tablesResponse = await jdsRequest('GET', '/public/tables');
            toolResult = tablesResponse;
            break;

          default:
            throw new Error(`Unknown tool: ${toolName}`);
        }

        result = {
          content: [
            {
              type: 'text',
              text: JSON.stringify(toolResult, null, 2)
            }
          ]
        };
        break;

      default:
        throw new Error(`Method not found: ${method}`);
    }

    // Successful response
    res.json({
      jsonrpc: '2.0',
      result: result,
      id: id
    });

  } catch (error) {
    // Error response
    res.status(500).json({
      jsonrpc: '2.0',
      error: { code: -32603, message: error.message },
      id: (req.body && req.body.id) || null
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Start server
async function startServer() {
  await initAuth();
  app.listen(MCP_PORT, () => {
    console.log(`MCP Server running on http://localhost:${MCP_PORT}`);
    console.log(`Configured to connect to JDS server at: ${JDS_SERVER_URL}`);
    if (jdsToken) {
      console.log('Authenticated with JDS server');
    } else {
      console.log('Running in public-only mode (no authentication)');
    }
  });
}

startServer().catch(console.error);