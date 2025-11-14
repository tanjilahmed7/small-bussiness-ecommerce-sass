<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Spatie\Multitenancy\Concerns\UsesMultitenancyConfig;
use Spatie\Multitenancy\Models\Tenant;
use Symfony\Component\HttpFoundation\Response;

class EnsureTenantDomain
{
    use UsesMultitenancyConfig;

    /**
     * Ensure that tenant routes are only accessible from tenant domains.
     * This middleware provides better error handling than NeedsTenant.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $host = $request->getHost();
        $mainDomain = parse_url(config('app.url'), PHP_URL_HOST);
        
        // If accessing from main domain, abort - tenant routes not accessible
        if ($mainDomain && $host === $mainDomain) {
            abort(404, 'Tenant routes are only accessible from tenant domains.');
        }

        // Check if tenant is already current
        $tenant = Tenant::current();
        
        if (!$tenant) {
            // Try to find tenant using the configured tenant finder
            $tenantFinder = app($this->tenantFinderClass());
            $tenant = $tenantFinder->findForRequest($request);
            
            if ($tenant) {
                $tenant->makeCurrent();
            } else {
                // No tenant found - abort instead of throwing exception
                abort(404, 'Tenant not found for this domain.');
            }
        }

        return $next($request);
    }

    protected function tenantFinderClass(): string
    {
        return config('multitenancy.tenant_finder') ?? \Spatie\Multitenancy\TenantFinder\TenantFinder::class;
    }
}

