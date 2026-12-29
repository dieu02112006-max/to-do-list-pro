@extends('admin.layout')
@section('title', 'Người dùng')
@section('content')

<form method="get" action="/admin/users" class="user-filter">
    <label for="user-search">Tìm theo tên hoặc email</label>
    <input id="user-search" name="q" value="{{ request('q') }}" placeholder="Nhập tên hoặc email">
    <button type="submit">Tìm kiếm</button>
    <a href="/admin/users" class="reset-filter">
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
            <path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
        Xóa bộ lọc
    </a>
</form>

<table class="table">
    <tr>
        <th>ID</th><th>Tên</th><th>Email</th><th>Trạng thái</th><th>Thao tác</th>
    </tr>
    @foreach ($users as $user)
    <tr>
        <td>{{ $user->id }}</td>
        <td colspan="2">
            <form method="post" action="/admin/users/{{ $user->id }}" class="record-actions">
                @csrf @method('PUT')
                <input name="name" value="{{ $user->name }}" aria-label="Tên người dùng" required maxlength="255">
                <input name="email" type="email" value="{{ $user->email }}" aria-label="Email" required maxlength="255">
                <button>Lưu</button>
            </form>
        </td>
        <td>{{ $user->is_locked ? 'Đã khóa' : 'Hoạt động' }}</td>
        <td>
            @if ($user->role !== 'admin')
            <form method="post" action="/admin/users/{{ $user->id }}/lock">
                @csrf
                <button>{{ $user->is_locked ? 'Mở khóa' : 'Khóa' }}</button>
            </form>
            @endif
        </td>
    </tr>
    @endforeach
</table>
{{ $users->links() }}
@endsection
