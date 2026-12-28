@extends('admin.layout')
@section('title', 'Phân công công việc')
@section('content')
<div class="table-responsive">
<table class="table">
    <tr><th>Công việc</th><th>Nhóm</th><th>Người làm</th></tr>
    @forelse ($tasks as $task)
    <tr>
        <td>{{ $task->title }}</td>
        <td>{{ $task->workspace?->name ?? '—' }}</td>
        <td>
            <form method="post" action="/admin/tasks/{{ $task->id }}/assignment">
                @csrf
                @method('PUT')
                <select name="user_id" aria-label="Người được giao">
                    <option value="">Chưa giao</option>
                    @foreach ($task->workspace?->members ?? [] as $member)
                        <option value="{{ $member->id }}" @selected($task->assignment?->user_id == $member->id)>
                            {{ $member->name }}
                        </option>
                    @endforeach
                </select>
                <button>Lưu</button>
            </form>
        </td>
    </tr>
    @empty
    <tr><td colspan="3">Chưa có công việc nhóm.</td></tr>
    @endforelse
</table>
</div>
{{ $tasks->links() }}
@endsection
