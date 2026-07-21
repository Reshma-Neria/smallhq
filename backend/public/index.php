<?php

use App\Controllers\AuthController;
use App\Controllers\OrganizationController;
use App\Support\ResponseHelper;
use Illuminate\Database\Capsule\Manager as Capsule;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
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

$authController = new AuthController();
$organizationController = new OrganizationController();

$jsonResponse = function (Request $request, Response $response): Response {
    return ResponseHelper::writeJson($response, [
        'username' => 'test',
    ]);
};

$app->post('/api/v1/auth/signup', [$authController, 'signUp']);
$app->post('/api/v1/auth/sign-in', [$authController, 'signIn']);
$app->get('/api/v1/auth/me', [$authController, 'me']);
$app->post('/api/v1/auth/sign-out', [$authController, 'signOut']);
$app->get('/api/v1/organizations', [$organizationController, 'index']);
$app->post('/api/v1/organizations', [$organizationController, 'create']);
$app->map(['GET', 'POST'], '/api/v1/account', $jsonResponse);

$app->run();
