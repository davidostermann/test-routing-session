# HTTPS Setup Instructions for testmyrouter.tech

## prerequisite

`testmyrouter.tech`should existe to obtain letsencrypt certificate

## Required Actions Outside the Codebase

### 1. Obtain SSL/TLS Certificates

You need to obtain valid SSL certificates for `testmyrouter.tech`. Here are your options:

#### Option A: Let's Encrypt (Free - Recommended for Production)

**Using Certbot on your server:**

```bash
# Install Certbot
sudo apt-get update
sudo apt-get install certbot

# Stop Docker containers temporarily
docker-compose down

# Obtain certificate
sudo certbot certonly --standalone -d testmyrouter.tech

# Certificates will be in:
# /etc/letsencrypt/live/testmyrouter.tech/fullchain.pem
# /etc/letsencrypt/live/testmyrouter.tech/privkey.pem

# Copy certificates to your project
sudo cp /etc/letsencrypt/live/testmyrouter.tech/fullchain.pem ./ssl/
sudo cp /etc/letsencrypt/live/testmyrouter.tech/privkey.pem ./ssl/
sudo chown $USER:$USER ./ssl/*.pem

# Restart containers
docker-compose up -d
```

**Certificate Renewal (Let's Encrypt certificates expire every 90 days):**
```bash
sudo certbot renew
# Then copy updated certificates to ./ssl/ directory
```

#### Option B: Self-Signed Certificate (For Testing Only)

```bash
# Create ssl directory
mkdir -p ssl

# Generate self-signed certificate
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout ssl/privkey.pem \
  -out ssl/fullchain.pem \
  -subj "/C=US/ST=State/L=City/O=Organization/CN=testmyrouter.tech"
```

**Note:** Browsers will show security warnings for self-signed certificates.

### 2. DNS Configuration

Configure your domain DNS records:

```
Type: A
Name: testmyrouter.tech
Value: [Your server's public IP address]
TTL: 3600
```

**Verify DNS propagation:**
```bash
nslookup testmyrouter.tech
# or
dig testmyrouter.tech
```

### 3. Firewall Configuration

Ensure your server's firewall allows HTTPS traffic:

```bash
# For UFW (Ubuntu)
sudo ufw allow 443/tcp
sudo ufw allow 80/tcp  # For HTTP to HTTPS redirect

# For firewalld (CentOS/RHEL)
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --permanent --add-service=http
sudo firewall-cmd --reload
```

### 4. Cloud Provider Security Groups (if applicable)

If hosting on AWS, Azure, GCP, etc., configure security groups/firewall rules:

- **Inbound Rule 1:** Allow TCP port 443 from 0.0.0.0/0
- **Inbound Rule 2:** Allow TCP port 80 from 0.0.0.0/0

### 5. Start the System

```bash
# Ensure ssl directory exists with certificates
ls -la ssl/

# Start containers
docker-compose up -d --build

# Check logs
docker-compose logs -f reverse-proxy
```

### 6. Verify HTTPS

```bash
# Test HTTPS connection
curl -I https://testmyrouter.tech

# Test routing
curl https://testmyrouter.tech
curl https://testmyrouter.tech/products

# Test HTTP redirect
curl -I http://testmyrouter.tech  # Should return 301 redirect
```

## Project Structure

```
.
├── ssl/
│   ├── fullchain.pem    # SSL certificate (public)
│   └── privkey.pem      # Private key (keep secure)
├── nginx/
│   └── nginx.conf       # Now configured for HTTPS
└── docker-compose.yml   # Exposes ports 80 and 443
```

## Security Best Practices

1. **Keep certificates private:** Add `/ssl/*.pem` to `.gitignore`
2. **Set proper permissions:**
   ```bash
   chmod 644 ssl/fullchain.pem
   chmod 600 ssl/privkey.pem
   ```
3. **Automate renewal:** Set up a cron job for Let's Encrypt renewal
4. **Use strong ciphers:** Already configured in nginx.conf
5. **Enable HSTS:** Consider adding this header for production:
   ```nginx
   add_header Strict-Transport-Security "max-age=31536000" always;
   ```

## Troubleshooting

**Certificate not found error:**
- Verify files exist: `ls -la ssl/`
- Check file permissions
- Ensure docker-compose volume mount is correct

**DNS not resolving:**
- Wait for DNS propagation (can take up to 48 hours)
- Check DNS with `nslookup` or `dig`

**Browser security warning:**
- If using self-signed cert, this is normal
- For production, use Let's Encrypt or commercial certificate
