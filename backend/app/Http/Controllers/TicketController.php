<?php

namespace App\Http\Controllers;

use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use App\Enums\UserRole;
use App\Models\Ticket;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class TicketController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $this->authorize('viewAny', Ticket::class);

        $isAdmin = $request->user()->role === UserRole::ADMIN;

        $validated = $request->validate([
            'q' => ['sometimes', 'string', 'max:255'],
            'status' => ['sometimes', Rule::enum(TicketStatus::class)],
            'priority' => ['sometimes', Rule::enum(TicketPriority::class)],
            'category' => ['sometimes', 'string', 'max:255'],
            'user_id' => $isAdmin
                ? ['sometimes', 'integer', Rule::exists('users', 'id')->where('role', UserRole::AGENT->value)]
                : ['missing'],
            'date_from' => ['sometimes', 'date'],
            'date_to' => ['sometimes', 'date', 'after_or_equal:date_from'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
            'page' => ['sometimes', 'integer', 'min:1'],
        ]);

        $tickets = Ticket::query()
            ->with('user:id,name,email')

            // Agents only see their assigned tickets.
            ->when(
                !$isAdmin,
                fn (Builder $query) => $query->where(
                    'user_id',
                    $request->user()->id
                )
            )

            // Admin can filter tickets by assigned agent.
            ->when(
                $isAdmin && isset($validated['user_id']),
                fn (Builder $query) => $query->where(
                    'user_id',
                    $validated['user_id']
                )
            )

            // Search across relevant ticket fields.
            ->when(
                isset($validated['q']),
                function (Builder $query) use ($validated): void {
                    $search = mb_strtolower($validated['q']);
                    $term = '%' . $search . '%';

                    $query->where(function (Builder $query) use ($term): void {
                        $query->whereRaw('LOWER(email_subject) LIKE ?', [$term])
                            ->orWhereRaw('LOWER(customer_email) LIKE ?', [$term])
                            ->orWhereRaw('LOWER(summary) LIKE ?', [$term])
                            ->orWhereRaw('LOWER(order_reference) LIKE ?', [$term])
                            ->orWhereRaw('LOWER(category) LIKE ?', [$term]);
                    });
                }
            )

            ->when(
                isset($validated['status']),
                fn (Builder $query) => $query->where(
                    'status',
                    $validated['status']
                )
            )

            ->when(
                isset($validated['priority']),
                fn (Builder $query) => $query->where(
                    'priority',
                    $validated['priority']
                )
            )

            ->when(
                isset($validated['category']),
                fn (Builder $query) => $query->where(
                    'category',
                    $validated['category']
                )
            )

            ->when(
                isset($validated['date_from']),
                fn (Builder $query) => $query->whereDate(
                    'created_at',
                    '>=',
                    $validated['date_from']
                )
            )

            ->when(
                isset($validated['date_to']),
                fn (Builder $query) => $query->whereDate(
                    'created_at',
                    '<=',
                    $validated['date_to']
                )
            )

            ->latest()
            ->paginate($validated['per_page'] ?? 20)
            ->withQueryString();

        return response()->json($tickets);
    }

    public function store(Request $request): JsonResponse
    {
        $this->authorize('create', Ticket::class);

        $isAdmin = $request->user()->role === UserRole::ADMIN;

        $validated = $request->validate([
            'email_subject' => ['required', 'string', 'max:255'],
            'customer_email' => ['required', 'email', 'max:255'],
            'original_email' => ['required', 'string'],
            'category' => ['required', 'string', 'max:255'],
            'summary' => ['required', 'string'],
            'priority' => ['sometimes', Rule::enum(TicketPriority::class)],
            'order_reference' => ['nullable', 'string', 'max:255'],
            'product_name' => ['nullable', 'string', 'max:255'],
            'suggested_action' => ['nullable', 'string'],
            'missing_information' => ['nullable', 'array'],
            'suggested_reply' => ['nullable', 'string'],
            'status' => ['sometimes', Rule::enum(TicketStatus::class)],
            'user_id' => $isAdmin
                ? [
                    'required',
                    'integer',
                    Rule::exists('users', 'id')
                        ->where('role', UserRole::AGENT->value),
                ]
                : ['missing'],
        ]);

        $validated['user_id'] ??= $request->user()->id;

        $ticket = Ticket::query()->create($validated);

        return response()->json([
            'ticket' => $ticket->load('user:id,name,email'),
        ], 201);
    }

    public function show(Ticket $ticket): JsonResponse
    {
        $this->authorize('view', $ticket);

        return response()->json([
            'ticket' => $ticket->load('user:id,name,email'),
        ]);
    }

    public function update(Request $request, Ticket $ticket): JsonResponse
    {
        $this->authorize('update', $ticket);

        $isAdmin = $request->user()->role === UserRole::ADMIN;

        $rules = $isAdmin
            ? [
                'email_subject' => ['sometimes', 'required', 'string', 'max:255'],
                'customer_email' => ['sometimes', 'required', 'email', 'max:255'],
                'original_email' => ['sometimes', 'required', 'string'],
                'category' => ['sometimes', 'required', 'string', 'max:255'],
                'summary' => ['sometimes', 'required', 'string'],
                'priority' => ['sometimes', Rule::enum(TicketPriority::class)],
                'order_reference' => ['sometimes', 'nullable', 'string', 'max:255'],
                'product_name' => ['sometimes', 'nullable', 'string', 'max:255'],
                'suggested_action' => ['sometimes', 'nullable', 'string'],
                'missing_information' => ['sometimes', 'nullable', 'array'],
                'suggested_reply' => ['sometimes', 'nullable', 'string'],
                'status' => ['sometimes', Rule::enum(TicketStatus::class)],
                'user_id' => [
                    'sometimes',
                    'required',
                    'integer',
                    Rule::exists('users', 'id')
                        ->where('role', UserRole::AGENT->value),
                ],
            ]
            : [
                'status' => ['sometimes', Rule::enum(TicketStatus::class)],
                'suggested_reply' => ['sometimes', 'nullable', 'string'],
                'user_id' => ['missing'],
                'email_subject' => ['missing'],
                'customer_email' => ['missing'],
                'original_email' => ['missing'],
                'category' => ['missing'],
                'summary' => ['missing'],
                'priority' => ['missing'],
                'order_reference' => ['missing'],
                'product_name' => ['missing'],
                'suggested_action' => ['missing'],
                'missing_information' => ['missing'],
            ];

        $validated = $request->validate($rules);

        $ticket->update($validated);

        return response()->json([
            'ticket' => $ticket->refresh()->load('user:id,name,email'),
        ]);
    }

    public function assign(Request $request, Ticket $ticket): JsonResponse
    {
        $this->authorize('assign', $ticket);

        $validated = $request->validate([
            'user_id' => [
                'required',
                'integer',
                Rule::exists('users', 'id')
                    ->where('role', UserRole::AGENT->value),
            ],
        ]);

        $ticket->update(['user_id' => $validated['user_id']]);

        return response()->json([
            'ticket' => $ticket->refresh()->load('user:id,name,email'),
        ]);
    }

    public function destroy(Ticket $ticket): Response
    {
        $this->authorize('delete', $ticket);

        $ticket->delete();

        return response()->noContent();
    }
}
