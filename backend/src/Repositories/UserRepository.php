<?php

namespace App\Repositories;

use Illuminate\Database\Capsule\Manager as Capsule;

class UserRepository
{
    public function findById(int $id): ?object
    {
        return Capsule::table('users')
            ->where('id', $id)
            ->first();
    }

    public function findByEmail(string $email): ?object
    {
        return Capsule::table('users')
            ->where('email', $email)
            ->first();
    }

    public function create(array $data): int
    {
        return Capsule::table('users')->insertGetId([
            'name' => $data['name'],
            'email' => $data['email'],
            'password_hash' => $data['password_hash'],
            'created_at' => $data['created_at'] ?? date('Y-m-d H:i:s'),
            'updated_at' => $data['updated_at'] ?? date('Y-m-d H:i:s'),
        ]);
    }
}
