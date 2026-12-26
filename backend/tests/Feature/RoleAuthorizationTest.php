<?php

namespace Tests\Feature;

use App\Enums\TicketStatus;
use App\Enums\UserRole;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoleAuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->withHeader('Origin', 'http://localhost:5173');
    }

    public function test_agents_cannot_manage_agent_accounts(): void
    {
        $agent = User::factory()->create(['role' => UserRole::AGENT]);

        $this->actingAs($agent)
            ->getJson('/api/agents')
            ->assertForbidden();

        $this->actingAs($agent)
            ->postJson('/api/agents', [])
            ->assertForbidden();
    }

    public function test_admin_can_create_an_agent_but_cannot_assign_admin_role(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN]);

        $this->actingAs($admin)
            ->postJson('/api/agents', [
                'name' => 'New Agent',
                'email' => 'agent@example.com',
                'password' => 'long-secure-password',
                'password_confirmation' => 'long-secure-password',
                'role' => 'admin',
            ])
            ->assertCreated()
            ->assertJsonPath('agent.role', 'agent')
            ->assertJsonMissingPath('agent.password');
    }

    public function test_agents_only_list_and_view_tickets_assigned_to_them(): void
    {
        $agent = User::factory()->create(['role' => UserRole::AGENT]);
        $otherAgent = User::factory()->create(['role' => UserRole::AGENT]);
        $assignedTicket = $this->createTicket($agent);
        $otherTicket = $this->createTicket($otherAgent);

        $this->actingAs($agent)
            ->getJson('/api/tickets')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $assignedTicket->id);

        $this->actingAs($agent)
            ->getJson("/api/tickets/{$otherTicket->id}")
            ->assertForbidden();

        $this->actingAs($agent)
            ->deleteJson("/api/tickets/{$assignedTicket->id}")
            ->assertForbidden();
    }

    public function test_agents_can_update_limited_fields_but_cannot_reassign_tickets(): void
    {
        $agent = User::factory()->create(['role' => UserRole::AGENT]);
        $otherAgent = User::factory()->create(['role' => UserRole::AGENT]);
        $ticket = $this->createTicket($agent);

        $this->actingAs($agent)
            ->patchJson("/api/tickets/{$ticket->id}", [
                'status' => TicketStatus::RESOLVED->value,
                'suggested_reply' => 'We have resolved the issue.',
            ])
            ->assertOk()
            ->assertJsonPath('ticket.status', TicketStatus::RESOLVED->value);

        $this->actingAs($agent)
            ->patchJson("/api/tickets/{$ticket->id}/assignment", [
                'user_id' => $otherAgent->id,
            ])
            ->assertForbidden();

        $this->actingAs($agent)
            ->patchJson("/api/tickets/{$ticket->id}", [
                'user_id' => $otherAgent->id,
            ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('user_id');

        $this->assertDatabaseHas('tickets', [
            'id' => $ticket->id,
            'user_id' => $agent->id,
        ]);
    }

    public function test_admin_can_reassign_tickets(): void
    {
        $admin = User::factory()->create(['role' => UserRole::ADMIN]);
        $agent = User::factory()->create(['role' => UserRole::AGENT]);
        $newAssignee = User::factory()->create(['role' => UserRole::AGENT]);
        $ticket = $this->createTicket($agent);

        $this->actingAs($admin)
            ->patchJson("/api/tickets/{$ticket->id}/assignment", [
                'user_id' => $newAssignee->id,
            ])
            ->assertOk()
            ->assertJsonPath('ticket.user_id', $newAssignee->id);
    }

    private function createTicket(User $assignee): Ticket
    {
        return Ticket::query()->create([
            'user_id' => $assignee->id,
            'email_subject' => 'A customer issue',
            'customer_email' => 'customer@example.com',
            'original_email' => 'I need help with my order.',
            'category' => 'orders',
            'summary' => 'The customer needs help with an order.',
        ]);
    }
}
