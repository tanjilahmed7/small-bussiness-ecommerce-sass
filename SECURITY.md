# Security Guide - Multi-Tenant Application

## Domain Access Control

### How It Works

1. **Main Domain (Landlord)**: `http://spatie-laravel-multitenancy.test`
   - ✅ Access to landlord routes (`/dashboard`, `/tenants`)
   - ❌ Cannot access tenant routes
   - Protected by `EnsureLandlordDomain` middleware

2. **Valid Tenant Domain**: `http://test.spatie-laravel-multitenancy.test` (if tenant exists)
   - ✅ Access to tenant routes
   - ❌ Cannot access landlord routes
   - Protected by `NeedsTenant` middleware

3. **Invalid Subdomain**: `http://invalid.spatie-laravel-multitenancy.test` (tenant doesn't exist)
   - ❌ Cannot access tenant routes (404 error)
   - ❌ Cannot access landlord routes (404 error)
   - Blocked by both middlewares

## Security Features

### 1. Landlord Route Protection

**Middleware**: `EnsureLandlordDomain`

- Only allows access from main domain
- Blocks all subdomain access to landlord routes
- Prevents tenants from accessing admin panel

**Protected Routes**:
- `/dashboard`
- `/tenants`
- `/tenants/create`
- `/tenants/{id}/edit`

### 2. Tenant Route Protection

**Middleware**: `NeedsTenant`

- Only allows access if valid tenant is found
- Blocks access if tenant doesn't exist
- Ensures tenant is made current before route execution

**Protected Routes**:
- All routes in tenant middleware group
- Only accessible from valid tenant domains

### 3. Tenant Identification

**Middleware**: `IdentifyTenant`

- Automatically identifies tenant from domain
- Only runs on subdomains (not main domain)
- Makes tenant current if found

## Testing Security

### Test 1: Main Domain Access
```bash
# Should work - landlord routes accessible
http://spatie-laravel-multitenancy.test/dashboard
http://spatie-laravel-multitenancy.test/tenants

# Should NOT work - tenant routes not accessible
http://spatie-laravel-multitenancy.test/tenant-route
```

### Test 2: Valid Tenant Domain
```bash
# Should work - tenant routes accessible
http://test.spatie-laravel-multitenancy.test/tenant-route

# Should NOT work - landlord routes blocked
http://test.spatie-laravel-multitenancy.test/dashboard
http://test.spatie-laravel-multitenancy.test/tenants
```

### Test 3: Invalid Subdomain
```bash
# Should NOT work - 404 error
http://invalid.spatie-laravel-multitenancy.test/dashboard
http://invalid.spatie-laravel-multitenancy.test/tenant-route
```

## Best Practices

1. **Always use main domain for admin access**
   - Never access `/tenants` from subdomain
   - Use main domain for all landlord operations

2. **Validate tenant domains**
   - Only create tenants with valid domains
   - Use consistent domain naming

3. **Monitor access attempts**
   - Log invalid domain access attempts
   - Set up alerts for suspicious activity

4. **Use HTTPS in production**
   - Encrypt all traffic
   - Use SSL certificates for all domains

## Configuration

### Main Domain
Set in `.env`:
```
APP_URL=http://spatie-laravel-multitenancy.test
```

### Tenant Domains
Stored in `tenants` table:
- `domain` column stores the full domain
- Must match exactly (case-sensitive)

## Troubleshooting

### Issue: Can access landlord routes from subdomain
**Solution**: Check that `EnsureLandlordDomain` middleware is applied to landlord routes

### Issue: Invalid subdomain shows tenant data
**Solution**: Verify `NeedsTenant` middleware is blocking invalid domains

### Issue: Main domain shows tenant data
**Solution**: Check `DomainTenantFinder` returns `null` for main domain


