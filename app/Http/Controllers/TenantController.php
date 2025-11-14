<?php

namespace App\Http\Controllers;

use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TenantController extends Controller
{
    /**
     * Display a listing of the tenants.
     */
    public function index(): Response
    {
        $tenants = Tenant::with('customDomains')->latest()->get();

        return Inertia::render('tenants/index', [
            'tenants' => $tenants,
        ]);
    }

    /**
     * Show the form for creating a new tenant.
     */
    public function create(): Response
    {
        return Inertia::render('tenants/create');
    }

    /**
     * Store a newly created tenant in storage.
     */
    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'domain' => ['nullable', 'string', 'max:255', 'unique:tenants,domain'],
            'database' => ['required', 'string', 'max:255'], // Make database required
        ]);

        // Auto-generate domain from name if not provided
        // This ensures subdomain-based tenant identification works
        if (empty($validated['domain']) && !empty($validated['name'])) {
            $validated['domain'] = strtolower(str_replace(' ', '', $validated['name']));
            
            // Check if auto-generated domain is unique
            if (Tenant::where('domain', $validated['domain'])->exists()) {
                // If not unique, append a number
                $counter = 1;
                $originalDomain = $validated['domain'];
                while (Tenant::where('domain', $validated['domain'])->exists()) {
                    $validated['domain'] = $originalDomain . $counter;
                    $counter++;
                }
            }
        }

        $tenant = Tenant::create($validated);

        // If database name is provided, create the tenant database and run migrations
        if ($validated['database']) {
            try {
                $this->createTenantDatabase($tenant);
                return redirect()->route('tenants.index')
                    ->with('success', 'Tenant created successfully. Database created and migrations completed.');
            } catch (\Exception $e) {
                // If database creation/migration fails, delete the tenant record
                $tenant->delete();
                return redirect()->back()
                    ->withInput()
                    ->withErrors(['database' => 'Failed to create database or run migrations: ' . $e->getMessage()]);
            }
        }

        return redirect()->route('tenants.index')
            ->with('success', 'Tenant created successfully.');
    }

    /**
     * Create database for tenant and run migrations.
     */
    protected function createTenantDatabase(Tenant $tenant): void
    {
        $databaseName = $tenant->database;
        
        if (!$databaseName) {
            return;
        }

        try {
            // Create the database
            $connection = config('database.default');
            $host = config("database.connections.{$connection}.host");
            $port = config("database.connections.{$connection}.port");
            $username = config("database.connections.{$connection}.username");
            $password = config("database.connections.{$connection}.password");
            $socket = config("database.connections.{$connection}.unix_socket");

            // Connect without database to create it
            $pdo = new \PDO(
                "mysql:host={$host}" . ($port ? ";port={$port}" : '') . ($socket ? ";unix_socket={$socket}" : ''),
                $username,
                $password
            );

            $pdo->exec("CREATE DATABASE IF NOT EXISTS `{$databaseName}` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci");

            // Make tenant current and run migrations
            $tenant->makeCurrent();
            
            try {
                // Run migrations in tenant context
                // Exclude landlord migrations - they should only run in landlord database
                $tenant->execute(function () {
                    // Get all migration files except landlord migrations
                    $migrationPath = database_path('migrations');
                    $landlordPath = database_path('migrations/landlord');
                    
                    // Run migrations excluding the landlord directory
                    \Artisan::call('migrate', [
                        '--force' => true,
                        '--database' => 'tenant',
                        '--path' => 'database/migrations', // Only run migrations from main directory
                    ]);
                });
                
                \Log::info("Successfully ran migrations for tenant {$tenant->id} (database: {$databaseName})");
                
                // Create default admin user for the tenant
                $this->createDefaultAdminUser($tenant);
                
            } catch (\Exception $e) {
                // Log the error but don't fail tenant creation
                \Log::error("Failed to run migrations for tenant {$tenant->id} (database: {$databaseName}): " . $e->getMessage());
                \Log::error("Migration error trace: " . $e->getTraceAsString());
                // Re-throw to show error to user
                Tenant::forgetCurrent();
                throw new \Exception("Failed to run migrations for tenant: " . $e->getMessage(), 0, $e);
            }
            
            Tenant::forgetCurrent();
        } catch (\Exception $e) {
            \Log::error("Failed to create database for tenant {$tenant->id}: " . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Create a default admin user for the tenant.
     */
    protected function createDefaultAdminUser(Tenant $tenant): void
    {
        $tenant->execute(function () use ($tenant) {
            // Check if users table exists
            if (!\Schema::hasTable('users')) {
                \Log::warning("Users table does not exist for tenant {$tenant->id}, skipping admin user creation");
                return;
            }

            // Generate admin email based on tenant domain or name
            $adminEmail = 'admin@' . ($tenant->domain ?? strtolower(str_replace(' ', '', $tenant->name)) . '.com');
            
            // Check if admin user already exists
            $existingUser = \App\Models\User::where('email', $adminEmail)->first();

            if ($existingUser) {
                \Log::info("Admin user already exists for tenant {$tenant->id}: {$adminEmail}");
                return;
            }

            // Create default admin user
            $user = \App\Models\User::create([
                'name' => 'Admin',
                'email' => $adminEmail,
                'password' => \Hash::make('password'), // Default password - should be changed on first login
                'email_verified_at' => now(),
            ]);

            \Log::info("Created default admin user for tenant {$tenant->id}: {$adminEmail} (password: password)");
        });
    }

    /**
     * Display the specified tenant.
     */
    public function show(Tenant $tenant): Response
    {
        return Inertia::render('tenants/show', [
            'tenant' => $tenant,
        ]);
    }

    /**
     * Show the form for editing the specified tenant.
     */
    public function edit(Tenant $tenant): Response
    {
        return Inertia::render('tenants/edit', [
            'tenant' => $tenant,
        ]);
    }

    /**
     * Update the specified tenant in storage.
     */
    public function update(Request $request, Tenant $tenant): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'domain' => ['nullable', 'string', 'max:255', 'unique:tenants,domain,' . $tenant->id],
            'database' => ['nullable', 'string', 'max:255'],
        ]);

        $tenant->update($validated);

        return redirect()->route('tenants.index')
            ->with('success', 'Tenant updated successfully.');
    }

    /**
     * Remove the specified tenant from storage.
     */
    public function destroy(Tenant $tenant): RedirectResponse
    {
        $tenant->delete();

        return redirect()->route('tenants.index')
            ->with('success', 'Tenant deleted successfully.');
    }
}

