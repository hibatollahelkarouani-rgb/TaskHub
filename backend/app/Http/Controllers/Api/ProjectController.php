<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AddMemberRequest;
use App\Http\Requests\StoreProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use App\Http\Resources\ProjectResource;
use App\Models\Project;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class ProjectController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $projects = Project::query()
            ->with('owner')          
            ->withCount('tasks')
            ->when(! $user->isAdmin(), function ($q) use ($user) {
               
                $q->where(function ($q) use ($user) {
                    $q->where('owner_id', $user->id)
                      ->orWhereHas('members', fn ($m) => $m->where('users.id', $user->id));
                });
            })
            ->when($request->query('search'), fn ($q, $s) => $q->where('name', 'like', "%{$s}%"))
            ->latest()
            ->paginate(10);

        return ProjectResource::collection($projects);
    }

    public function store(StoreProjectRequest $request): JsonResponse
    {
        
        $project = $request->user()->ownedProjects()->create($request->validated());
        $project->members()->attach($request->user()->id);

        return (new ProjectResource($project->load('owner')))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Project $project)
    {
        Gate::authorize('view', $project);

        $project->load(['owner', 'members'])->loadCount([
            'tasks',
            'tasks as todo_count' => fn ($q) => $q->where('status', 'todo'),
            'tasks as in_progress_count' => fn ($q) => $q->where('status', 'in_progress'),
            'tasks as done_count' => fn ($q) => $q->where('status', 'done'),
        ]);

        return new ProjectResource($project);
    }

    public function update(UpdateProjectRequest $request, Project $project)
    {
        Gate::authorize('update', $project);

        $project->update($request->validated());

        return new ProjectResource($project->load('owner'));
    }

    public function destroy(Project $project)
    {
        Gate::authorize('delete', $project);

        $project->delete();

        return response()->noContent(); 
    }

    public function addMember(AddMemberRequest $request, Project $project): JsonResponse
    {
        Gate::authorize('update', $project);

        $project->members()->syncWithoutDetaching([$request->user_id]);

        return (new ProjectResource($project->load(['owner', 'members'])))
            ->response()
            ->setStatusCode(201);
    }
}