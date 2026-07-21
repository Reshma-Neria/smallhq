<?php

namespace App\Controllers;

use App\Repositories\OrganizationRepository;
use App\Services\AuthService;
use App\Support\ResponseHelper;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class OrganizationController
{
    private readonly OrganizationRepository $organizationRepository;
    private readonly AuthService $authService;

    public function __construct(?OrganizationRepository $organizationRepository = null, ?AuthService $authService = null)
    {
        $this->organizationRepository = $organizationRepository ?? new OrganizationRepository();
        $this->authService = $authService ?? new AuthService();
    }

    public function index(Request $request, Response $response): Response
    {
        $user = null;
        if (!$this->authService->requireUser($response, $user)) {
            return $response;
        }

        $organizations = $this->organizationRepository->getForUser((int) $user->id);

        return ResponseHelper::writeJson($response, ['organizations' => $organizations]);
    }

    public function create(Request $request, Response $response): Response
    {
        $user = null;
        if (!$this->authService->requireUser($response, $user)) {
            return $response;
        }

        $data = ResponseHelper::getRequestData($request);
        $name = trim((string) ($data['name'] ?? ''));
        $slug = trim((string) ($data['slug'] ?? ''));
        $type = trim((string) ($data['type'] ?? 'company'));
        $email = trim((string) ($data['email'] ?? ''));
        $phone = trim((string) ($data['phone'] ?? ''));
        $address = trim((string) ($data['address'] ?? ''));
        $description = trim((string) ($data['description'] ?? ''));
        $status = trim((string) ($data['status'] ?? 'Active'));

        if ($name === '') {
            return ResponseHelper::writeJson($response, [
                'error' => 'Organization name is required.',
            ], 422);
        }

        if ($slug === '') {
            $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $name), '-'));
        }

        $organization = $this->organizationRepository->createForUser([
            'name' => $name,
            'slug' => $slug,
            'email' => $email,
            'phone' => $phone,
            'address' => $address,
            'description' => $description,
            'status' => $status === '' ? 'Active' : $status,
            'type' => $type === '' ? 'company' : $type,
        ], (int) $user->id);

        return ResponseHelper::writeJson($response, ['organization' => $organization], 201);
    }
}
