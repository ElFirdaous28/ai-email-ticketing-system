<?php

namespace App\Console\Commands;

use App\Services\AI\EmailProcessingService;
use Illuminate\Console\Command;

class ProcessPendingEmails extends Command
{
    protected $signature = 'emails:process {--max=10}';

    protected $description = 'Analyze pending emails and create support tickets';

    public function handle(EmailProcessingService $processor): int
    {
        $limit = filter_var(
            $this->option('max'),
            FILTER_VALIDATE_INT
        );

        if (!$limit || $limit < 1 || $limit > 100) {
            $this->error('The --max option must be between 1 and 100.');

            return self::FAILURE;
        }

        $this->info('Starting AI email processing...');

        $results = $processor->processPending($limit);

        $this->table(
            ['Metric', 'Count'],
            [
                ['Tickets created', $results['processed']],
                ['Failed', $results['failed']],
                ['Skipped', $results['skipped']],
            ]
        );

        $this->info('Email processing completed.');

        return $results['failed'] > 0
            ? self::FAILURE
            : self::SUCCESS;
    }
}
