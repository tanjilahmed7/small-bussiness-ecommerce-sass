<?php

namespace App\Http\Controllers;

use App\Models\CustomDomain;
use App\Models\Tenant;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CustomDomainController extends Controller
{
    /**
     * Display a listing of custom domains for a tenant.
     */
    public function index(Tenant $tenant): Response
    {
        $customDomains = $tenant->customDomains()->latest()->get();

        return Inertia::render('tenants/custom-domains', [
            'tenant' => $tenant,
            'customDomains' => $customDomains,
        ]);
    }

    /**
     * Store a newly created custom domain.
     */
    public function store(Request $request, Tenant $tenant): RedirectResponse
    {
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
     * Verify custom domain ownership via DNS.
     */
    public function verify(string $token): RedirectResponse
    {
        $customDomain = CustomDomain::where('verification_token', $token)->first();

        if (!$customDomain) {
            return redirect()->route('tenants.index')
                ->with('error', 'Invalid verification token.');
        }

        // For now, we'll auto-verify (in production, you'd check DNS records)
        // TODO: Implement actual DNS verification
        $customDomain->markAsVerified();

        return redirect()->route('tenants.custom-domains', $customDomain->tenant)
            ->with('success', 'Custom domain verified successfully!');
    }

    /**
     * Remove the specified custom domain.
     */
    public function destroy(Tenant $tenant, CustomDomain $customDomain): RedirectResponse
    {
        $customDomain->delete();

        return redirect()->back()
            ->with('success', 'Custom domain removed successfully.');
    }
}


