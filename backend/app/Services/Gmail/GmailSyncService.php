<?php

namespace App\Services\Gmail;

use App\Models\Email;
use Google\Service\Gmail;
use Google\Service\Gmail\Message;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use RuntimeException;
use Throwable;

class GmailSyncService
{
    public function __construct(
        private readonly GoogleTokenService $tokenService
    ) {}

    public function sync(int $maxEmails = 100): array
    {
        $client = $this->tokenService->getAuthenticatedClient();

        $gmail = new Gmail($client);

        $imported = 0;
        $skipped = 0;
        $failed = 0;
        $pageToken = null;
        $processed = 0;

        do {
            $options = [
                'maxResults' => min(100, $maxEmails - $processed),
                'q' => 'in:inbox',
            ];

            if ($pageToken) {
                $options['pageToken'] = $pageToken;
            }

            $response = $gmail->users_messages->listUsersMessages(
                'me',
                $options
            );

            foreach ($response->getMessages() ?? [] as $messageReference) {
                if ($processed >= $maxEmails) {
                    break;
                }

                $processed++;

                try {
                    $messageId = $messageReference->getId();

                    if (Email::where('gmail_message_id', $messageId)->exists()) {
                        $skipped++;
                        continue;
                    }

                    $message = $gmail->users_messages->get(
                        'me',
                        $messageId,
                        ['format' => 'full']
                    );

                    $this->storeMessage($message);

                    $imported++;
                } catch (Throwable $exception) {
                    $failed++;

                    Log::warning('Failed to import Gmail message.', [
                        'message_id' => $messageReference->getId(),
                        'error' => $exception->getMessage(),
                    ]);
                }
            }

            $pageToken = $response->getNextPageToken();

        } while ($pageToken && $processed < $maxEmails);

        return [
            'imported' => $imported,
            'skipped' => $skipped,
            'failed' => $failed,
            'processed' => $processed,
        ];
    }

    private function storeMessage(Message $message): void
    {
        $payload = $message->getPayload();

        $headers = collect($payload->getHeaders() ?? [])
            ->keyBy(fn ($header) => strtolower($header->getName()));

        $from = $headers->get('from')?->getValue() ?? '';
        $subject = $headers->get('subject')?->getValue();
        $date = $message->getInternalDate();

        if (!$date) {
            throw new RuntimeException('Email received date is missing.');
        }

        [$senderName, $senderEmail] = $this->parseSender($from);

        if (!$senderEmail) {
            throw new RuntimeException('Email sender address is invalid.');
        }

        $bodies = [
            'text' => null,
            'html' => null,
        ];

        $this->extractBodies($payload, $bodies);

        DB::transaction(function () use (
            $message,
            $senderName,
            $senderEmail,
            $subject,
            $date,
            $bodies
        ) {
            Email::create([
                'gmail_message_id' => $message->getId(),
                'gmail_thread_id' => $message->getThreadId(),
                'sender_email' => $senderEmail,
                'sender_name' => $senderName,
                'subject' => $subject,
                'body_text' => $bodies['text'],
                'body_html' => $bodies['html'],
                'received_at' => now()->setTimestamp(
                    (int) floor($date / 1000)
                ),
                'processing_status' => 'pending',
            ]);
        });
    }

    private function extractBodies(object $part, array &$bodies): void
    {
        $mimeType = $part->getMimeType();
        $body = $part->getBody();

        if ($body && $body->getData()) {
            $decoded = $this->decodeBody($body->getData());

            if ($mimeType === 'text/plain' && $bodies['text'] === null) {
                $bodies['text'] = $decoded;
            }

            if ($mimeType === 'text/html' && $bodies['html'] === null) {
                $bodies['html'] = $decoded;
            }
        }

        foreach ($part->getParts() ?? [] as $childPart) {
            $this->extractBodies($childPart, $bodies);
        }
    }

    private function decodeBody(string $data): string
    {
        $decoded = base64_decode(
            strtr($data, '-_', '+/'),
            true
        );

        if ($decoded === false) {
            throw new RuntimeException('Unable to decode email body.');
        }

        return $decoded;
    }

    private function parseSender(string $from): array
    {
        if (preg_match('/^(.*?)\s*<([^<>]+)>$/', trim($from), $matches)) {
            $name = trim($matches[1], " \t\n\r\0\x0B\"'");
            $email = trim($matches[2]);

            return [$name ?: null, filter_var($email, FILTER_VALIDATE_EMAIL) ?: null];
        }

        $email = trim($from);

        return [
            null,
            filter_var($email, FILTER_VALIDATE_EMAIL) ?: null,
        ];
    }
}