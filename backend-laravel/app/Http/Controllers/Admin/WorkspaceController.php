<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Workspace;

class WorkspaceController extends Controller
{
    public function index()
    {
        $workspaces = Workspace::where('is_personal', false)   // chỉ lấy nhóm
            ->with('owner')                                    // kèm trưởng nhóm
            ->withCount(['members', 'tasks'])                  // đếm sẵn
            ->orderBy('id')->paginate(10);

        return view('admin.workspaces', ['workspaces' => $workspaces]);
    }

    public function destroy(Workspace $workspace)
    {
        abort_if($workspace->is_personal, 403);
        $workspace->delete();   // công việc, bình luận trong nhóm tự xóa theo
        return back();
    }
}
