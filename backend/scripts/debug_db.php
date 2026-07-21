<?php
$dbPath = __DIR__ . '/../../test.db';
$db = new PDO('sqlite:' . $dbPath);
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

$stmt = $db->query("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name");
echo "tables:\n";
foreach ($stmt as $row) {
    echo $row['name'] . "\n";
}

echo "users count: " . $db->query('SELECT COUNT(*) FROM users')->fetchColumn() . "\n";
