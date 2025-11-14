<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Spatie\Multitenancy\Concerns\UsesMultitenancyConfig;
use Symfony\Component\HttpFoundation\Response;

class IdentifyTenant
{
    use UsesMultitenancyConfig;

    public function handle(Request $request, Closure $next): Response
    {
        $tenantFinder = app($this->tenantFinderClass());

        // Only try to find tenant if not accessing from main domain
        // This prevents unnecessary tenant lookup on main domain
        $host = $request->getHost();
        $mainDomain = parse_url(config('app.url'), PHP_URL_HOST);
        
        // If APP_URL is not set or host is main domain, skip tenant identification
        if (!$mainDomain || $host === $mainDomain) {
            return $next($request);
        }

        // For subdomains, try to find and set tenant
        if ($tenant = $tenantFinder->findForRequest($request)) {
            $tenant->makeCurrent();
        }

        return $next($request);
    }

    protected function tenantFinderClass(): string
    {
        return config('multitenancy.tenant_finder') ?? \Spatie\Multitenancy\TenantFinder\TenantFinder::class;
    }
}

