# Step2 : Add SSL to web service

Changes made:

✅ Nginx now redirects HTTP (port 80) to HTTPS (port 443)
✅ HTTPS server configured with SSL/TLS 1.2 and 1.3
✅ Docker Compose exposes both ports 80 and 443
✅ SSL certificate volume mount added (ssl → /etc/nginx/ssl)
✅ Created ssl directory for certificates
✅ Updated .gitignore to exclude SSL certificates


### To create "self sign" SSL certificat

```shell
mkdir -p /Users/david.ostermann/JOB/Test-routing-2servers/ssl
```

```shell
openssl req -x509 -nodes -days 365 -newkey rsa:2048 -keyout ssl/pr
ivkey.pem -out ssl/fullchain.pem -subj "/C=US/ST=State/L=City/O=TestOr
g/CN=testmyrouter.tech"
```

### To check SSL Certificat

```shell
openssl x509 -in /Users/david.ostermann/JOB/Test-routing-2servers/ssl/fullchain.pem -text -noout | grep -E "(Subject:|Issuer:|Not Before|Not After|CN=)"
```