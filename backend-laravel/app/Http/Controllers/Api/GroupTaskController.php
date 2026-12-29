<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\Workspace;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class GroupTaskController extends Controller
{
    public function index(Request $request, Workspace $workspace)
    {
        $this->member($request, $workspace);
        return $workspace->tasks()->with(['assignment.user:id,name,email', 'comments.user:id,name,email'])->get();
    }

    public function store(Request $request, Workspace $workspace)
    {
        $this->member($request, $workspace);
        $data = $this->data($request, $workspace);
        $task = DB::transaction(function () use ($data, $workspace, $request) {
            $task = $workspace->tasks()->create(collect($data)->except('assignee_id')->all()
                + ['created_by' => $request->user()->id]);
            $this->assign($task, $data['assignee_id'] ?? null);
            return $task;
        });
        return response()->json($task->load(['assignment.user:id,name,email', 'comments.user:id,name,email']), 201);
    }

    public function show(Request $request, Task $task)
    {
        $this->member($request, $task->workspace);
        return $task->load(['assignment.user:id,name,email', 'comments.user:id,name,email']);
    }

    public function update(Request $request, Task $task)
    {
        $this->member($request, $task->workspace);
        $data = $this->data($request, $task->workspace);
        if (isset($data['status']) && $data['status'] !== $task->status) {
            $allowed = [$task->workspace->owner_id, $task->created_by, $task->assignment?->user_id];
            abort_unless(in_array($request->user()->id, $allowed), 403, 'Bạn chưa có quyền đổi trạng thái.');
        }
        DB::transaction(function () use ($task, $data) {
            $task->update(collect($data)->except('assignee_id')->all());
            if (array_key_exists('assignee_id', $data)) {
                $this->assign($task, $data['assignee_id']);
            }
        });
        return $task->fresh()->load(['assignment.user:id,name,email', 'comments.user:id,name,email']);
    }

    public function destroy(Request $request, Task $task)
    {
        $this->member($request, $task->workspace);
        abort_unless(in_array($request->user()->id, [$task->workspace->owner_id, $task->created_by]), 403);
        $task->delete();
        return response()->noContent();
    }

    public function comments(Request $request, Task $task)
    {
        $this->member($request, $task->workspace);
        return $task->comments()->with('user:id,name,email')->oldest('id')->get();
    }

    public function addComment(Request $request, Task $task)
    {
        $this->member($request, $task->workspace);
        $data = $request->validate(['content' => ['required', 'string', 'max:5000']]);
        $comment = $task->comments()->create($data + ['user_id' => $request->user()->id]);
        return response()->json($comment->load('user:id,name,email'), 201);
    }

    private function data(Request $request, Workspace $workspace): array
    {
        return $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'status' => ['sometimes', Rule::in(['todo', 'doing', 'done'])],
            'priority' => ['sometimes', Rule::in(['low', 'medium', 'high'])],
            'due_at' => ['nullable', 'date'],
            'assignee_id' => ['nullable', 'integer', Rule::exists('workspace_user', 'user_id')
                ->where('workspace_id', $workspace->id)],
        ]);
    }

    private function assign(Task $task, ?int $userId): void
    {
        if ($userId === null) {
            $task->assignment()->delete();
        } else {
            $task->assignment()->updateOrCreate(['task_id' => $task->id], [
                'workspace_id' => $task->workspace_id, 'user_id' => $userId,
            ]);
        }
    }

    private function member(Request $request, Workspace $workspace): void
    {
        abort_unless(!$workspace->is_personal && $workspace->members()->where('users.id', $request->user()->id)->exists(), 403);
    }
}
