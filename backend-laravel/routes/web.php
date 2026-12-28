<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\WorkspaceController;
use App\Http\Controllers\Admin\TaskController;
use App\Http\Controllers\Admin\CommentController;
use App\Http\Controllers\Admin\DocumentController;
use App\Http\Controllers\Admin\MemberController;
use App\Http\Controllers\Admin\AssignmentController;
use App\Http\Controllers\Admin\CalendarReportController;
use App\Http\Controllers\Admin\PersonalTaskController;

Route::get('/', function () {
    return view('welcome');
});
Route::get('/admin/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/admin/login', [AuthController::class, 'login']);
Route::get('/admin', [DashboardController::class, 'index'])->middleware(['auth', 'admin']);
Route::post('/admin/logout', [AuthController::class, 'logout'])->middleware('auth');
//------------middleware
Route::middleware(['auth', 'admin'])->group(function () {

    //--------user
    Route::get('/admin/users', [UserController::class, 'index']);
    Route::post('/admin/users/{user}/lock', [UserController::class, 'toggleLock']);

    //-------workspace
    Route::get('/admin/workspaces', [WorkspaceController::class, 'index']);
    Route::delete('/admin/workspaces/{workspace}', [WorkspaceController::class, 'destroy']);

    //--------task
    Route::get('/admin/tasks', [TaskController::class, 'index']);
    Route::put('/admin/tasks/{task}', [TaskController::class, 'update']);
    Route::delete('/admin/tasks/{task}', [TaskController::class, 'destroy']);

    Route::get('/admin/personal-tasks', [PersonalTaskController::class, 'index']);
    Route::put('/admin/personal-tasks/{event}', [PersonalTaskController::class, 'update']);
    Route::post('/admin/personal-tasks/{event}/status', [PersonalTaskController::class, 'updateStatus']);
    Route::delete('/admin/personal-tasks/{event}', [PersonalTaskController::class, 'destroy']);

    //-------comment
    Route::get('/admin/comments', [CommentController::class, 'index']);
    Route::delete('/admin/comments/{comment}', [CommentController::class, 'destroy']);

    //-------document
    Route::get('/admin/documents', [DocumentController::class, 'index']);
    Route::delete('/admin/documents/{document}', [DocumentController::class, 'destroy']);

    // Thành viên và phân công nhóm
    Route::get('/admin/members', [MemberController::class, 'index']);
    Route::post('/admin/members', [MemberController::class, 'store']);
    Route::delete('/admin/workspaces/{workspace}/members/{user}', [MemberController::class, 'destroy']);
    Route::get('/admin/assignments', [AssignmentController::class, 'index']);
    Route::put('/admin/tasks/{task}/assignment', [AssignmentController::class, 'update']);

    // Thống kê các bảng lịch cá nhân
    Route::get('/admin/calendar-reports/{loai}', [CalendarReportController::class, 'index'])
        ->whereIn('loai', ['calendars', 'events', 'event-steps', 'event-reminders', 'event-exceptions']);
});
