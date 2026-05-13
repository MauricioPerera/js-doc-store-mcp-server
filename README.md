# js-doc-store-mcp-server

An MCP (Model Context Protocol) server that connects to js-doc-store-server, allowing AI models to interact with js-doc-store instances through a standardized interface.

## 📖 Documentation

- **[📖 API Reference](./API.md)** - Detailed reference of all MCP methods, parameters, and response formats
- **[📖 Usage Guide](./USAGE.md)** - Step-by-step tutorials, examples, and integration patterns
- **[🚀 Quick Start](#-quick-start)** - Get started quickly with minimal setup

## 🚀 Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your JDS_SERVER_URL and authentication
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Connect your MCP client** to `http://localhost:3001/mcp`

## 🔧 Features

- ✅ Full CRUD operations on documents (`query`, `insert`, `update`, `remove`)
- ✅ Table management (`create_table`, `list_public_tables`)
- ✅ Automatic authentication with js-doc-store-server
- ✅ Standard MCP 2024-11-05 implementation over HTTP
- ✅ Docker-ready and easy to deploy
- ✅ Comprehensive error handling and logging

## 🛠️ Available Tools

The server exposes these tools via MCP `tools/call`:

- **Documents**: `query_table`, `insert_document`, `update_document`, `remove_document`
- **Tables**: `create_table`, `list_public_tables`
- **System**: `initialize`, `tools/list`

## 🔐 Authentication

The server handles authentication automatically:
- Provide `JDS_TOKEN` directly, OR
- Set `JDS_EMAIL` and `JDS_PASSWORD` for automatic login
- Without credentials: public-only mode (limited to `list_public_tables`)

## 🐳 Deployment

Run anywhere Node.js is available:
- Local development (`npm start`)
- Docker containers
- VPS or cloud instances
- Behind reverse proxies or API gateways

## 📋 Requirements

- Node.js >= 14
- Access to a js-doc-store-server instance (local or remote)

## 📜 License

MIT

--- 
*Built to work seamlessly with [js-doc-store-server](../js-doc-store-server)*