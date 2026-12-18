<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;

it('seeds the BOT assistant account that can authenticate via assistant login', function () {
    $this->seed(DatabaseSeeder::class);

    $user = User::query()->where('identity_number', 'BOT')->sole();

    expect($user->name)->toBe('BOT')
        ->and($user->user_type)->toBe('assistant')
        ->and($user->status)->toBe('active')
        ->and($user->hasRole('assistant'))->toBeTrue();

    $response = $this->post(route('login.store'), [
        'identity_number' => 'BOT',
        'password' => 'admin1234567',
        'login_type' => 'asisten',
    ]);

    $this->assertAuthenticatedAs($user);
    $response->assertRedirect('/asisten');
});

it('rejects BOT assistant login with wrong login type or password', function () {
    $this->seed(DatabaseSeeder::class);

    $this->post(route('login.store'), [
        'identity_number' => 'BOT',
        'password' => 'admin1234567',
        'login_type' => 'praktikan',
    ]);

    $this->assertGuest();

    $this->post(route('login.store'), [
        'identity_number' => 'BOT',
        'password' => 'wrong-password',
        'login_type' => 'asisten',
    ]);

    $this->assertGuest();
});
