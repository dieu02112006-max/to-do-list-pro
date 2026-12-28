<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class WorkspaceDataController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $groups = $user->workspaces()->where('is_personal', false)->with([
            'members:id,name,email',
            'tasks.assignment.user:id,name,email',
            'tasks.comments.user:id,name,email',
            'documents.uploader:id,name,email',
        ])->get();
        $calendars = $user->calendars()->with(['events.steps', 'events.reminders', 'events.exceptions'])
            ->orderByDesc('is_default')->get();

        return ['user' => $user, 'groups' => $groups, 'calendars' => $calendars];
    }
}
