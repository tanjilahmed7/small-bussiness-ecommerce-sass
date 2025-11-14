<?php

namespace App\Multitenancy\Tasks;

use Spatie\Multitenancy\Contracts\IsTenant;
use Spatie\Multitenancy\Tasks\SwitchTenantTask;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Config;

class SwitchTenantStorageTask implements SwitchTenantTask
{
    /**
     * Store original disk configurations.
     */
    protected array $originalConfigs = [];

    /**
     * Make the tenant's storage paths active.
     */
    public function makeCurrent(IsTenant $tenant): void
    {
        $tenantId = $tenant->getKey();
        
        // Update the root paths for each disk to include tenant ID
        $this->updateDiskConfig('local', $tenantId);
        $this->updateDiskConfig('public', $tenantId);
        
        // If using S3, you can prefix the path instead
        if (config('filesystems.default') === 's3') {
            $this->updateS3DiskConfig($tenantId);
        }
        
        // Clear resolved Storage instances so they pick up the new config
        $this->clearStorageInstances();
    }

    /**
     * Forget the tenant's storage paths.
     */
    public function forgetCurrent(): void
    {
        // Reset to default storage paths
        $this->resetDiskConfig('local');
        $this->resetDiskConfig('public');
        
        if (config('filesystems.default') === 's3') {
            $this->resetS3DiskConfig();
        }
        
        // Clear resolved Storage instances
        $this->clearStorageInstances();
    }

    /**
     * Update disk configuration to use tenant-specific path.
     */
    protected function updateDiskConfig(string $disk, int|string $tenantId): void
    {
        $configKey = "filesystems.disks.{$disk}";
        $originalConfig = Config::get($configKey);
        
        // Store original config if not already stored
        if (!isset($this->originalConfigs[$disk])) {
            $this->originalConfigs[$disk] = $originalConfig;
        }
        
        // Set tenant-specific root path
        $originalRoot = $originalConfig['root'] ?? storage_path('app');
        $tenantRoot = $originalRoot . '/tenants/' . $tenantId;
        
        // Update config
        Config::set("{$configKey}.root", $tenantRoot);
        
        // Ensure the directory exists
        if (!is_dir($tenantRoot)) {
            mkdir($tenantRoot, 0755, true);
        }
    }

    /**
     * Reset disk configuration to original path.
     */
    protected function resetDiskConfig(string $disk): void
    {
        if (!isset($this->originalConfigs[$disk])) {
            return;
        }
        
        $configKey = "filesystems.disks.{$disk}";
        Config::set($configKey, $this->originalConfigs[$disk]);
        unset($this->originalConfigs[$disk]);
    }

    /**
     * Update S3 disk configuration to use tenant-specific prefix.
     */
    protected function updateS3DiskConfig(int|string $tenantId): void
    {
        $configKey = "filesystems.disks.s3";
        $originalConfig = Config::get($configKey);
        
        // Store original config if not already stored
        if (!isset($this->originalConfigs['s3'])) {
            $this->originalConfigs['s3'] = $originalConfig;
        }
        
        // Set tenant-specific root prefix for S3
        $originalRoot = $originalConfig['root'] ?? '';
        $tenantRoot = ($originalRoot ? $originalRoot . '/' : '') . 'tenants/' . $tenantId;
        
        Config::set("{$configKey}.root", $tenantRoot);
    }

    /**
     * Reset S3 disk configuration to original prefix.
     */
    protected function resetS3DiskConfig(): void
    {
        $this->resetDiskConfig('s3');
    }

    /**
     * Clear resolved Storage instances so they pick up new configuration.
     */
    protected function clearStorageInstances(): void
    {
        // Clear the Storage manager instance
        app()->forgetInstance('filesystem');
        
        // Clear resolved disk instances
        Storage::clearResolvedInstances();
    }
}

