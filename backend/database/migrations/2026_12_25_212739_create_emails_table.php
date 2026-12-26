<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('emails', function (Blueprint $table) {
            $table->id();

            $table->string('gmail_message_id')->unique();
            $table->string('gmail_thread_id')->index();

            $table->string('sender_email');
            $table->string('sender_name')->nullable();

            $table->string('subject')->nullable();
            $table->longText('body_text')->nullable();
            $table->longText('body_html')->nullable();

            $table->timestamp('received_at')->index();

            $table->enum('processing_status', [
                'pending',
                'processing',
                'processed',
                'failed',
            ])->default('pending');

            $table->text('processing_error')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('emails');
    }
};