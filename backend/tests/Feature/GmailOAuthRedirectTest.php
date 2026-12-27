<?php

namespace Tests\Feature;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GmailOAuthRedirectTest extends TestCase
{
    use RefreshDatabase;

    public function test_invalid_oauth_state_returns_to_gmail_settings_with_an_error(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN]);

        $this->actingAs($admin)
            ->get('/api/gmail/callback?state=invalid')
            ->assertRedirect('http://localhost:5173/admin/gmail?gmail=error');
    }

    public function test_denied_oauth_returns_to_gmail_settings_with_a_notice(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN]);

        $this->actingAs($admin)
            ->withSession(['gmail_oauth_state' => 'expected-state'])
            ->get('/api/gmail/callback?state=expected-state&error=access_denied')
            ->assertRedirect('http://localhost:5173/admin/gmail?gmail=denied');
    }

    public function test_agents_cannot_open_admin_gmail_settings_endpoint(): void
    {
        $agent = User::factory()->create(['role' => UserRole::AGENT]);

        $this->actingAs($agent)
            ->getJson('/api/gmail/status')
            ->assertForbidden();
    }
}
