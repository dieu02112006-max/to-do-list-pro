@extends('admin.layout')

@section('content')
<form method="post" action="/admin/login" class="khung mx-auto mt-5" style="max-width: 380px">
    @csrf
    <h1 class="h3 mb-3">Đăng nhập quản trị</h1>

    @error('email')
    <div class="alert alert-danger">{{ $message }}</div>
    @enderror

    <input class="w-100 mb-2" type="email" name="email" placeholder="Email">
    <input class="w-100 mb-3" type="password" name="password" placeholder="Mật khẩu">
    <button class="w-100">Đăng nhập</button>
</form>
@endsection