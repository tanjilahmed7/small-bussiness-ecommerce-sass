<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureLandlordDomain
{
    /**
     * Ensure that landlord routes are only accessible from the main domain.
     * This prevents subdomains from accessing admin/landlord routes.
     * 
     * This middleware MUST run before 'auth' middleware to block subdomains immediately.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $host = $request->getHost();
        
        // Check if this is a subdomain by counting dots
        // Main domain: "spatie-laravel-multitenancy.test" (2 parts)
        // Subdomain: "test.spatie-laravel-multitenancy.test" (3+ parts)
        $parts = explode('.', $host);
        $isSubdomain = count($parts) >= 3;
        
        // If host has 3 or more parts, it's a subdomain
        // Block ALL subdomains from accessing landlord routes
        if ($isSubdomain) {
            // This is a subdomain - landlord routes are NOT accessible from subdomains
            // Use abort() which properly throws HttpException and stops middleware chain
            \Log::info('EnsureLandlordDomain: Blocking subdomain', ['host' => $host, 'path' => $request->path()]);
            abort(404, 'Landlord routes are only accessible from the main domain.');
        }

        \Log::info('EnsureLandlordDomain: Allowing main domain', ['host' => $host]);
        return $next($request);
    }
}

