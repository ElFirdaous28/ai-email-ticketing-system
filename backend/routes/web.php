<?php

use App\Http\Controllers\GmailController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::middleware(['auth', 'role:admin'])
    ->prefix('api/gmail')
    ->group(function () {
        Route::get('/connect', [GmailController::class, 'connect']);
        Route::get('/callback', [GmailController::class, 'callback']);
        Route::get('/status', [GmailController::class, 'status']);
        Route::delete('/disconnect', [GmailController::class, 'disconnect']);
    });
