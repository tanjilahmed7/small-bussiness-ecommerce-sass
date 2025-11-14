<?php

namespace App\Multitenancy\TenantFinder;

use Illuminate\Http\Request;
use Spatie\Multitenancy\Contracts\IsTenant;
use Spatie\Multitenancy\TenantFinder\TenantFinder;

class DomainTenantFinder extends TenantFinder
{
    public function findForRequest(Request $request): ?IsTenant
    {
        $host = $request->getHost();
        $mainDomain = parse_url(config('app.url'), PHP_URL_HOST) ?: $request->getHost();

        // If accessing from main domain, don't find a tenant (landlord access)
        if ($host === $mainDomain) {
            return null;
        }

        $tenantModel = app(IsTenant::class);

        // First, check custom domains (verified custom domains take priority)
        $customDomain = \App\Models\CustomDomain::where('domain', $host)
            ->where('is_verified', true)
            ->first();
        
        if ($customDomain && $customDomain->tenant) {
            return $customDomain->tenant;
        }

        // Try to find tenant by exact domain match (subdomain on main domain)
        $tenant = $tenantModel::where('domain', $host)->first();
        
        if ($tenant) {
            return $tenant;
        }

        // If not found, try to match by subdomain
        // Extract subdomain (e.g., "test" from "test.spatie-laravel-multitenancy.test")
        $parts = explode('.', $host);
        if (count($parts) >= 3) {
            $subdomain = $parts[0];
            $tenant = $tenantModel::where('domain', $subdomain)->first();
            
            if ($tenant) {
                return $tenant;
            }
        }

        // Try whereDomain scope if available
        if (method_exists($tenantModel, 'whereDomain')) {
            return $tenantModel::whereDomain($host)->first();
        }

        return null;
    }
}

