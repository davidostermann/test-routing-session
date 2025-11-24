# Configuration Guide for testmyrouter.tech

## Current Setup
- Nginx reverse proxy exposed on **localhost:3000**
- Accepts requests for both `localhost` and `testmyrouter.tech` domains

## Step 1: Configure /etc/hosts

Add this line to your `/etc/hosts` file to route testmyrouter.tech to your local machine:

```
127.0.0.1   testmyrouter.tech
```

### How to Edit /etc/hosts:

**On macOS/Linux:**
```bash
sudo nano /etc/hosts
```
Or with your preferred editor:
```bash
sudo vim /etc/hosts
```

**On Windows:**
1. Open Notepad as Administrator
2. Open file: `C:\Windows\System32\drivers\etc\hosts`
3. Add the line and save

## Step 2: Start the Services

```bash
docker-compose up -d --build
```

## Step 3: Test the Configuration

Once the services are running, you can access them using:

1. **Via localhost:**
   - `http://localhost:3000/` → Server1
   - `http://localhost:3000/products` → Server2

2. **Via testmyrouter.tech domain:**
   - `http://testmyrouter.tech:3000/` → Server1
   - `http://testmyrouter.tech:3000/products` → Server2

## Testing Commands

```bash
# Test Server1 via localhost
curl http://localhost:3000/

# Test Server2 via localhost
curl http://localhost:3000/products

# Test Server1 via domain
curl http://testmyrouter.tech:3000/

# Test Server2 via domain
curl http://testmyrouter.tech:3000/products
```

## Architecture Flow

```
Browser Request
    ↓
http://testmyrouter.tech:3000/
    ↓
/etc/hosts redirects to 127.0.0.1
    ↓
localhost:3000 (Docker Nginx Container)
    ↓
Nginx Reverse Proxy routes:
    - /products → server2:3000 (Server2 container)
    - /* → server1:3000 (Server1 container)
```

## Troubleshooting

1. **Cannot access testmyrouter.tech:**
   - Verify /etc/hosts entry is correct
   - Try flushing DNS cache:
     - macOS: `sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder`
     - Windows: `ipconfig /flushdns`
     - Linux: `sudo systemd-resolve --flush-caches`

2. **Docker services not starting:**
   - Check Docker is running: `docker ps`
   - View logs: `docker-compose logs`

3. **Port 3000 already in use:**
   - Check what's using the port: `lsof -i :3000` (macOS/Linux)
