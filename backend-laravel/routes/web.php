<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Admin\WorkspaceController;
use App\Http\Controllers\Admin\TaskController;

Route::get('/', function () {
    return view('welcome');
});
Route::get('/admin/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/admin/login', [AuthController::class, 'login']);
Route::get('/admin', [DashboardController::class, 'index'])->middleware(['auth', 'admin']);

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
});
