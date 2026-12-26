<?php

namespace App\Http\Controllers;

use App\Models\GmailConnection;
use Google\Client;
use Google\Service\Gmail;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Throwable;

class GmailController extends Controller
{
    private function googleClient(): Client
    {
        $client = new Client();

        $client->setClientId(config('services.google.client_id'));
        $client->setClientSecret(config('services.google.client_secret'));
        $client->setRedirectUri(config('services.google.redirect_uri'));

        $client->setScopes([
            Gmail::GMAIL_READONLY,
        ]);

        $client->setAccessType('offline');
        $client->setPrompt('consent');

        return $client;
    }

    public function connect(Request $request)
    {
        $state = bin2hex(random_bytes(32));

        $request->session()->put('gmail_oauth_state', $state);

        $client = $this->googleClient();
        $client->setState($state);

        return redirect()->away($client->createAuthUrl());
    }

    public function callback(Request $request)
    {
        $expectedState = $request->session()->pull('gmail_oauth_state');
        $receivedState = $request->query('state');

        if (
            !is_string($expectedState) ||
            !is_string($receivedState) ||
            !hash_equals($expectedState, $receivedState)
        ) {
            return response()->json([
                'message' => 'Invalid OAuth state. Please try again.',
            ], 403);
        }

        if ($request->filled('error')) {
            return response()->json([
                'message' => 'Gmail authorization was denied.',
            ], 403);
        }

        $request->validate([
            'code' => ['required', 'string'],
        ]);

        try {
            $client = $this->googleClient();

            $token = $client->fetchAccessTokenWithAuthCode(
                $request->query('code')
            );

            if (isset($token['error'])) {
                Log::error('Google OAuth token exchange failed.', [
                    'error' => $token['error'],
                ]);

                return response()->json([
                    'message' => 'Unable to obtain Google access token.',
                ], 400);
            }

            $client->setAccessToken($token);

            $gmail = new Gmail($client);
            $profile = $gmail->users->getProfile('me');

            $connection = GmailConnection::firstOrNew([
                'key' => 'primary',
            ]);

            // Google may omit the refresh token on subsequent consent.
            $existingTokens = $connection->tokens ?? [];

            if (
                empty($token['refresh_token']) &&
                !empty($existingTokens['refresh_token'])
            ) {
                $token['refresh_token'] = $existingTokens['refresh_token'];
            }

            if (empty($token['refresh_token'])) {
                return response()->json([
                    'message' => 'Google did not provide a refresh token. '
                        . 'Please revoke the previous app authorization '
                        . 'and reconnect.',
                ], 422);
            }

            DB::transaction(function () use (
                $connection,
                $token,
                $profile,
                $request
            ) {
                $connection->fill([
                    'email' => $profile->getEmailAddress(),
                    'tokens' => $token,
                    'connected_by' => $request->user()->id,
                    'connected_at' => now(),
                ]);

                $connection->save();
            });

            return response()->json([
                'message' => 'Gmail connected successfully.',
                'email' => $profile->getEmailAddress(),
            ]);
        } catch (Throwable $exception) {
            Log::error('Gmail OAuth callback failed.', [
                'message' => $exception->getMessage(),
            ]);

            return response()->json([
                'message' => 'Something went wrong while connecting Gmail.',
            ], 500);
        }
    }

    public function status()
    {
        $connection = GmailConnection::where('key', 'primary')->first();

        return response()->json([
            'connected' => $connection !== null,
            'email' => $connection?->email,
            'connected_at' => $connection?->connected_at,
        ]);
    }

    public function disconnect()
    {
        GmailConnection::where('key', 'primary')->delete();

        return response()->json([
            'message' => 'Gmail disconnected successfully.',
        ]);
    }
}
