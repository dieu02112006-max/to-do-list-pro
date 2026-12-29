<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Workspace;
use Illuminate\Support\Facades\Storage;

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
        $paths = $workspace->documents()->pluck('path')->all();
        $workspace->delete();
        Storage::disk('local')->delete($paths);
        return back();
    }
}
