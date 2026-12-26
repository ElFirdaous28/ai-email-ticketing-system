<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tickets', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            // Original email
            $table->string('email_subject');
            $table->string('customer_email');
            $table->text('original_email');

            // AI analysis
            $table->string('category');
            $table->text('summary');
            $table->enum('priority', ['low', 'medium', 'high'])
                ->default('medium');

            $table->string('order_reference')->nullable();
            $table->string('product_name')->nullable();
            $table->text('suggested_action')->nullable();
            $table->json('missing_information')->nullable();
            $table->text('suggested_reply')->nullable();

            $table->enum('status', ['open', 'in_progress', 'resolved'])
                ->default('open');

            $table->foreignId('email_id')
                ->nullable()
                ->unique()
                ->constrained('emails')
                ->nullOnDelete();

            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index(['user_id', 'priority']);
            $table->index(['user_id', 'category']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tickets');
    }
};
