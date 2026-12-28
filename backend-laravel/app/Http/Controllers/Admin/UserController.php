<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;

class UserController extends Controller
{
    public function index()
    {
        $users = User::orderBy('id')->get();   // lấy tất cả người dùng
        return view('admin.users', ['users' => $users]);
    }

    public function toggleLock(User $user)
    {
        abort_if($user->role === 'admin', 403);    // không cho khóa admin
        $user->is_locked = !$user->is_locked;      // đang mở thì khóa, và ngược lại
        $user->save();

        if ($user->is_locked) {
            $user->tokens()->delete();             // đăng xuất người đó khỏi app
        }

        return back();                             // quay lại trang cũ
    }
}
