<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Admin\AuthController;


Route::get('/', function () {
    return view('welcome');
});
Route::get('/admin/login', [AuthController::class, 'showLogin'])->name('login');
Route::post('/admin/login', [AuthController::class, 'login']);
Route::get('/admin', function () {
    return 'Đăng nhập thành công!';
})->middleware('auth');