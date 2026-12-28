@extends('admin.layout')
@section('title', 'Công việc nhóm')
@section('content')

<table class="table">
    <tr><th>Tiêu đề</th><th>Nhóm</th><th>Người làm</th><th>Trạng thái</th><th></th></tr>
    @foreach ($tasks as $task)
    <tr>
        <td>{{ $task->title }}</td>
        <td>{{ $task->workspace->name }}</td>
        <td>{{ $task->assignment?->user?->name ?? 'Chưa giao' }}</td>
        <td>
            <form method="post" action="/admin/tasks/{{ $task->id }}">
                @csrf
                @method('PUT')
                <select name="status">
                    @foreach (['todo' => 'Cần làm', 'doing' => 'Đang làm', 'done' => 'Hoàn thành'] as $value => $label)
                    <option value="{{ $value }}" @selected($task->status === $value)>{{ $label }}</option>
                    @endforeach
                </select>
                <button>Lưu</button>
            </form>
        </td>
        <td>
            <form method="post" action="/admin/tasks/{{ $task->id }}"
                  onsubmit="return confirm('Xóa công việc này?')">
                @csrf
                @method('DELETE')
                <button>Xóa</button>
            </form>
        </td>
    </tr>
    @endforeach
</table>
{{ $tasks->links() }}
@endsection
