<?php

use App\Http\Controllers\Api\AccountController;
use App\Http\Controllers\Api\CalendarController;
use App\Http\Controllers\Api\PersonalEventController;
use App\Http\Controllers\Api\WorkspaceDataController;
use App\Http\Controllers\Api\GroupController;
use App\Http\Controllers\Api\GroupTaskController;
use App\Http\Controllers\Api\GroupDocumentController;
use App\Http\Controllers\Api\WorkspaceMessageController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/register', [AccountController::class, 'register']);
Route::post('/login', [AccountController::class, 'login']);
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', fn (Request $request) => $request->user());
    Route::post('/logout', [AccountController::class, 'logout']);
    Route::put('/profile', [AccountController::class, 'profile']);
    Route::get('/workspace-data', [WorkspaceDataController::class, 'index']);
    Route::apiResource('calendars', CalendarController::class);
    Route::apiResource('events', PersonalEventController::class);
    Route::put('/events/{event}/occurrences/{date}', [PersonalEventController::class, 'occurrence']);
    Route::post('/events/{event}/occurrences/{date}/override', [PersonalEventController::class, 'override']);
    Route::put('/events/{event}/steps/{step}', [PersonalEventController::class, 'step']);
    Route::apiResource('workspaces', GroupController::class);
    Route::post('/workspaces/{workspace}/members', [GroupController::class, 'addMember']);
    Route::delete('/workspaces/{workspace}/members/{user}', [GroupController::class, 'removeMember']);
    Route::get('/workspaces/{workspace}/messages', [WorkspaceMessageController::class, 'index']);
    Route::post('/workspaces/{workspace}/messages', [WorkspaceMessageController::class, 'store']);
    Route::delete('/workspaces/{workspace}/messages/{message}', [WorkspaceMessageController::class, 'destroy']);
    Route::get('/workspaces/{workspace}/tasks', [GroupTaskController::class, 'index']);
    Route::post('/workspaces/{workspace}/tasks', [GroupTaskController::class, 'store']);
    Route::get('/tasks/{task}', [GroupTaskController::class, 'show']);
    Route::put('/tasks/{task}', [GroupTaskController::class, 'update']);
    Route::delete('/tasks/{task}', [GroupTaskController::class, 'destroy']);
    Route::get('/tasks/{task}/comments', [GroupTaskController::class, 'comments']);
    Route::post('/tasks/{task}/comments', [GroupTaskController::class, 'addComment']);
    Route::get('/workspaces/{workspace}/documents', [GroupDocumentController::class, 'index']);
    Route::get('/personal-documents', [GroupDocumentController::class, 'personalIndex']);
    Route::post('/personal-documents', [GroupDocumentController::class, 'personalStore']);
    Route::post('/workspaces/{workspace}/documents', [GroupDocumentController::class, 'store']);
    Route::get('/documents/{document}/download', [GroupDocumentController::class, 'download']);
    Route::delete('/documents/{document}', [GroupDocumentController::class, 'destroy']);
});
