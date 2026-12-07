<?php

namespace App\Policies;

use App\Models\Project;
use App\Models\User;

class ProjectPolicy
{
    
    public function view(User $user, Project $project): bool
    {
        return $user->isAdmin()
            || $project->owner_id === $user->id
            || $project->members()->where('users.id', $user->id)->exists();
    }

    
    public function update(User $user, Project $project): bool
    {
        return $user->isAdmin() || $project->owner_id === $user->id;
    }

    public function delete(User $user, Project $project): bool
    {
        return $this->update($user, $project);
    }
}