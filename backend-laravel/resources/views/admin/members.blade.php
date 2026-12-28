@extends('admin.layout')
@section('title', 'Thành viên nhóm')
@section('content')
<form method="post" action="/admin/members" class="khung mb-3">
    @csrf
    <h2 class="h4">Thêm thành viên</h2>
    <label for="add_workspace">Nhóm</label>
    <select id="add_workspace" name="workspace_id" required>
        <option value="">Chọn nhóm</option>
        @foreach ($groups as $group)
            <option value="{{ $group->id }}" @selected(old('workspace_id') == $group->id)>{{ $group->name }}</option>
        @endforeach
    </select>
    <label for="member_email">Email</label>
    <input id="member_email" type="email" name="email" value="{{ old('email') }}" required>
    <button>Thêm</button>
</form>
<form method="get" action="/admin/members" class="mb-3">
    <label for="workspace_id">Nhóm</label>
    <select id="workspace_id" name="workspace_id">
        <option value="">Tất cả nhóm</option>
        @foreach ($groups as $group)
            <option value="{{ $group->id }}" @selected($groupId == $group->id)>{{ $group->name }}</option>
        @endforeach
    </select>
    <button>Lọc</button>
</form>
<div class="table-responsive">
<table class="table">
    <tr><th>Nhóm</th><th>Thành viên</th><th>Email</th><th>Vai trò</th><th></th></tr>
    @forelse ($members as $member)
    <tr>
        <td>{{ $member->workspace_name }}</td>
        <td>{{ $member->name }}</td>
        <td>{{ $member->email }}</td>
        <td>{{ $member->role === 'owner' ? 'Trưởng nhóm' : 'Thành viên' }}</td>
        <td>
            @if ($member->role !== 'owner')
            <form method="post" action="/admin/workspaces/{{ $member->workspace_id }}/members/{{ $member->id }}"
                  onsubmit="return confirm('Xóa thành viên khỏi nhóm? Các việc được giao sẽ trở thành chưa giao.')">
                @csrf
                @method('DELETE')
                <button>Xóa khỏi nhóm</button>
            </form>
            @endif
        </td>
    </tr>
    @empty
    <tr><td colspan="5">Chưa có thành viên.</td></tr>
    @endforelse
</table>
</div>
{{ $members->links() }}
@endsection
