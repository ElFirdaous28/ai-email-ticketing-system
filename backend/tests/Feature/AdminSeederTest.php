<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Database\Seeders\AdminSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use RuntimeException;
use Tests\TestCase;

class AdminSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_creates_the_configured_admin_idempotently(): void
    {
        config()->set('auth.initial_admin', [
            'name' => 'System Administrator',
            'email' => 'admin@example.com',
            'password' => 'secure-password-123',
        ]);

        $this->seed(AdminSeeder::class);
        $this->seed(AdminSeeder::class);

        $this->assertDatabaseCount('users', 1);

        $admin = User::query()->firstOrFail();
        $this->assertSame('System Administrator', $admin->name);
        $this->assertSame(UserRole::ADMIN, $admin->role);
        $this->assertTrue(Hash::check('secure-password-123', $admin->password));
    }

    public function test_it_rejects_invalid_admin_configuration(): void
    {
        config()->set('auth.initial_admin', [
            'name' => 'System Administrator',
            'email' => 'invalid-email',
            'password' => 'short',
        ]);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('Set ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD');

        $this->seed(AdminSeeder::class);
    }
}
