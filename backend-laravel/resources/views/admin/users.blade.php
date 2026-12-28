@extends('admin.layout')
@section('content')

<h1>Người dùng</h1>
<a href="/admin">Về trang thống kê</a>

<table class="table">
    <tr>
        <th>ID</th><th>Tên</th><th>Email</th><th>Trạng thái</th><th>Thao tác</th>
    </tr>
    @foreach ($users as $user)
    <tr>
        <td>{{ $user->id }}</td>
        <td>{{ $user->name }}</td>
        <td>{{ $user->email }}</td>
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
@endsection