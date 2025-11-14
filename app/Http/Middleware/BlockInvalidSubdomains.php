<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class BlockInvalidSubdomains
{
    /**
     * Block access from invalid subdomains (subdomains that don't have a tenant).
     * This prevents random subdomains from accessing the application.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $host = $request->getHost();
        $mainDomain = parse_url(config('app.url'), PHP_URL_HOST) ?: $request->getHost();

        // If accessing from main domain, allow
        if ($host === $mainDomain) {
            return $next($request);
        }

        // If it's a subdomain, check if it's a valid tenant
        $tenantModel = app(\Spatie\Multitenancy\Contracts\IsTenant::class);
        
        // Extract subdomain
        $parts = explode('.', $host);
        $subdomain = count($parts) >= 3 ? $parts[0] : null;

        if ($subdomain) {
            // First check custom domains
            $customDomain = \App\Models\CustomDomain::where('domain', $host)
                ->where('is_verified', true)
                ->first();
            
            if ($customDomain) {
                // Valid custom domain - allow
                return $next($request);
            }

            // Check if tenant exists with this domain or subdomain
            $tenant = $tenantModel::where('domain', $host)
                ->orWhere('domain', $subdomain)
                ->first();

            if (!$tenant) {
                // Invalid subdomain - block access
                abort(404, 'Invalid tenant domain. This subdomain does not exist.');
            }
        } else {
            // Not a subdomain - could be a custom domain
            $customDomain = \App\Models\CustomDomain::where('domain', $host)
                ->where('is_verified', true)
                ->first();
            
            if ($customDomain) {
                // Valid custom domain - allow
                return $next($request);
            }
        }

        return $next($request);
    }
}

