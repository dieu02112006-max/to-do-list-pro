<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Workspace;
use App\Models\Comment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;

class WorkspaceMessageController extends Controller
{
    public function index(Request $request, Workspace $workspace)
    {
        $this->member($request, $workspace);
        $data = $request->validate(['before_id' => ['nullable', 'integer', 'min:1']]);
        $hasGroupColumn = Schema::hasColumn('comments', 'workspace_id');
        $query = Comment::query()->where(function ($query) use ($workspace, $hasGroupColumn) {
            if ($hasGroupColumn) {
                $query->where('workspace_id', $workspace->id)->whereNull('task_id')
                    ->orWhereHas('task', fn ($task) => $task->where('workspace_id', $workspace->id));
            } else {
                $query->whereHas('task', fn ($task) => $task->where('workspace_id', $workspace->id));
            }
        })->with(['user:id,name,email', 'task:id,workspace_id,title'])->orderByDesc('id');
        if (!empty($data['before_id'])) {
            $query->where('id', '<', $data['before_id']);
        }
        $messages = $query->limit(51)->get();
        return ['messages' => $messages->take(50)->values(), 'has_more' => $messages->count() > 50];
    }

    public function store(Request $request, Workspace $workspace)
    {
        $this->member($request, $workspace);
        abort_unless(Schema::hasColumn('comments', 'workspace_id'), 503, 'Cần cập nhật cấu trúc bảng comments để gửi bình luận nhóm.');
        $data = $request->validate(['content' => ['required', 'string', 'max:5000']]);
        $content = trim($data['content']);
        abort_if($content === '', 422, 'Vui lòng nhập nội dung.');
        $message = Comment::create([
            'task_id' => null,
            'workspace_id' => $workspace->id,
            'user_id' => $request->user()->id,
            'content' => $content,
        ]);
        return response()->json($message->load('user:id,name,email'), 201);
    }

    public function destroy(Request $request, Workspace $workspace, Comment $message)
    {
        $this->member($request, $workspace);
        abort_unless($message->workspace_id == $workspace->id && $message->task_id === null, 404);
        abort_unless(in_array($request->user()->id, [$message->user_id, $workspace->owner_id]), 403);
        $message->delete();
        return response()->noContent();
    }

    private function member(Request $request, Workspace $workspace): void
    {
        abort_unless(!$workspace->is_personal && $workspace->members()->where('users.id', $request->user()->id)->exists(), 403);
    }
}
