# Quick Start Guide - SaaS Multi-Tenant Application

## 🚀 Getting Started in 5 Minutes

### Step 1: Access the Application

1. **Start your local server** (if using Laravel Herd, it's already running)
2. **Visit**: `http://spatie-laravel-multitenancy.test`
3. **Login** or **Register** as an admin user

### Step 2: Create Your First Tenant

1. **Click "Tenants"** in the sidebar
2. **Click "Create Tenant"** button
3. **Fill the form**:
   ```
   Name: Acme Corporation
   Domain: acme
   Database: tenant_acme (optional)
   ```
4. **Click "Create Tenant"**

### Step 3: Set Up Local Domain (Development)

**For Mac/Linux:**
```bash
sudo nano /etc/hosts
```

**Add this line:**
```
127.0.0.1 acme.spatie-laravel-multitenancy.test
```

**For Windows:**
1. Open `C:\Windows\System32\drivers\etc\hosts` as Administrator
2. Add: `127.0.0.1 acme.spatie-laravel-multitenancy.test`

### Step 4: Access Tenant Domain

Visit: `http://acme.spatie-laravel-multitenancy.test`

The system will:
- ✅ Detect tenant from domain
- ✅ Switch to tenant's database
- ✅ Isolate all data

## 📋 How It Works - Simple Explanation

### Two Types of Access:

#### 1. **Landlord Access** (Admin)
- **URL**: `http://spatie-laravel-multitenancy.test`
- **Purpose**: Manage tenants, create new tenants
- **Routes**: `/dashboard`, `/tenants`, `/tenants/create`

#### 2. **Tenant Access** (Customer)
- **URL**: `http://acme.spatie-laravel-multitenancy.test`
- **Purpose**: Customer's isolated application
- **Routes**: Tenant-specific routes (to be added)

### Data Isolation:

```
Landlord Database:
├── tenants table (list of all tenants)
├── users table (admin users)
└── sessions, cache, etc.

Tenant "Acme" Database:
├── All Acme's data
├── Completely isolated
└── Separate from other tenants

Tenant "Beta" Database:
├── All Beta's data
├── Completely isolated
└── Separate from other tenants
```

## 🎯 Common Use Cases

### Use Case 1: Project Management SaaS

**Landlord (Admin):**
- Create new companies as tenants
- Manage subscriptions
- View all tenants

**Tenant (Company):**
- Each company has isolated projects
- Employees only see their company's data
- Separate databases per company

### Use Case 2: E-commerce Platform

**Landlord (Platform Owner):**
- Onboard new stores
- Manage store subscriptions

**Tenant (Store Owner):**
- Each store has own products
- Own customers
- Own orders
- Complete data isolation

### Use Case 3: CRM System

**Landlord (CRM Provider):**
- Create new organizations
- Manage billing

**Tenant (Organization):**
- Own contacts
- Own deals
- Own activities
- Private data per organization

## 🔧 Practical Examples

### Example 1: Create Tenant via Code

```php
use App\Models\Tenant;

$tenant = Tenant::create([
    'name' => 'New Company',
    'domain' => 'newcompany',
    'database' => 'tenant_newcompany',
]);

// Make tenant current and run migrations
$tenant->makeCurrent();
\Artisan::call('migrate', ['--force' => true]);
Tenant::forgetCurrent();
```

### Example 2: Access Current Tenant

```php
use Spatie\Multitenancy\Models\Tenant;

// Get current tenant
$currentTenant = Tenant::current();

if ($currentTenant) {
    echo "Current tenant: " . $currentTenant->name;
}
```

### Example 3: Execute Code in Tenant Context

```php
$tenant = Tenant::find(1);

$tenant->execute(function () {
    // This code runs in tenant's database
    $users = \App\Models\User::all(); // Gets users from tenant DB
    $projects = \App\Models\Project::all(); // Gets projects from tenant DB
});
```

### Example 4: Run Migrations for All Tenants

```bash
# Run migrations for all tenants
php artisan tenants:artisan "migrate --force"

# Run migrations for specific tenant
php artisan tenants:artisan "migrate --force" --tenant=1

# Run seeders for all tenants
php artisan tenants:artisan "db:seed --class=TenantSeeder"
```

## 🛠️ Adding Tenant-Specific Features

### Step 1: Create Tenant Model

```bash
php artisan make:model Project -m
```

### Step 2: Add Migration

```php
// database/migrations/xxxx_create_projects_table.php
Schema::create('projects', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->text('description');
    $table->timestamps();
});
```

### Step 3: Create Controller

```bash
php artisan make:controller Tenant/ProjectController
```

### Step 4: Add Route

```php
// routes/web.php
Route::middleware(['auth', 'verified', \Spatie\Multitenancy\Http\Middleware\NeedsTenant::class])->group(function () {
    Route::resource('projects', \App\Http\Controllers\Tenant\ProjectController::class);
});
```

### Step 5: Run Migrations for Tenants

```bash
php artisan tenants:artisan "migrate --force"
```

## 📊 Testing Your Setup

### Test 1: Create Multiple Tenants

1. Create "Acme Corp" with domain "acme"
2. Create "Beta Inc" with domain "beta"
3. Verify both appear in `/tenants`

### Test 2: Verify Isolation

1. Access `http://acme.spatie-laravel-multitenancy.test`
2. Create some data (projects, tasks, etc.)
3. Access `http://beta.spatie-laravel-multitenancy.test`
4. Verify data is separate

### Test 3: Verify Landlord Access

1. Access `http://spatie-laravel-multitenancy.test/tenants`
2. Should see all tenants
3. Can create/edit/delete tenants

## ⚠️ Important Notes

1. **Always use landlord routes for tenant management**
   - Don't access `/tenants` from tenant domains

2. **Domain setup is required**
   - Add domains to hosts file for local development
   - Configure DNS for production

3. **Database creation**
   - If using multiple databases, ensure MySQL user has CREATE DATABASE permission
   - Or create databases manually

4. **Migrations**
   - Run migrations separately for landlord and tenants
   - Landlord: `php artisan migrate`
   - Tenants: `php artisan tenants:artisan "migrate --force"`

## 🎓 Next Steps

1. ✅ Create your first tenant
2. ✅ Set up local domain
3. ✅ Add tenant-specific models
4. ✅ Create tenant dashboard
5. ✅ Add tenant-specific routes
6. ✅ Test data isolation

## 📚 Resources

- [Spatie Multitenancy Docs](https://spatie.be/docs/laravel-multitenancy/v4/introduction)
- See `MULTITENANCY_GUIDE.md` for detailed documentation


