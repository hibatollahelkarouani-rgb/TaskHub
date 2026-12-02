<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\TaskResource;
use App\Models\Project;
use App\Models\Task;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = $request->user();

        $projects = Project::query()->when(! $user->isAdmin(), function ($q) use ($user) {
            $q->where(function ($q) use ($user) {
                $q->where('owner_id', $user->id)
                  ->orWhereHas('members', fn ($m) => $m->where('users.id', $user->id));
            });
        });

        $tasks = Task::query()->whereIn('project_id', $projects->clone()->select('projects.id'));

        $byStatus = $tasks->clone()
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $myTasks = Task::query()
            ->where('assigned_to', $user->id)
            ->where('status', '!=', 'done')
            ->with('assignee')
            ->orderBy('due_date')
            ->limit(10)
            ->get();

        return response()->json([
            'tasks_by_status' => [
                'todo' => (int) ($byStatus['todo'] ?? 0),
                'in_progress' => (int) ($byStatus['in_progress'] ?? 0),
                'done' => (int) ($byStatus['done'] ?? 0),
            ],
            'overdue_tasks' => $tasks->clone()
                ->where('due_date', '<', today())
                ->where('status', '!=', 'done')
                ->count(),
            'active_projects' => $projects->clone()->where('status', 'active')->count(),
            'my_tasks' => TaskResource::collection($myTasks),
        ]);
    }
}