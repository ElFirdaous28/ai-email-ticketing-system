<?php

namespace App\Models;

use App\Enums\TicketPriority;
use App\Enums\TicketStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Ticket extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'email_subject',
        'customer_email',
        'original_email',
        'category',
        'summary',
        'priority',
        'order_reference',
        'product_name',
        'suggested_action',
        'missing_information',
        'suggested_reply',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'missing_information' => 'array',
            'priority' => TicketPriority::class,
            'status' => TicketStatus::class,
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function assignee(): BelongsTo
    {
        return $this->user();
    }
}
