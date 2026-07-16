<?php

namespace App\Controllers;

use App\Repositories\UserRepository;
use App\Services\AuthService;
use App\Support\ResponseHelper;
use Illuminate\Database\QueryException;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class AuthController
{
    private readonly UserRepository $userRepository;
    private readonly AuthService $authService;

    public function __construct(?UserRepository $userRepository = null, ?AuthService $authService = null)
    {
        $this->userRepository = $userRepository ?? new UserRepository();
        $this->authService = $authService ?? new AuthService();
    }

    public function signUp(Request $request, Response $response): Response
    {
        $data = ResponseHelper::getRequestData($request);

        $name = trim((string) ($data['name'] ?? ''));
        $email = trim((string) ($data['email'] ?? ''));
        $password = (string) ($data['password'] ?? '');

        if ($name === '' || $email === '' || $password === '') {
            return ResponseHelper::writeJson($response, [
                'error' => 'Name, email, and password are required.',
            ], 422);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return ResponseHelper::writeJson($response, [
                'error' => 'A valid email address is required.',
            ], 422);
        }

        try {
            $userId = $this->userRepository->create([
                'name' => $name,
                'email' => $email,
                'password_hash' => password_hash($password, PASSWORD_BCRYPT),
            ]);
        } catch (QueryException $exception) {
            error_log($exception->getMessage());

            $message = 'Could not create account. Email may already be in use.';
            $errorInfo = $exception->errorInfo ?? null;

            if (is_array($errorInfo) && isset($errorInfo[0], $errorInfo[2])) {
                if ($errorInfo[0] === '23000' && str_contains($errorInfo[2], 'users.email')) {
                    $message = 'A user with that email already exists. Please sign in or use a different email.';
                }
            }

            return ResponseHelper::writeJson($response, [
                'error' => $message,
            ], 409);
        }

        return ResponseHelper::writeJson($response, [
            'id' => $userId,
            'name' => $name,
            'email' => $email,
        ], 201);
    }

    public function signIn(Request $request, Response $response): Response
    {
        $data = ResponseHelper::getRequestData($request);

        $email = trim((string) ($data['email'] ?? ''));
        $password = (string) ($data['password'] ?? '');

        if ($email === '' || $password === '') {
            return ResponseHelper::writeJson($response, [
                'error' => 'Email and password are required.',
            ], 422);
        }

        $user = $this->userRepository->findByEmail($email);

        if ($user === null || !password_verify($password, $user->password_hash)) {
            return ResponseHelper::writeJson($response, [
                'error' => 'Invalid email or password.',
            ], 401);
        }

        $this->authService->startSession($user);

        return ResponseHelper::writeJson($response, [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
        ]);
    }

    public function me(Request $request, Response $response): Response
    {
        $user = $this->authService->getCurrentUser();
        if ($user === null) {
            return ResponseHelper::writeJson($response, [
                'error' => 'Not signed in.',
            ], 401);
        }

        return ResponseHelper::writeJson($response, [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
        ]);
    }

    public function signOut(Request $request, Response $response): Response
    {
        $this->authService->signOut();

        return ResponseHelper::writeJson($response, [
            'message' => 'Signed out.',
        ]);
    }
}
