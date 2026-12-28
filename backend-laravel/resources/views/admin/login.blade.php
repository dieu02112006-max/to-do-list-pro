<h1>Đăng nhập quản trị</h1>
<form method="post" action="/admin/login">
    @csrf
    @error('email')
    <p style="color: red">{{ $message }}</p>
    @enderror
    <input type="email" name="email" placeholder="Email">
    <input type="password" name="password" placeholder="Mật khẩu">
    <button>Đăng nhập</button>
</form>