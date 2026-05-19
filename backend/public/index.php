<?php

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Illuminate\Database\Capsule\Manager as Capsule;
use Illuminate\Database\QueryException;
use Slim\Factory\AppFactory;

require __DIR__ . '/../vendor/autoload.php';

$capsule = new Capsule();
$capsule->addConnection([
    'driver' => 'sqlite',
    'database' => __DIR__ . '/../../test.db',
    'prefix' => '',
]);
$capsule->setAsGlobal();
$capsule->bootEloquent();

$app = AppFactory::create();
$app->addBodyParsingMiddleware();
$app->addErrorMiddleware(true, true, true);

$writeJson = function (Response $response, array $payload, int $status = 200): Response {
    $response->getBody()->write(json_encode($payload));

    return $response
        ->withHeader('Content-Type', 'application/json')
        ->withStatus($status);
};

$signup = function (Request $request, Response $response) use ($writeJson): Response {
    $data = (array) $request->getParsedBody();

    $name = trim((string) ($data['name'] ?? ''));
    $email = trim((string) ($data['email'] ?? ''));
    $password = (string) ($data['password'] ?? '');

    if ($name === '' || $email === '' || $password === '') {
        return $writeJson($response, [
            'error' => 'Name, email, and password are required.',
        ], 422);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return $writeJson($response, [
            'error' => 'A valid email address is required.',
        ], 422);
    }

    try {
        $userId = Capsule::table('users')->insertGetId([
            'name' => $name,
            'email' => $email,
            'password_hash' => password_hash($password, PASSWORD_BCRYPT),
            'created_at' => date('Y-m-d H:i:s'),
            'updated_at' => date('Y-m-d H:i:s'),
        ]);
    } catch (QueryException $exception) {
        return $writeJson($response, [
            'error' => 'A user with that email already exists.',
        ], 409);
    }

    return $writeJson($response, [
        'id' => $userId,
        'name' => $name,
        'email' => $email,
    ], 201);
};

$jsonResponse = function (Request $request, Response $response) use ($writeJson): Response {
    return $writeJson($response, [
        'username' => 'test',
    ]);
};

$app->post('/api/v1/auth/signup', $signup);
$app->post('/api/v1/auth/sign-in', $jsonResponse);
$app->map(['GET', 'POST'], '/api/v1/account', $jsonResponse);

$app->run();
