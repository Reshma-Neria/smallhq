<?php

$migrationFile = __DIR__ . '/../../db/migrations/initial_schema.sql';
$dbFile = __DIR__ . '/../../test.db';

if (!file_exists($migrationFile)) {
    fwrite(STDERR, "Migration file not found: $migrationFile\n");
    exit(1);
}

$sql = file_get_contents($migrationFile);
try {
    $pdo = new PDO('sqlite:' . $dbFile);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    // Enable foreign keys
    $pdo->exec('PRAGMA foreign_keys = ON');

    $pdo->exec($sql);

    $expectedColumns = [
        'slug' => 'TEXT',
        'email' => 'TEXT',
        'phone' => 'TEXT',
        'address' => 'TEXT',
        'description' => 'TEXT',
        'status' => 'TEXT',
        'type' => "TEXT NOT NULL DEFAULT 'company'",
        'created_at' => "TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP",
        'updated_at' => "TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP",
    ];

    $existing = [];
    $columnInfo = $pdo->query("PRAGMA table_info('organizations')")->fetchAll(PDO::FETCH_ASSOC);
    foreach ($columnInfo as $column) {
        $existing[] = $column['name'];
    }

    foreach ($expectedColumns as $column => $type) {
        if (!in_array($column, $existing, true)) {
            $pdo->exec("ALTER TABLE organizations ADD COLUMN $column $type");
        }
    }

    echo "Created/updated SQLite DB at: $dbFile\n";
} catch (Exception $e) {
    fwrite(STDERR, "Failed to create DB: " . $e->getMessage() . "\n");
    exit(1);
}
