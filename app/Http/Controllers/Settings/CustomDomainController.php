<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\CustomDomain;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomDomainController extends Controller
{
    /**
     * Display the custom domains management page for the current tenant.
     */
    public function index(): Response
    {
        $tenant = \Spatie\Multitenancy\Models\Tenant::current();

        if (!$tenant) {
            abort(404, 'Tenant not found');
        }

        $customDomains = $tenant->customDomains()->latest()->get();

        return Inertia::render('settings/custom-domains', [
            'tenant' => $tenant,
            'customDomains' => $customDomains,
        ]);
    }

    /**
     * Store a newly created custom domain for the current tenant.
     */
    public function store(Request $request): RedirectResponse
    {
        $tenant = \Spatie\Multitenancy\Models\Tenant::current();

        if (!$tenant) {
            abort(404, 'Tenant not found');
        }

        $validated = $request->validate([
            'domain' => [
                'required',
                'string',
                'max:255',
                'regex:/^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}$/i', // Valid domain format
                'unique:custom_domains,domain',
            ],
        ]);

        $customDomain = $tenant->customDomains()->create([
            'domain' => strtolower($validated['domain']),
            'is_verified' => false,
        ]);

        return redirect()->back()
            ->with('success', 'Custom domain added. Please configure DNS to verify ownership.');
    }

    /**
     * Remove the specified custom domain.
     */
    public function destroy(CustomDomain $customDomain): RedirectResponse
    {
        $tenant = \Spatie\Multitenancy\Models\Tenant::current();

        if (!$tenant) {
            abort(404, 'Tenant not found');
        }

        // Ensure the custom domain belongs to the current tenant
        if ($customDomain->tenant_id !== $tenant->id) {
            abort(403, 'Unauthorized');
        }

        $customDomain->delete();

        return redirect()->back()
            ->with('success', 'Custom domain removed successfully.');
    }
}


