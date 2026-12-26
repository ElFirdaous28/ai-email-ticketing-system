<?php

namespace App\Policies;

use App\Enums\UserRole;
use App\Models\Ticket;
use App\Models\User;

class TicketPolicy
{
    public function viewAny(User $user): bool
    {
        return in_array($user->role, [UserRole::ADMIN, UserRole::AGENT], true);
    }

    public function view(User $user, Ticket $ticket): bool
    {
        return $user->role === UserRole::ADMIN || $ticket->user_id === $user->id;
    }

    public function create(User $user): bool
    {
        return in_array($user->role, [UserRole::ADMIN, UserRole::AGENT], true);
    }

    public function update(User $user, Ticket $ticket): bool
    {
        return $user->role === UserRole::ADMIN
            || ($user->role === UserRole::AGENT && $ticket->user_id === $user->id);
    }

    public function assign(User $user, Ticket $ticket): bool
    {
        return $user->role === UserRole::ADMIN;
    }

    public function delete(User $user, Ticket $ticket): bool
    {
        return $user->role === UserRole::ADMIN;
    }
}
