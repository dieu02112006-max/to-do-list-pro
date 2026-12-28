<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AssignmentController extends Controller
{
    public function index()
    {
        $tasks = Task::with(['workspace.members', 'assignment.user'])
            ->orderBy('id')->paginate(10);

        return view('admin.assignments', compact('tasks'));
    }

    public function update(Request $request, Task $task)
    {
        $data = $request->validate([
            'user_id' => ['nullable', 'integer', Rule::exists('workspace_user', 'user_id')
                ->where('workspace_id', $task->workspace_id)],
        ]);

        if (empty($data['user_id'])) {
            $task->assignment()->delete();
        } else {
            $task->assignment()->updateOrCreate(
                ['task_id' => $task->id],
                ['workspace_id' => $task->workspace_id, 'user_id' => $data['user_id']]
            );
        }

        return back()->with('success', 'Đã cập nhật phân công.');
    }
}
