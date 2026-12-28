<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AccountController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8'],
        ]);
        $user = DB::transaction(function () use ($data) {
            $user = User::create($data);
            $workspace = Workspace::create([
                'name' => 'Cá nhân', 'owner_id' => $user->id, 'is_personal' => true,
            ]);
            $workspace->members()->attach($user->id, ['role' => 'owner']);
            $user->calendars()->create(['name' => 'Cá nhân', 'is_default' => true, 'is_visible' => true]);
            return $user;
        });
        return response()->json(['user' => $user, 'token' => $user->createToken('expo')->plainTextToken], 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate(['email' => ['required', 'email'], 'password' => ['required', 'string']]);
        $user = User::where('email', $data['email'])->first();
        abort_unless($user && Hash::check($data['password'], $user->password), 422, 'Sai email hoặc mật khẩu.');
        abort_if($user->is_locked, 403, 'Tài khoản đã bị khóa.');
        return ['user' => $user, 'token' => $user->createToken('expo')->plainTextToken];
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();
        return response()->noContent();
    }

    public function profile(Request $request)
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:255']]);
        $request->user()->update($data);
        return $request->user();
    }
}
