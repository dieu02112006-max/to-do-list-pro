<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Task;

class TaskController extends Controller
{
    public function index()
    {
        $tasks = Task::with(['workspace', 'assignment.user'])->orderBy('id')->paginate(20);

        return view('admin.tasks', ['tasks' => $tasks]);
    }

    public function update(Request $request, Task $task)
    {
        $data = $request->validate(['status' => 'required|in:todo,doing,done']);
        $task->update($data);

        return back();
    }

    public function destroy(Task $task)
    {
        $task->delete();
        return back();
    }
}
