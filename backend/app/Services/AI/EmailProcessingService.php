<?php

namespace App\Services\AI;

use App\Models\Email;
use App\Models\Ticket;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Throwable;

class EmailProcessingService
{
    public function __construct(
        private GeminiService $gemini
    ) {}

    public function processPending(int $limit = 10): array
    {
        $emails = Email::query()
            ->where('processing_status', 'pending')
            ->orderBy('received_at')
            ->limit($limit)
            ->get();

        $results = [
            'processed' => 0,
            'failed' => 0,
            'skipped' => 0,
        ];

        foreach ($emails as $email) {
            $result = $this->processOne($email);

            $results[$result]++;
        }

        return $results;
    }

    private function processOne(Email $email): string
    {
        // Claim the email so another process does not process it
        // if it has already been claimed.
        $claimed = DB::transaction(function () use ($email) {
            $lockedEmail = Email::query()
                ->lockForUpdate()
                ->find($email->id);

            if (
                !$lockedEmail ||
                $lockedEmail->processing_status !== 'pending'
            ) {
                return false;
            }

            if ($lockedEmail->ticket()->exists()) {
                $lockedEmail->update([
                    'processing_status' => 'processed',
                    'processing_error' => null,
                ]);

                return false;
            }

            $lockedEmail->update([
                'processing_status' => 'processing',
                'processing_error' => null,
            ]);

            return true;
        });

        if (!$claimed) {
            return 'skipped';
        }

        try {
            $analysis = $this->gemini->analyze($email);

            $admin = User::query()
                ->where('role', 'admin')
                ->first();

            if (!$admin) {
                throw new \RuntimeException(
                    'No administrator is available for ticket assignment.'
                );
            }

            DB::transaction(function () use ($email, $analysis, $admin) {
                $lockedEmail = Email::query()
                    ->lockForUpdate()
                    ->findOrFail($email->id);

                // Protect against duplicate ticket creation.
                if ($lockedEmail->ticket()->exists()) {
                    $lockedEmail->update([
                        'processing_status' => 'processed',
                        'processing_error' => null,
                    ]);

                    return;
                }

                Ticket::create([
                    'email_id' => $lockedEmail->id,
                    'user_id' => $admin->id,

                    'email_subject' => $lockedEmail->subject ?: '(No subject)',
                    'customer_email' => $lockedEmail->sender_email,
                    'original_email' => $lockedEmail->body_text
                        ?: strip_tags($lockedEmail->body_html ?? ''),

                    'category' => $analysis['category'],
                    'summary' => $analysis['summary'],
                    'priority' => $analysis['priority'],
                    'order_reference' => $analysis['order_reference'],
                    'product_name' => $analysis['product_name'],
                    'suggested_action' => $analysis['suggested_action'],
                    'missing_information' => $analysis['missing_information'],
                    'suggested_reply' => $analysis['suggested_reply'],

                    'status' => 'open',
                ]);

                $lockedEmail->update([
                    'processing_status' => 'processed',
                    'processing_error' => null,
                ]);
            });

            return 'processed';
        } catch (Throwable $exception) {
            report($exception);

            Email::whereKey($email->id)->update([
                'processing_status' => 'failed',
                'processing_error' => mb_substr(
                    $exception->getMessage(),
                    0,
                    2000
                ),
            ]);

            return 'failed';
        }
    }
}
