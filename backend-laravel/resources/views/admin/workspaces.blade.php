@extends('admin.layout')
@section('title', 'Nhóm làm việc')
@section('content')
<table class="table">
    <tr>
        <th>Tên</th>
        <th>Trưởng nhóm</th>
        <th>Thành viên</th>
        <th>Công việc</th>
        <th></th>
    </tr>
    @foreach ($workspaces as $ws)
    <tr>
        <td>{{ $ws->name }}</td>
        <td>{{ $ws->owner->name }}</td>
        <td>{{ $ws->members_count }}</td>
        <td>{{ $ws->tasks_count }}</td>
        <td>
            <form method="post" action="/admin/workspaces/{{ $ws->id }}"
                onsubmit="return confirm('Xóa nhóm này?')">
                @csrf
                @method('DELETE')
                <button>Xóa</button>
            </form>
        </td>
    </tr>
    @endforeach
</table>
{{ $workspaces->links() }}
@endsection
