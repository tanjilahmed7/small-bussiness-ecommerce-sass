<?php

namespace App\Actions\Fortify;

use App\Models\User;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules;

    /**
     * Validate and create a newly registered user.
     *
     * @param  array<string, string>  $input
     */
    public function create(array $input): User
    {
        // Get current tenant if exists
        $tenant = \Spatie\Multitenancy\Models\Tenant::current();
        
        // Determine which connection to use
        // If tenant is current, use tenant connection, otherwise use default
        $connection = $tenant && $tenant->database
            ? config('multitenancy.tenant_database_connection_name', 'tenant')
            : config('database.default');

        Validator::make($input, [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                // User model automatically uses tenant connection when tenant is current
                Rule::unique(User::class),
            ],
            'password' => $this->passwordRules(),
        ])->validate();

        // Create user in the correct database (tenant or landlord)
        // The User model's getConnectionName() will automatically use tenant connection
        // when tenant is current, so we can use User::create() directly
        return User::create([
            'name' => $input['name'],
            'email' => $input['email'],
            'password' => $input['password'],
        ]);
    }
}
