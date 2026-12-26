<?php

namespace App\Console\Commands;

use App\Services\Gmail\GmailSyncService;
use Illuminate\Console\Command;
use Throwable;

class SyncGmailEmails extends Command
{
    protected $signature = 'gmail:sync {--max=100}';

    protected $description = 'Synchronize incoming emails from Gmail';

    public function handle(GmailSyncService $syncService): int
    {
        $max = filter_var(
            $this->option('max'),
            FILTER_VALIDATE_INT,
            ['options' => ['min_range' => 1]]
        );

        if ($max === false) {
            $this->error('The --max option must be a positive integer.');

            return self::FAILURE;
        }

        try {
            $this->info('Starting Gmail synchronization...');

            $result = $syncService->sync($max);

            $this->newLine();
            $this->info('Gmail synchronization completed.');

            $this->table(
                ['Metric', 'Count'],
                [
                    ['Imported', $result['imported']],
                    ['Skipped (duplicates)', $result['skipped']],
                    ['Failed', $result['failed']],
                    ['Processed', $result['processed']],
                ]
            );

            return $result['failed'] > 0
                ? self::FAILURE
                : self::SUCCESS;

        } catch (Throwable $exception) {
            report($exception);

            $this->error('Gmail synchronization failed: ' . $exception->getMessage());

            return self::FAILURE;
        }
    }
}