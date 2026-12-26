<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Validator;
use RuntimeException;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $credentials = config('auth.initial_admin');
        $validator = Validator::make($credentials, [
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:12'],
        ]);

        if ($validator->fails()) {
            throw new RuntimeException(
                'Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD (at least 12 characters) in backend/.env, '
                .'then run `php artisan config:clear` and `php artisan db:seed`.',
            );
        }

        $validated = $validator->validated();
        $admin = User::query()->firstOrCreate(
            ['email' => $validated['email']],
            [
                'name' => $validated['name'],
                'password' => $validated['password'],
                'role' => UserRole::ADMIN,
            ],
        );

        if ($admin->role !== UserRole::ADMIN) {
            throw new RuntimeException('The configured bootstrap admin email belongs to a non-admin account.');
        }
    }
}
