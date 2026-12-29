<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $filters = $request->validate(['q' => ['nullable', 'string', 'max:255']]);
        $users = User::query()->when($filters['q'] ?? null, function ($query, $q) {
            $query->where(function ($query) use ($q) {
                $query->where('name', 'like', '%'.$q.'%')->orWhere('email', 'like', '%'.$q.'%');
            });
        })->orderBy('id')->paginate(10)->withQueryString();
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

    public function update(Request $request, User $user)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
        ]);
        $user->update($data);
        return back()->with('success', 'Đã cập nhật thông tin người dùng.');
    }
}
