<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\{User, Workspace, Task};

class DashboardController extends Controller
{
    public function index()
    {
        return view('admin.dashboard', [
            'users' => User::count(),
            'groups' => Workspace::where('is_personal', false)->count(),
            'tasks' => Task::count(),
        ]);
    }
}
