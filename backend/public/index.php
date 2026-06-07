<?php

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Illuminate\Database\Capsule\Manager as Capsule;
use Illuminate\Database\QueryException;
use Slim\Factory\AppFactory;

require __DIR__ . '/../vendor/autoload.php';

if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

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

function writeJson(Response $response, array $payload, int $status = 200): Response
{
    $response->getBody()->write(json_encode($payload));

    return $response
        ->withHeader('Content-Type', 'application/json')
        ->withStatus($status);
}

function getAuthenticatedUser(): ?object
{
    if (!isset($_SESSION['user_id'])) {
        return null;
    }

    return Capsule::table('users')
        ->where('id', $_SESSION['user_id'])
        ->first();
}

$signup = function (Request $request, Response $response): Response {
    $data = (array) $request->getParsedBody();

    $name = trim((string) ($data['name'] ?? ''));
    $email = trim((string) ($data['email'] ?? ''));
    $password = (string) ($data['password'] ?? '');

    if ($name === '' || $email === '' || $password === '') {
        return writeJson($response, [
            'error' => 'Name, email, and password are required.',
        ], 422);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return writeJson($response, [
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
        return writeJson($response, [
            'error' => 'A user with that email already exists.',
        ], 409);
    }

    return writeJson($response, [
        'id' => $userId,
        'name' => $name,
        'email' => $email,
    ], 201);
};

function signIn(Request $request, Response $response): Response
{
    $data = (array) $request->getParsedBody();

    $email = trim((string) ($data['email'] ?? ''));
    $password = (string) ($data['password'] ?? '');

    if ($email === '' || $password === '') {
        return writeJson($response, [
            'error' => 'Email and password are required.',
        ], 422);
    }

    $user = Capsule::table('users')
        ->where('email', $email)
        ->first();

    if ($user === null || !password_verify($password, $user->password_hash)) {
        return writeJson($response, [
            'error' => 'Invalid email or password.',
        ], 401);
    }

    session_regenerate_id(true);

    $_SESSION['user_id'] = $user->id;
    $_SESSION['user_email'] = $user->email;

    return writeJson($response, [
        'id' => $user->id,
        'name' => $user->name,
        'email' => $user->email,
    ]);
}

$me = function (Request $request, Response $response): Response {
    $user = getAuthenticatedUser();

    if ($user === null) {
        return writeJson($response, [
            'error' => 'You are not signed in.',
        ], 401);
    }

    return writeJson($response, [
        'id' => $user->id,
        'name' => $user->name,
        'email' => $user->email,
    ]);
};

$signOut = function (Request $request, Response $response): Response {
    if (session_status() === PHP_SESSION_ACTIVE) {
        $_SESSION = [];

        if (ini_get('session.use_cookies')) {
            $cookieParams = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $cookieParams['path'],
                $cookieParams['domain'],
                $cookieParams['secure'],
                $cookieParams['httponly']
            );
        }

        session_destroy();
    }

    return writeJson($response, [
        'message' => 'Signed out successfully.',
    ]);
};

$listOrganizations = function (Request $request, Response $response): Response {
    $user = getAuthenticatedUser();

    if ($user === null) {
        return writeJson($response, [
            'error' => 'You must be signed in to view organizations.',
        ], 401);
    }

    $organizations = Capsule::table('organizations')
        ->join('organization_users', 'organization_users.organization_id', '=', 'organizations.id')
        ->where('organization_users.user_id', $user->id)
        ->orderByDesc('organizations.created_at')
        ->orderByDesc('organizations.id')
        ->get([
            'organizations.id',
            'organizations.name',
            'organizations.type',
            'organizations.created_at',
            'organization_users.role',
        ]);

    return writeJson($response, [
        'organizations' => $organizations,
    ]);
};

$createOrganization = function (Request $request, Response $response): Response {
    $user = getAuthenticatedUser();

    if ($user === null) {
        return writeJson($response, [
            'error' => 'You must be signed in to create an organization.',
        ], 401);
    }

    $data = (array) $request->getParsedBody();

    $name = trim((string) ($data['name'] ?? ''));
    $type = trim((string) ($data['type'] ?? 'company'));

    if ($name === '') {
        return writeJson($response, [
            'error' => 'Organization name is required.',
        ], 422);
    }

    if ($type === '') {
        $type = 'company';
    }

    $now = date('Y-m-d H:i:s');

    $organization = Capsule::connection()->transaction(function () use ($name, $type, $now, $user) {
        $organizationId = Capsule::table('organizations')->insertGetId([
            'name' => $name,
            'type' => $type,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        Capsule::table('organization_users')->insert([
            'user_id' => $user->id,
            'organization_id' => $organizationId,
            'role' => 'admin',
            'created_at' => $now,
        ]);

        return (object) [
            'id' => $organizationId,
            'name' => $name,
            'type' => $type,
            'created_at' => $now,
            'role' => 'admin',
        ];
    });

    return writeJson($response, [
        'organization' => $organization,
    ], 201);
};

$jsonResponse = function (Request $request, Response $response): Response {
    return writeJson($response, [
        'username' => 'test',
    ]);
};

$app->post('/api/v1/auth/signup', $signup);
$app->post('/api/v1/auth/sign-in', 'signIn');
$app->post('/api/v1/auth/sign-out', $signOut);
$app->get('/api/v1/auth/me', $me);
$app->get('/api/v1/organizations', $listOrganizations);
$app->post('/api/v1/organizations', $createOrganization);
$app->map(['GET', 'POST'], '/api/v1/account', $jsonResponse);

$app->run();
