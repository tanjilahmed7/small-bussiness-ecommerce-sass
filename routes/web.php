<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

// Root route - only accessible from main domain (landlord) or valid tenant domains
Route::get('/', function () {
    // Check if we're on a tenant domain
    $tenant = \Spatie\Multitenancy\Models\Tenant::current();
    
    if ($tenant) {
        // Tenant domain - redirect authenticated users to dashboard, others to login
        if (auth()->check()) {
            return redirect()->route('dashboard');
        }
        
        // Show tenant welcome page with login option
        return Inertia::render('welcome', [
            'canRegister' => false, // Disable registration on tenant domains
            'tenant' => $tenant,
        ]);
    }
    
    // Main domain - show landlord welcome
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

// Dashboard route - handles both landlord and tenant based on domain
// This single route handles both cases to avoid route conflicts
Route::middleware(['auth', 'verified'])->get('dashboard', function () {
    $host = request()->getHost();
    $mainDomain = parse_url(config('app.url'), PHP_URL_HOST);
    
    // If APP_URL is not set or doesn't match, use host-based detection
    if (!$mainDomain) {
        // Check if it's a subdomain by counting dots
        $parts = explode('.', $host);
        $isSubdomain = count($parts) >= 3;
        
        if ($isSubdomain) {
            // This is a subdomain - show tenant dashboard
            $tenant = \Spatie\Multitenancy\Models\Tenant::current();
            if (!$tenant) {
                abort(404, 'Tenant not found');
            }
            
            // Get tenant statistics
            $tenant->execute(function () use ($tenant, &$stats) {
                $stats = [
                    'totalUsers' => \App\Models\User::count(),
                    'activeUsers' => \App\Models\User::whereNotNull('email_verified_at')->count(),
                    'customDomains' => $tenant->customDomains()->where('is_verified', true)->count(),
                ];
            });
            
            return Inertia::render('tenant/dashboard', [
                'tenant' => $tenant,
                'stats' => $stats ?? [],
            ]);
        } else {
            // Main domain - show landlord dashboard
            $stats = [
                'totalTenants' => \App\Models\Tenant::count(),
                'activeTenants' => \App\Models\Tenant::whereNotNull('database')->count(),
                'totalUsers' => \App\Models\User::count(),
                'totalDatabases' => \App\Models\Tenant::whereNotNull('database')->count(),
            ];
            
            return Inertia::render('dashboard', [
                'stats' => $stats,
            ]);
        }
    }
    
    $isMainDomain = $host === $mainDomain;
    
    if ($isMainDomain) {
        // Landlord dashboard
        $stats = [
            'totalTenants' => \App\Models\Tenant::count(),
            'activeTenants' => \App\Models\Tenant::whereNotNull('database')->count(),
            'totalUsers' => \App\Models\User::count(),
            'totalDatabases' => \App\Models\Tenant::whereNotNull('database')->count(),
        ];
        
        return Inertia::render('dashboard', [
            'stats' => $stats,
        ]);
    } else {
        // Tenant dashboard
        $tenant = \Spatie\Multitenancy\Models\Tenant::current();
        if (!$tenant) {
            abort(404, 'Tenant not found');
        }
        
        // Get tenant statistics
        $tenant->execute(function () use ($tenant, &$stats) {
            $stats = [
                'totalUsers' => \App\Models\User::count(),
                'activeUsers' => \App\Models\User::whereNotNull('email_verified_at')->count(),
                'customDomains' => $tenant->customDomains()->where('is_verified', true)->count(),
            ];
        });
        
        return Inertia::render('tenant/dashboard', [
            'tenant' => $tenant,
            'stats' => $stats ?? [],
        ]);
    }
})->name('dashboard');

// Landlord routes (tenant management) - should NOT use tenant middleware
// Only accessible from main domain (not subdomains)
// EnsureLandlordDomain must run BEFORE auth to block subdomains immediately
Route::middleware(['landlord.domain', 'auth', 'verified'])->group(function () {
    Route::resource('tenants', \App\Http\Controllers\TenantController::class);
    
    // Custom domain management
    Route::get('tenants/{tenant}/custom-domains', [\App\Http\Controllers\CustomDomainController::class, 'index'])
        ->name('tenants.custom-domains');
    Route::post('tenants/{tenant}/custom-domains', [\App\Http\Controllers\CustomDomainController::class, 'store'])
        ->name('tenants.custom-domains.store');
    Route::delete('tenants/{tenant}/custom-domains/{customDomain}', [\App\Http\Controllers\CustomDomainController::class, 'destroy'])
        ->name('tenants.custom-domains.destroy');
});

// Custom domain verification (public route, no auth required)
Route::get('custom-domains/verify/{token}', [\App\Http\Controllers\CustomDomainController::class, 'verify'])
    ->name('custom-domains.verify');

// Tenant routes (application routes) - will use tenant middleware
// These routes will only work when accessed via a tenant domain
// Example: tenant1.example.com/tenant-route
// Note: EnsureTenantDomain middleware will abort if no tenant is found
Route::middleware(['auth', 'verified', \App\Http\Middleware\EnsureTenantDomain::class])->group(function () {
    // Add more tenant-specific routes here
});

require __DIR__.'/settings.php';
