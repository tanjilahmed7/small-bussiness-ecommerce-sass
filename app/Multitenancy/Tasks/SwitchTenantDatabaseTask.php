<?php

namespace App\Multitenancy\Tasks;

use Spatie\Multitenancy\Models\Tenant;
use Spatie\Multitenancy\Tasks\SwitchTenantDatabaseTask as BaseSwitchTenantDatabaseTask;

class SwitchTenantDatabaseTask extends BaseSwitchTenantDatabaseTask
{
    protected function makeCurrentConnection(Tenant $tenant): void
    {
        $tenantDatabaseName = $tenant->database;

        if ($tenantDatabaseName) {
            parent::makeCurrentConnection($tenant);
        }
    }
}


