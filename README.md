# Information System with Reverse Proxy

This project implements an information system with three Docker containers orchestrated using Docker Compose:
- **Reverse Proxy (Nginx)**: Routes traffic based on URL paths
- **Server1 (Node.js)**: Handles all requests except `/products`
- **Server2 (Node.js)**: Handles requests to `/products`

## Structure

```
.
├── docker-compose.yml
├── nginx/
│   └── nginx.conf
├── server1/
│   ├── Dockerfile
│   ├── package.json
│   └── index.js
└── server2/
    ├── Dockerfile
    ├── package.json
    └── index.js
```

## Usage

### Start the system
```bash
docker-compose up --build
```

### Stop the system
```bash
docker-compose down
```

### Test the system
- Visit `http://localhost` - should show "Welcome to Server1"
- Visit `http://localhost/products` - should show "Product Page from Server2"
- Visit `http://localhost/any-other-path` - should show "Welcome to Server1"

## Architecture

- **Reverse Proxy**: Listens on port 80 and routes:
  - `/products` → Server2
  - All other paths → Server1
- **Server1**: Node.js Express server on internal port 3000
- **Server2**: Node.js Express server on internal port 3000
- All services communicate via the `app-network` Docker bridge network
