<?php

namespace App\Services;

use App\Repositories\UserRepository;
use App\Support\ResponseHelper;
use Psr\Http\Message\ResponseInterface as Response;

class AuthService
{
    private UserRepository $userRepository;

    public function __construct(?UserRepository $userRepository = null)
    {
        $this->userRepository = $userRepository ?? new UserRepository();
    }

    public function getCurrentUser(): ?object
    {
        if (!isset($_SESSION['user_id'])) {
            return null;
        }

        return $this->userRepository->findById((int) $_SESSION['user_id']);
    }

    public function requireUser(Response $response, ?object &$user = null): bool
    {
        $user = $this->getCurrentUser();
        if ($user === null) {
            ResponseHelper::writeJson($response, [
                'error' => 'Authentication required.',
            ], 401);

            return false;
        }

        return true;
    }

    public function startSession(object $user): void
    {
        session_regenerate_id(true);

        $_SESSION['user_id'] = $user->id;
        $_SESSION['user_email'] = $user->email;
    }

    public function signOut(): void
    {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(
                session_name(),
                '',
                time() - 42000,
                $params['path'],
                $params['domain'],
                $params['secure'],
                $params['httponly']
            );
        }
        session_destroy();
    }
}
