# Production Setup Guide - Multi-Tenant Application

## How Subdomains Work

### Important: We DON'T Create Subdomains Programmatically

The application **does NOT create subdomains**. Instead:
- The application **identifies tenants** based on the subdomain in the URL
- Subdomains must be configured at the **DNS and web server level**
- The application code automatically routes requests based on the subdomain

## Local Development (Laravel Herd)

✅ **Works Automatically**
- Laravel Herd handles `.test` domains automatically
- Wildcard DNS: `*.spatie-laravel-multitenancy.test` → `127.0.0.1`
- No configuration needed!

## Production Setup (Digital Ocean)

### Step 1: DNS Configuration

You need to configure wildcard DNS to point all subdomains to your server:

1. **Go to your domain registrar** (e.g., Namecheap, GoDaddy, Cloudflare)
2. **Add DNS A Record:**
   ```
   Type: A
   Host: *
   Value: YOUR_SERVER_IP (from Digital Ocean)
   TTL: 3600 (or default)
   ```

   This creates a wildcard DNS record: `*.yourdomain.com` → `YOUR_SERVER_IP`

3. **Also add main domain:**
   ```
   Type: A
   Host: @ (or yourdomain.com)
   Value: YOUR_SERVER_IP
   TTL: 3600
   ```

### Step 2: Web Server Configuration (Nginx)

Configure Nginx to handle wildcard subdomains:

```nginx
server {
    listen 80;
    server_name *.yourdomain.com yourdomain.com;
    
    root /var/www/spatie-laravel-multitenancy/public;
    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.4-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }
}
```

**Key points:**
- `server_name *.yourdomain.com yourdomain.com;` - handles all subdomains
- All subdomains point to the same Laravel application
- Laravel code identifies the tenant from the subdomain

### Step 3: SSL Certificate (Let's Encrypt)

For HTTPS, use wildcard SSL certificate:

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get wildcard certificate (requires DNS challenge)
sudo certbot certonly --manual --preferred-challenges dns -d "*.yourdomain.com" -d "yourdomain.com"
```

Or use Cloudflare (easier):
- Cloudflare provides free SSL
- Works automatically with wildcard subdomains

### Step 4: Application Configuration

Update `.env`:

```env
APP_URL=https://yourdomain.com
APP_ENV=production
```

The application code is already configured to:
- ✅ Identify tenants from subdomains
- ✅ Route to correct database
- ✅ Isolate tenant data

## How It Works

1. **User visits:** `https://tenant1.yourdomain.com`
2. **DNS resolves:** `tenant1.yourdomain.com` → `YOUR_SERVER_IP`
3. **Nginx routes:** All requests to Laravel application
4. **Laravel identifies:** Extracts "tenant1" from subdomain
5. **Tenant finder:** Looks up tenant with `domain = 'tenant1'`
6. **Database switch:** Connects to tenant's database
7. **Request processed:** Using tenant's isolated data

## Testing in Production

After setup, test:

```bash
# Main domain (landlord)
curl https://yourdomain.com

# Tenant subdomain
curl https://tenant1.yourdomain.com
curl https://tenant2.yourdomain.com
```

## Important Notes

1. **No subdomain creation needed** - Just create tenant in admin panel
2. **DNS propagation** - Can take 5 minutes to 48 hours
3. **SSL certificates** - Required for HTTPS (Let's Encrypt is free)
4. **Server resources** - Each tenant uses same server, different database

## Alternative: Path-Based Tenancy

If you don't want to use subdomains, you can modify the tenant finder to use paths:
- `yourdomain.com/tenant1/dashboard`
- `yourdomain.com/tenant2/dashboard`

But subdomain-based is more common and user-friendly.

## Troubleshooting

### Subdomain not resolving:
- Check DNS records (use `dig *.yourdomain.com`)
- Wait for DNS propagation
- Check Nginx configuration

### 404 errors on subdomain:
- Check tenant exists in database
- Check tenant has `domain` field set
- Check Nginx wildcard configuration

### SSL errors:
- Ensure wildcard certificate is installed
- Check certificate includes `*.yourdomain.com`


