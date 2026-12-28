@extends('admin.layout')

@section('title', 'Công việc cá nhân')
@section('content')
<form method="get" action="/admin/personal-tasks" class="khung mb-3">
    <label for="user_id">Người dùng</label>
    <select name="user_id" id="user_id">
        <option value="">Tất cả</option>
        @foreach ($users as $user)
            <option value="{{ $user->id }}" @selected(($filters['user_id'] ?? '') == $user->id)>
                {{ $user->name }}
            </option>
        @endforeach
    </select>
    <label for="status">Trạng thái</label>
    <select name="status" id="status">
        <option value="">Tất cả</option>
        @foreach (['open' => 'Chưa xong', 'done' => 'Đã xong', 'recurring' => 'Lặp lại'] as $key => $label)
            <option value="{{ $key }}" @selected(($filters['status'] ?? '') === $key)>{{ $label }}</option>
        @endforeach
    </select>
    <label for="q">Tên công việc</label>
    <input id="q" name="q" value="{{ $filters['q'] ?? '' }}">
    <button>Lọc</button>
</form>

<div class="table-responsive">
<table class="table">
    <tr>
        <th>Công việc</th><th>Người dùng</th><th>Lịch</th>
        <th>Bắt đầu</th><th>Kết thúc</th><th>Trạng thái</th><th>Thao tác</th>
    </tr>
    @forelse ($tasks as $task)
    <tr>
        <td>
            <form method="post" action="/admin/personal-tasks/{{ $task->id }}">
                @csrf
                @method('PUT')
                <input name="title" aria-label="Tên công việc" value="{{ $task->title }}" required maxlength="255">
                <button>Lưu tên</button>
            </form>
        </td>
        <td>{{ $task->calendar?->user?->name ?? '—' }}</td>
        <td>{{ $task->calendar?->name ?? '—' }}</td>
        <td>{{ $task->start_at?->format('d/m/Y H:i') }}</td>
        <td>{{ $task->end_at?->format('d/m/Y H:i') }}</td>
        <td>
            <form method="post" action="/admin/personal-tasks/{{ $task->id }}/status">
                @csrf
                @if ($task->repeat_type !== 'none')
                    <select disabled aria-label="Trạng thái">
                        <option>Lặp lại</option>
                    </select>
                    <button disabled title="Trạng thái được lưu theo từng lần lặp">Lưu</button>
                @else
                    <select name="status" aria-label="Trạng thái">
                        <option value="open" @selected(!$task->completed_at)>Chưa xong</option>
                        <option value="done" @selected($task->completed_at)>Hoàn thành</option>
                    </select>
                    <button>Lưu</button>
                @endif
            </form>
        </td>
        <td>
            <form method="post" action="/admin/personal-tasks/{{ $task->id }}"
                  onsubmit="return confirm('Xóa công việc này, gồm cả chuỗi nếu có lặp lại?')">
                @csrf
                @method('DELETE')
                <button>Xóa</button>
            </form>
        </td>
    </tr>
    @empty
    <tr><td colspan="7">Không có công việc cá nhân phù hợp.</td></tr>
    @endforelse
</table>
</div>
{{ $tasks->links() }}
@endsection
