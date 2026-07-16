<?php

namespace App\Repositories;

use Illuminate\Database\Capsule\Manager as Capsule;

class OrganizationRepository
{
    public function getForUser(int $userId): array
    {
        return Capsule::table('organizations')
            ->join('organization_users', 'organizations.id', '=', 'organization_users.organization_id')
            ->where('organization_users.user_id', $userId)
            ->select([
                'organizations.id',
                'organizations.name',
                'organizations.slug',
                'organizations.email',
                'organizations.status',
                'organizations.type',
                'organization_users.role',
                'organizations.created_at',
                'organizations.updated_at',
            ])
            ->get()
            ->toArray();
    }

    public function createForUser(array $data, int $userId): object
    {
        $organizationId = null;

        Capsule::connection()->transaction(function () use ($data, $userId, &$organizationId): void {
            $organizationId = Capsule::table('organizations')->insertGetId([
                'name' => $data['name'],
                'slug' => $data['slug'],
                'email' => $data['email'],
                'phone' => $data['phone'],
                'address' => $data['address'],
                'description' => $data['description'],
                'status' => $data['status'],
                'type' => $data['type'],
                'created_at' => $data['created_at'] ?? date('Y-m-d H:i:s'),
                'updated_at' => $data['updated_at'] ?? date('Y-m-d H:i:s'),
            ]);

            Capsule::table('organization_users')->insert([
                'user_id' => $userId,
                'organization_id' => $organizationId,
                'role' => 'admin',
                'created_at' => date('Y-m-d H:i:s'),
            ]);
        });

        return Capsule::table('organizations')
            ->where('id', $organizationId)
            ->first();
    }
}
