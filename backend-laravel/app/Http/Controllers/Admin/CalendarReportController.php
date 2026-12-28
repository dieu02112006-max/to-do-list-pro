<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;

class CalendarReportController extends Controller
{
    public function index(string $loai)
    {
        return redirect('/admin?tab=personal');
    }
}
