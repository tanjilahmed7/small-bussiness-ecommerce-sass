# SaaS Multi-Tenant Application Guide

## How It Works

This application uses **Spatie Laravel Multitenancy** to create a SaaS (Software as a Service) application where multiple tenants (customers/organizations) can use the same application with isolated data.

## Architecture Overview

### 1. **Landlord vs Tenant**

- **Landlord**: The main application that manages tenants (admin panel)
- **Tenant**: Individual customer/organization with isolated data

### 2. **Two Types of Routes**

#### Landlord Routes (No Tenant Required)
- `/dashboard` - Main dashboard
- `/tenants` - Tenant management (create, edit, delete tenants)
- `/tenants/create` - Create new tenant
- `/tenants/{id}/edit` - Edit tenant

These routes work on the main domain: `http://spatie-laravel-multitenancy.test`

#### Tenant Routes (Requires Tenant)
- Tenant-specific routes (to be added)
- Only accessible via tenant domains: `http://tenant1.example.com`

### 3. **Database Structure**

```
┌─────────────────────────────────────┐
│   Landlord Database (main DB)       │
│   - tenants table                   │
│   - users table (admin users)       │
│   - sessions, cache, etc.           │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│   Tenant 1 Database                 │
│   - All tenant 1 data               │
│   - Isolated from other tenants     │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│   Tenant 2 Database                 │
│   - All tenant 2 data               │
│   - Isolated from other tenants     │
└─────────────────────────────────────┘
```

## How to Use

### Step 1: Create a Tenant

1. **Login to the application** (as admin)
2. **Navigate to Tenants** (sidebar menu)
3. **Click "Create Tenant"**
4. **Fill in the form**:
   - **Name**: Company/Organization name (e.g., "Acme Corp")
   - **Domain**: Subdomain for this tenant (e.g., "acme")
   - **Database**: Database name (e.g., "tenant_acme") - Optional

### Step 2: Access Tenant Routes

Once a tenant is created with a domain:

1. **Set up local domain** (for development):
   ```bash
   # Add to /etc/hosts (Mac/Linux) or C:\Windows\System32\drivers\etc\hosts (Windows)
   127.0.0.1 acme.spatie-laravel-multitenancy.test
   ```

2. **Configure your web server** (Laravel Herd does this automatically)

3. **Access tenant domain**: `http://acme.spatie-laravel-multitenancy.test`

### Step 3: Tenant Isolation

When you access a tenant domain:
- The system automatically detects the tenant from the domain
- Switches to the tenant's database
- All data is isolated from other tenants
- Cache is prefixed with tenant ID

## Configuration

### Current Setup

1. **Tenant Finder**: `DomainTenantFinder`
   - Identifies tenant by domain/subdomain
   - Located: `app/Multitenancy/TenantFinder/DomainTenantFinder.php`

2. **Database Switching**: `SwitchTenantDatabaseTask`
   - Automatically switches database connection
   - Located: `app/Multitenancy/Tasks/SwitchTenantDatabaseTask.php`

3. **Middleware**:
   - `IdentifyTenant`: Finds and makes tenant current
   - `NeedsTenant`: Ensures tenant exists for tenant routes

## Example Workflow

### Scenario: Creating a SaaS for Project Management

1. **Admin creates tenant "Acme Corp"**:
   - Domain: `acme`
   - Database: `tenant_acme`

2. **System creates database** (if configured):
   ```sql
   CREATE DATABASE tenant_acme;
   ```

3. **Admin runs migrations for tenant**:
   ```bash
   php artisan tenants:artisan "migrate --database=tenant" --tenant=1
   ```

4. **Acme Corp accesses their app**:
   - URL: `http://acme.yourdomain.com`
   - System detects tenant from domain
   - Switches to `tenant_acme` database
   - All data is isolated

5. **Another tenant "Beta Inc"**:
   - URL: `http://beta.yourdomain.com`
   - Uses `tenant_beta` database
   - Completely separate data

## Database Strategies

### Option 1: Multiple Databases (Recommended for Production)
- Each tenant has its own database
- Maximum isolation
- Better performance
- More complex setup

**Setup:**
1. Create tenant with database name
2. System creates database automatically
3. Run migrations per tenant

### Option 2: Single Database with Tenant ID
- All tenants share one database
- Tables have `tenant_id` column
- Simpler setup
- Less isolation

**Setup:**
1. Create tenant without database name
2. Add `tenant_id` to your models
3. Use global scopes to filter by tenant

## Testing the Application

### 1. Test Landlord Routes

```bash
# Access main domain
http://spatie-laravel-multitenancy.test/dashboard
http://spatie-laravel-multitenancy.test/tenants
```

### 2. Create a Test Tenant

1. Go to `/tenants/create`
2. Fill in:
   - Name: "Test Company"
   - Domain: "test"
   - Database: "tenant_test"

### 3. Test Tenant Access

```bash
# Add to hosts file
127.0.0.1 test.spatie-laravel-multitenancy.test

# Access tenant domain
http://test.spatie-laravel-multitenancy.test
```

## Common Tasks

### Create Tenant Database Manually

```php
// In TenantController@store or via Artisan
$tenant = Tenant::create([...]);
$tenant->makeCurrent();
// Database will be created automatically if configured
```

### Run Migrations for All Tenants

```bash
php artisan tenants:artisan "migrate --force"
```

### Run Migrations for Specific Tenant

```bash
php artisan tenants:artisan "migrate --force" --tenant=1
```

### Access Current Tenant in Code

```php
use Spatie\Multitenancy\Models\Tenant;

// Get current tenant
$tenant = Tenant::current();

// Check if tenant is current
if (Tenant::checkCurrent()) {
    // Tenant is active
}

// Make tenant current
$tenant->makeCurrent();

// Forget current tenant
Tenant::forgetCurrent();
```

### Execute Code in Tenant Context

```php
$tenant->execute(function () {
    // This code runs in tenant's database context
    $users = User::all(); // Gets users from tenant database
});
```

## Adding Tenant-Specific Routes

Edit `routes/web.php`:

```php
// Tenant routes (application routes)
Route::middleware(['auth', 'verified', \Spatie\Multitenancy\Http\Middleware\NeedsTenant::class])->group(function () {
    Route::get('projects', [ProjectController::class, 'index'])->name('tenant.projects');
    Route::get('tasks', [TaskController::class, 'index'])->name('tenant.tasks');
    // Add more tenant-specific routes
});
```

## Best Practices

1. **Always use landlord routes for tenant management**
   - Never access `/tenants` from a tenant domain

2. **Separate concerns**:
   - Landlord: Admin, tenant management
   - Tenant: Customer-facing application

3. **Database naming**:
   - Use consistent naming: `tenant_{domain}` or `tenant_{id}`

4. **Domain setup**:
   - Use subdomains: `tenant1.yourdomain.com`
   - Or custom domains: `tenant1.com` (requires DNS setup)

5. **Testing**:
   - Test both landlord and tenant routes
   - Verify data isolation between tenants

## Troubleshooting

### Tenant not found
- Check domain matches tenant domain in database
- Verify hosts file configuration
- Check tenant finder is working

### Database connection errors
- Verify database exists
- Check database credentials
- Ensure tenant database name is correct

### Middleware errors
- Ensure `IdentifyTenant` middleware runs first
- Check tenant is being found and made current

## Next Steps

1. **Add tenant-specific models and migrations**
2. **Create tenant dashboard**
3. **Set up tenant onboarding flow**
4. **Configure email for tenant domains**
5. **Add tenant-specific settings**
6. **Implement tenant billing/subscription**


