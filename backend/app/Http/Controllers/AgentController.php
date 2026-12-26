<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AgentController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'data' => User::query()
                ->where('role', UserRole::AGENT)
                ->orderBy('name')
                ->get(['id', 'name', 'email', 'created_at']),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:12', 'confirmed'],
        ]);

        $agent = User::create([
            ...$validated,
            'role' => UserRole::AGENT,
        ]);

        return response()->json([
            'message' => 'Agent account created successfully.',
            'agent' => $agent,
        ], 201);
    }

    public function update(Request $request, User $agent): JsonResponse
    {
        abort_unless($agent->role === UserRole::AGENT, 404);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => [
                'sometimes',
                'required',
                'email',
                Rule::unique('users', 'email')->ignore($agent->id),
            ],
            'password' => ['sometimes', 'required', 'string', 'min:12', 'confirmed'],
        ]);

        $agent->update($validated);

        return response()->json([
            'agent' => $agent->refresh(),
        ]);
    }

    public function destroy(User $agent): Response
    {
        DB::transaction(function () use ($agent): void {
            $agent = User::query()
                ->whereKey($agent->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            abort_unless($agent->role === UserRole::AGENT, 404);
            abort_if(
                $agent->tickets()->exists(),
                409,
                'Reassign all tickets before deleting this agent.',
            );

            $agent->delete();
        });

        return response()->noContent();
    }
}
