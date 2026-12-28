<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    public function showLogin()
    {
        return view('admin.login');
    }
    public function login(Request $request)
    {
        // 1. Nhận dữ liệu, bắt buộc phải nhập
        $data = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        // 2. Kiểm tra đúng tài khoản và phải là admin
        if (Auth::attempt($data + ['role' => 'admin', 'is_locked' => 0])) {
            $request->session()->regenerate(); // tạo phiên mới cho an toàn
            return redirect('/admin');
        }

        // 3. Sai thì quay lại form, kèm thông báo
        return back()->withErrors(['email' => 'Sai email hoặc mật khẩu']);
    }
    public function logout(Request $request)
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        return redirect('/admin/login');
    }
}
