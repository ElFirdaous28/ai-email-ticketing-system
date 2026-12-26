<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Email extends Model
{
    protected $fillable = [
        'gmail_message_id',
        'gmail_thread_id',
        'sender_email',
        'sender_name',
        'subject',
        'body_text',
        'body_html',
        'received_at',
        'processing_status',
        'processing_error',
    ];

    protected function casts(): array
    {
        return [
            'received_at' => 'datetime',
        ];
    }

    public function ticket(): HasOne
    {
        return $this->hasOne(Ticket::class);
    }
}