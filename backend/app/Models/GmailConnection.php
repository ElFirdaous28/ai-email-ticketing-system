<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GmailConnection extends Model
{
    protected $fillable = [
        'key',
        'email',
        'tokens',
        'connected_by',
        'connected_at',
    ];

    protected function casts(): array
    {
        return [
            'tokens' => 'encrypted:array',
            'connected_at' => 'datetime',
        ];
    }
}