<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\User;
use Illuminate\Http\Request;

class PersonalTaskController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate([
            'user_id' => ['nullable', 'integer'],
            'status' => ['nullable', 'in:open,done,recurring'],
            'q' => ['nullable', 'string', 'max:255'],
        ]);

        $tasks = Event::with('calendar.user')
            ->where('type', 'task')
            ->when($filters['user_id'] ?? null, fn ($query, $id) =>
                $query->whereHas('calendar', fn ($calendar) => $calendar->where('user_id', $id)))
            ->when($filters['q'] ?? null, fn ($query, $q) => $query->where('title', 'like', '%'.$q.'%'))
            ->when($filters['status'] ?? null, function ($query, $status) {
                if ($status === 'recurring') {
                    $query->where('repeat_type', '!=', 'none');
                } else {
                    $query->where('repeat_type', 'none');
                    $status === 'done' ? $query->whereNotNull('completed_at') : $query->whereNull('completed_at');
                }
            })
            ->orderByDesc('id')->paginate(10)->withQueryString();

        $users = User::orderBy('name')->get(['id', 'name']);
        return view('admin.personal-tasks', compact('tasks', 'users', 'filters'));
    }

    public function update(Request $request, Event $event)
    {
        abort_unless($event->type === 'task', 404);
        $data = $request->validate(['title' => ['required', 'string', 'max:255']]);
        $event->update($data);
        return back()->with('success', 'Đã cập nhật công việc cá nhân.');
    }

    public function updateStatus(Request $request, Event $event)
    {
        abort_unless($event->type === 'task', 404);
        if ($event->repeat_type !== 'none') {
            return back()->withErrors(['status' => 'Việc lặp lại được hoàn thành theo từng lần trên lịch.']);
        }
        $data = $request->validate(['status' => ['required', 'in:open,done']]);
        $event->update(['completed_at' => $data['status'] === 'done' ? ($event->completed_at ?? now()) : null]);
        return back()->with('success', 'Đã cập nhật trạng thái.');
    }

    public function destroy(Event $event)
    {
        abort_unless($event->type === 'task', 404);
        $event->delete();
        return back()->with('success', 'Đã xóa công việc cá nhân.');
    }
}
