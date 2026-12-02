<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateUserRoleRequest;
use App\Http\Resources\UserResource;
use App\Models\User;

class AdminUserController extends Controller
{
    public function index()
    {
        return UserResource::collection(User::orderBy('name')->paginate(15));
    }

    public function updateRole(UpdateUserRoleRequest $request, User $user)
    {
        
        $user->role = $request->validated('role');
        $user->save();

        return new UserResource($user);
    }
}