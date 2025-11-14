# AWS Multi-Instance Deployment Guide

## Architecture Overview

When deploying on AWS with multiple instances, you need:

1. **Application Load Balancer (ALB)** - Routes traffic to instances
2. **Auto Scaling Group** - Manages multiple EC2 instances
3. **Route53** - DNS management with wildcard subdomains
4. **RDS** - Shared database (landlord + all tenant databases)
5. **ElastiCache (Redis)** - Shared cache/sessions
6. **S3** - File storage (if needed)
7. **EC2 Instances** - Your Laravel application servers

## Step 1: Route53 DNS Configuration

### Create Hosted Zone

1. Go to **Route53** → **Hosted Zones**
2. Create hosted zone for your domain
3. Update nameservers at your domain registrar

### Create Wildcard DNS Record

1. **Create Record:**
   ```
   Record name: *
   Record type: A - Routes traffic to an IPv4 address
   Alias: Yes
   Alias target: Your Application Load Balancer
   ```

2. **Create Main Domain Record:**
   ```
   Record name: (leave empty or @)
   Record type: A
   Alias: Yes
   Alias target: Your Application Load Balancer
   ```

This makes all subdomains route to your load balancer:
- `yourdomain.com` → ALB
- `*.yourdomain.com` → ALB

## Step 2: Application Load Balancer (ALB) Configuration

### Create ALB

1. **Go to EC2** → **Load Balancers** → **Create Load Balancer**
2. **Choose:** Application Load Balancer
3. **Configure:**
   - Name: `laravel-multitenancy-alb`
   - Scheme: Internet-facing
   - IP address type: IPv4
   - Listeners: HTTP (80) and HTTPS (443)

### Configure Listeners

**HTTP Listener (Port 80):**
- Default action: Redirect to HTTPS

**HTTPS Listener (Port 443):**
- Default action: Forward to target group
- SSL certificate: Use ACM (AWS Certificate Manager) wildcard certificate

### Create Target Group

1. **Target type:** Instances
2. **Protocol:** HTTP
3. **Port:** 80
4. **Health check path:** `/up` (Laravel health check)
5. **Register targets:** Your EC2 instances

### ALB Listener Rules

The ALB will automatically route all subdomains to your target group. No special rules needed - all traffic goes to the same Laravel application.

## Step 3: SSL Certificate (ACM)

### Request Wildcard Certificate

1. **Go to ACM** (AWS Certificate Manager)
2. **Request certificate:**
   - Domain: `*.yourdomain.com`
   - Additional domain: `yourdomain.com`
   - Validation: DNS validation (recommended)
3. **Add CNAME records** to Route53 (ACM provides them)
4. **Wait for validation** (usually 5-10 minutes)

### Attach to ALB

- Use this certificate in your HTTPS listener (port 443)

## Step 4: RDS Database Setup

### Create RDS Instance

1. **Go to RDS** → **Create database**
2. **Engine:** MySQL (or PostgreSQL)
3. **Configuration:**
   - DB instance identifier: `multitenancy-db`
   - Master username: `admin`
   - Master password: (strong password)
   - DB instance class: Based on your needs
   - Storage: Based on your needs
   - **Public access:** No (only accessible from VPC)
   - **VPC security group:** Allow MySQL from your EC2 security group

### Update Laravel .env

```env
DB_CONNECTION=mysql
DB_HOST=your-rds-endpoint.region.rds.amazonaws.com
DB_PORT=3306
DB_DATABASE=multitenancy
DB_USERNAME=admin
DB_PASSWORD=your-password
```

**Important:** All tenant databases will be created on this same RDS instance.

## Step 5: ElastiCache (Redis) for Sessions/Cache

### Create Redis Cluster

1. **Go to ElastiCache** → **Create cluster**
2. **Cluster engine:** Redis
3. **Configuration:**
   - Cluster name: `multitenancy-redis`
   - Node type: Based on your needs
   - Number of replicas: 1 (for high availability)
   - **Subnet group:** Your VPC subnet group
   - **Security group:** Allow Redis from your EC2 security group

### Update Laravel .env

```env
REDIS_HOST=your-redis-endpoint.cache.amazonaws.com
REDIS_PASSWORD=null
REDIS_PORT=6379

CACHE_DRIVER=redis
SESSION_DRIVER=redis
QUEUE_CONNECTION=redis
```

**Why Redis?**
- Shared sessions across all instances
- Shared cache across all instances
- Required for multi-instance deployments

## Step 6: EC2 Instance Configuration

### Launch Template / AMI

Create an AMI with:
- Laravel application code
- PHP 8.4
- Nginx
- Composer dependencies installed
- Node.js dependencies built

### User Data Script

```bash
#!/bin/bash
# Update system
yum update -y

# Install PHP 8.4, Nginx, etc.
# (Your installation commands)

# Pull latest code from Git
cd /var/www/spatie-laravel-multitenancy
git pull origin main

# Install dependencies
composer install --no-dev --optimize-autoloader
npm install && npm run build

# Set permissions
chown -R nginx:nginx /var/www/spatie-laravel-multitenancy
chmod -R 755 /var/www/spatie-laravel-multitenancy/storage
chmod -R 755 /var/www/spatie-laravel-multitenancy/bootstrap/cache

# Restart services
systemctl restart php-fpm
systemctl restart nginx
```

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name _;  # Accepts all hostnames (ALB handles routing)
    
    root /var/www/spatie-laravel-multitenancy/public;
    index index.php;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php-fpm/php-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
        
        # Pass original host header (important for tenant identification)
        fastcgi_param HTTP_HOST $host;
    }
}
```

**Key point:** `server_name _;` accepts all hostnames. The ALB passes the original `Host` header, so Laravel can identify the tenant.

## Step 7: Auto Scaling Group

### Create Launch Template

1. Use your AMI
2. Configure instance type, security groups, etc.
3. Add user data script

### Create Auto Scaling Group

1. **Min size:** 2 instances (for high availability)
2. **Max size:** 10 instances (scale based on traffic)
3. **Desired capacity:** 2
4. **Target group:** Your ALB target group
5. **Scaling policies:** Based on CPU/memory/request count

## Step 8: Security Groups

### ALB Security Group
```
Inbound:
- HTTP (80) from 0.0.0.0/0
- HTTPS (443) from 0.0.0.0/0

Outbound:
- All traffic
```

### EC2 Security Group
```
Inbound:
- HTTP (80) from ALB security group
- SSH (22) from your IP (for management)

Outbound:
- All traffic
```

### RDS Security Group
```
Inbound:
- MySQL (3306) from EC2 security group

Outbound:
- None needed
```

### ElastiCache Security Group
```
Inbound:
- Redis (6379) from EC2 security group

Outbound:
- None needed
```

## Step 9: Laravel Configuration Updates

### .env for Production

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://yourdomain.com

# Database (RDS)
DB_CONNECTION=mysql
DB_HOST=your-rds-endpoint.region.rds.amazonaws.com
DB_PORT=3306
DB_DATABASE=multitenancy
DB_USERNAME=admin
DB_PASSWORD=your-password

# Redis (ElastiCache)
REDIS_HOST=your-redis-endpoint.cache.amazonaws.com
REDIS_PASSWORD=null
REDIS_PORT=6379

# Cache & Sessions
CACHE_DRIVER=redis
SESSION_DRIVER=redis
QUEUE_CONNECTION=redis

# File Storage (if using S3)
FILESYSTEM_DISK=s3
AWS_ACCESS_KEY_ID=your-key
AWS_SECRET_ACCESS_KEY=your-secret
AWS_DEFAULT_REGION=us-east-1
AWS_BUCKET=your-bucket-name
```

### Trust Proxy (Important!)

Update `bootstrap/app.php` or create middleware to trust ALB:

```php
// In bootstrap/app.php or AppServiceProvider
Request::setTrustedProxies(['*'], Request::HEADER_X_FORWARDED_FOR | Request::HEADER_X_FORWARDED_HOST);
```

This ensures Laravel gets the correct `Host` header from the ALB.

## Step 10: File Storage (S3) - Optional

If your application stores files:

1. **Create S3 bucket**
2. **Install Laravel S3 filesystem:**
   ```bash
   composer require league/flysystem-aws-s3-v3
   ```
3. **Configure in config/filesystems.php:**
   ```php
   's3' => [
       'driver' => 's3',
       'key' => env('AWS_ACCESS_KEY_ID'),
       'secret' => env('AWS_SECRET_ACCESS_KEY'),
       'region' => env('AWS_DEFAULT_REGION'),
       'bucket' => env('AWS_BUCKET'),
   ],
   ```

## How It Works

1. **User visits:** `https://tenant1.yourdomain.com`
2. **Route53:** Resolves to ALB
3. **ALB:** Routes to one of your EC2 instances (load balanced)
4. **EC2:** Nginx receives request with `Host: tenant1.yourdomain.com`
5. **Laravel:** Identifies tenant from Host header
6. **Database:** Connects to tenant's database on RDS
7. **Cache/Sessions:** Uses shared Redis cluster
8. **Response:** Returns to user via ALB

## Key Differences from Single Instance

1. **Sessions:** Must use Redis (not file-based)
2. **Cache:** Must use Redis (not file-based)
3. **Files:** Should use S3 (not local storage)
4. **Trust Proxy:** Must configure to get correct Host header
5. **Health Checks:** ALB needs `/up` endpoint

## Cost Optimization

1. **Use Reserved Instances** for predictable workloads
2. **Use Spot Instances** for non-critical workloads
3. **Auto Scaling:** Scale down during low traffic
4. **RDS:** Use smaller instance, scale up as needed
5. **ElastiCache:** Start with small instance, scale as needed

## Monitoring

1. **CloudWatch:** Monitor ALB, EC2, RDS, ElastiCache metrics
2. **Application Logs:** Use CloudWatch Logs
3. **Alarms:** Set up alerts for high CPU, memory, errors

## Testing

After deployment:

```bash
# Test main domain
curl https://yourdomain.com

# Test tenant subdomains
curl https://tenant1.yourdomain.com
curl https://tenant2.yourdomain.com
```

## Troubleshooting

### Subdomain not working:
- Check Route53 wildcard record
- Check ALB listener configuration
- Check security groups

### Wrong tenant identified:
- Check `Host` header is being passed correctly
- Check `APP_URL` in .env
- Check trust proxy configuration

### Sessions not working:
- Verify Redis connection
- Check ElastiCache security group
- Check `SESSION_DRIVER=redis` in .env

### Database connection issues:
- Check RDS security group allows EC2
- Verify RDS endpoint in .env
- Check RDS is in same VPC


