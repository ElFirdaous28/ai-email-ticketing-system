<?php

namespace Database\Seeders;

use App\Models\Email;
use Illuminate\Database\Seeder;

class SampleEmailSeeder extends Seeder
{
    public function run(): void
    {
        $samples = [
            [
                'gmail_message_id' => 'sample-order-delayed',
                'gmail_thread_id' => 'sample-thread-1',
                'sender_email' => 'sarah@example.com',
                'sender_name' => 'Sarah Miller',
                'subject' => 'My order has not arrived',
                'body_text' => 'Hello, I placed an order for a laptop two weeks ago. The order reference is ORD-2026-001. The tracking page has not updated and I still have not received it. Could you please check what happened?',
                'received_at' => now()->subDays(5),
            ],
            [
                'gmail_message_id' => 'sample-refund-request',
                'gmail_thread_id' => 'sample-thread-2',
                'sender_email' => 'john@example.com',
                'sender_name' => 'John Smith',
                'subject' => 'Request for a refund',
                'body_text' => 'Hello, I received my headphones yesterday, but unfortunately they do not fit comfortably. My order number is ORD-2026-002. I would like to return them and get a refund. Please let me know the procedure.',
                'received_at' => now()->subDays(3),
            ],
            [
                'gmail_message_id' => 'sample-double-payment',
                'gmail_thread_id' => 'sample-thread-3',
                'sender_email' => 'emma@example.com',
                'sender_name' => 'Emma Wilson',
                'subject' => 'I was charged twice!',
                'body_text' => 'I purchased a smartphone yesterday, but my bank statement shows two identical charges for the same order ORD-2026-003. I am very concerned. Please investigate this issue and arrange a refund for the duplicate charge.',
                'received_at' => now()->subDays(2),
            ],
            [
                'gmail_message_id' => 'sample-product-defect',
                'gmail_thread_id' => 'sample-thread-4',
                'sender_email' => 'michael@example.com',
                'sender_name' => 'Michael Brown',
                'subject' => 'My laptop keeps shutting down',
                'body_text' => 'Hello support team, I purchased a laptop last week. It randomly shuts down after around 20 minutes of use. I have tried restarting it, but the problem continues. Can you help me troubleshoot this issue?',
                'received_at' => now()->subDay(),
            ],
            [
                'gmail_message_id' => 'sample-delivery-question',
                'gmail_thread_id' => 'sample-thread-5',
                'sender_email' => 'olivia@example.com',
                'sender_name' => 'Olivia Davis',
                'subject' => 'Delivery estimate',
                'body_text' => 'Hello, I recently ordered a wireless keyboard, order reference ORD-2026-005. I just wanted to know the estimated delivery date. Thank you!',
                'received_at' => now(),
            ],
        ];

        foreach ($samples as $sample) {
            Email::updateOrCreate(
                ['gmail_message_id' => $sample['gmail_message_id']],
                array_merge($sample, [
                    'processing_status' => 'pending',
                    'processing_error' => null,
                ])
            );
        }
    }
}
