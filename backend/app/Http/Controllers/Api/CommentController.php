<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCommentRequest;
use App\Http\Resources\CommentResource;
use App\Models\Comment;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;

class CommentController extends Controller
{
    public function index(Task $task)
    {
        Gate::authorize('view', $task);

        return CommentResource::collection(
            $task->comments()->with('user')->latest()->paginate(20)
        );
    }

    public function store(StoreCommentRequest $request, Task $task): JsonResponse
    {
        Gate::authorize('view', $task);

        $comment = new Comment($request->validated());
        $comment->user_id = $request->user()->id;   
        $task->comments()->save($comment);

        return (new CommentResource($comment->load('user')))
            ->response()
            ->setStatusCode(201);
    }
}