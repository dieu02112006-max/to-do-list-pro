@extends('admin.layout')

@section('content')
<form method="post" action="/admin/login" class="admin-login-card">
    @csrf
    <div class="admin-login-heading">
        <h1>Đăng nhập</h1>
        <p>Truy cập không gian quản trị Mạch Atlas.</p>
    </div>

    @error('email')
    <div class="alert alert-danger">{{ $message }}</div>
    @enderror

    <div class="admin-login-field">
        <label for="email">Email</label>
        <input id="email" type="email" name="email" value="{{ old('email') }}" placeholder="ban@example.com" autocomplete="username" required>
    </div>
    <div class="admin-login-field">
        <label for="password">Mật khẩu</label>
        <input id="password" type="password" name="password" placeholder="Nhập mật khẩu" autocomplete="current-password" required>
    </div>
    <button type="submit">Đăng nhập</button>
</form>
@endsection
