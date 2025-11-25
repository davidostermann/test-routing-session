# Step 1 : Building an Information System with Reverse Proxy rounting to two distinct Node.js Servers

## Architecture Overview
Create an information system composed of **three components**, all running in **Docker containers** and orchestrated using **Docker Compose**:

### 1. Reverse Proxy Router
- Nginx
- Acts as the entry point for all requests to a single domain (e.g., `http://localhost`).
- Routes requests based on the following rules:
  - All routes **except `/products`** → forward to **Server1**.
  - Requests with path `/products` → forward to **Server2**.
- Implemented using **Nginx** with a configuration file defining the routing logic.
- Ensure proper forwarding of headers and client IP.

### 2. Server1
- A **Node.js Express** server.
- Serves a simple HTML page for all routes except `/products`.
- Example response:
  ```html
  <html><body><h1>Welcome to Server1</h1></body></html>
  ```

### 3. Server2
- A **Node.js Express** server.
- Handles requests for `/products` only.
- Example response:
  ```html
  <html><body><h1>Product Page from Server2</h1></body></html>
  ```

## Additional Requirements
- Each component runs in its own **Docker container**.
- Use **Docker Compose** to orchestrate the three services:
  - `reverse-proxy`
  - `server1`
  - `server2`
- Provide:
  - `Dockerfile` for each Node.js server and nginx
  - Nginx configuration file for reverse proxy.
  - `docker-compose.yml` to run the entire system.
- Ensure all services communicate via an internal Docker network.
- Expose the reverse proxy on port **80** for external access.

# Step 2 : Configure https

