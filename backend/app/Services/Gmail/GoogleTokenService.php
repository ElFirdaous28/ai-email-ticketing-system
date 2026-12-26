<?php

namespace App\Services\Gmail;

use App\Models\GmailConnection;
use Google\Client;
use RuntimeException;

class GoogleTokenService
{
    public function getAuthenticatedClient(): Client
    {
        $connection = GmailConnection::where('key', 'primary')->first();

        if (!$connection) {
            throw new RuntimeException('Gmail is not connected.');
        }

        $client = new Client();

        $client->setClientId(config('services.google.client_id'));
        $client->setClientSecret(config('services.google.client_secret'));
        $client->setRedirectUri(config('services.google.redirect_uri'));

        $tokens = $connection->tokens;

        $client->setAccessToken($tokens);

        if ($client->isAccessTokenExpired()) {
            $refreshToken = $tokens['refresh_token'] ?? null;

            if (!$refreshToken) {
                throw new RuntimeException(
                    'Gmail refresh token is missing. Reconnect Gmail.'
                );
            }

            $newTokens = $client->fetchAccessTokenWithRefreshToken(
                $refreshToken
            );

            if (isset($newTokens['error'])) {
                throw new RuntimeException(
                    'Unable to refresh Google access token: '
                    . ($newTokens['error_description'] ?? $newTokens['error'])
                );
            }

            // Preserve the existing refresh token if Google doesn't return one.
            $newTokens['refresh_token'] =
                $newTokens['refresh_token'] ?? $refreshToken;

            $connection->update([
                'tokens' => $newTokens,
            ]);

            $client->setAccessToken($newTokens);
        }

        return $client;
    }
}