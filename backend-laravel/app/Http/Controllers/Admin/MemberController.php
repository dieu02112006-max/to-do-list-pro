<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Http\Request;

class MemberController extends Controller
{
    public function index(Request $request)
    {
        $groups = Workspace::where('is_personal', false)->orderBy('name')->get();
        $groupId = $request->query('workspace_id');
        $members = User::query()
            ->join('workspace_user', 'users.id', '=', 'workspace_user.user_id')
            ->join('workspaces', 'workspaces.id', '=', 'workspace_user.workspace_id')
            ->where('workspaces.is_personal', false)
            ->when($groupId, fn ($query) => $query->where('workspaces.id', $groupId))
            ->select('users.id', 'users.name', 'users.email', 'workspaces.id as workspace_id',
                'workspaces.name as workspace_name', 'workspace_user.role')
            ->orderBy('workspaces.name')->orderBy('users.name')
            ->paginate(20)->withQueryString();

        return view('admin.members', compact('groups', 'groupId', 'members'));
    }

    public function destroy(Workspace $workspace, User $user)
    {
        abort_if($workspace->is_personal || $workspace->owner_id == $user->id, 422);
        $workspace->members()->detach($user->id);

        return back()->with('success', 'Đã xóa thành viên khỏi nhóm.');
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'workspace_id' => ['required', 'integer'],
            'email' => ['required', 'email'],
        ]);
        $workspace = Workspace::where('is_personal', false)->findOrFail($data['workspace_id']);
        $user = User::where('email', $data['email'])->first();
        if (!$user) {
            return back()->withInput()->withErrors(['email' => 'Không tìm thấy tài khoản.']);
        }
        if ($workspace->members()->where('users.id', $user->id)->exists()) {
            return back()->withInput()->withErrors(['email' => 'Tài khoản đã thuộc nhóm.']);
        }
        $workspace->members()->syncWithoutDetaching([$user->id => ['role' => 'member']]);

        return back()->with('success', 'Đã thêm thành viên vào nhóm.');
    }
}
