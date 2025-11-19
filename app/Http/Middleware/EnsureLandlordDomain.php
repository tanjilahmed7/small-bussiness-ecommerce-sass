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
        $mainDomain = parse_url(config('app.url'), PHP_URL_HOST) ?: $host;

        // If the request host matches APP_URL's host, always allow it
        if ($host !== $mainDomain) {
            // Otherwise, treat 3+ segments as tenant subdomains
            $parts = explode('.', $host);
            $isSubdomain = count($parts) >= 3;

            if ($isSubdomain) {
                \Log::info('EnsureLandlordDomain: Blocking subdomain', ['host' => $host, 'path' => $request->path()]);
                abort(404, 'Landlord routes are only accessible from the main domain.');
            }
        }

        \Log::info('EnsureLandlordDomain: Allowing main domain', ['host' => $host]);
        return $next($request);
    }
}

