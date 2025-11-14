<?php

namespace App\Models;

use Spatie\Multitenancy\Models\Tenant as SpatieTenant;

class Tenant extends SpatieTenant
{
    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'domain',
        'database',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }

    /**
     * Get the database name for this tenant.
     * Spatie uses this method to determine which database to switch to.
     *
     * @return string
     */
    public function getDatabaseName(): string
    {
        return $this->database ?? '';
    }

    /**
     * Get the custom domains for this tenant.
     */
    public function customDomains()
    {
        return $this->hasMany(CustomDomain::class);
    }

    /**
     * Get verified custom domains for this tenant.
     */
    public function verifiedCustomDomains()
    {
        return $this->hasMany(CustomDomain::class)->where('is_verified', true);
    }
}

