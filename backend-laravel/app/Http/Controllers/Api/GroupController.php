<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Workspace;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class GroupController extends Controller
{
    public function index(Request $request)
    {
        return $request->user()->workspaces()->where('is_personal', false)->with('members:id,name,email')->get();
    }

    public function store(Request $request)
    {
        $data = $request->validate(['name' => ['required', 'string', 'max:255']]);
        $group = DB::transaction(function () use ($data, $request) {
            $group = Workspace::create($data + ['owner_id' => $request->user()->id, 'is_personal' => false]);
            $group->members()->attach($request->user()->id, ['role' => 'owner']);
            return $group;
        });
        return response()->json($group->load('members:id,name,email'), 201);
    }

    public function show(Request $request, Workspace $workspace)
    {
        $this->member($request, $workspace);
        return $workspace->load('members:id,name,email');
    }

    public function update(Request $request, Workspace $workspace)
    {
        $this->owner($request, $workspace);
        $workspace->update($request->validate(['name' => ['required', 'string', 'max:255']]));
        return $workspace;
    }

    public function destroy(Request $request, Workspace $workspace)
    {
        $this->owner($request, $workspace);
        $paths = $workspace->documents()->pluck('path');
        $workspace->delete();
        Storage::disk('local')->delete($paths->all());
        return response()->noContent();
    }

    public function addMember(Request $request, Workspace $workspace)
    {
        $this->owner($request, $workspace);
        $data = $request->validate(['email' => ['required', 'email']]);
        $user = User::where('email', $data['email'])->first();
        abort_unless($user, 422, 'Email chưa đăng ký.');
        abort_if($workspace->members()->where('users.id', $user->id)->exists(), 422, 'Đã là thành viên.');
        $workspace->members()->syncWithoutDetaching([$user->id => ['role' => 'member']]);
        return $workspace->load('members:id,name,email');
    }

    public function removeMember(Request $request, Workspace $workspace, User $user)
    {
        abort_if($workspace->is_personal, 403);
        if ($request->user()->id == $user->id) {
            abort_if($workspace->owner_id == $user->id, 422, 'Trưởng nhóm không thể rời nhóm.');
        } else {
            $this->owner($request, $workspace);
        }
        $workspace->members()->detach($user->id);
        return response()->noContent();
    }

    private function member(Request $request, Workspace $workspace): void
    {
        abort_unless(!$workspace->is_personal && $workspace->members()->where('users.id', $request->user()->id)->exists(), 403);
    }

    private function owner(Request $request, Workspace $workspace): void
    {
        abort_unless(!$workspace->is_personal && $workspace->owner_id == $request->user()->id, 403);
    }
}
