<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Calendar;
use Illuminate\Http\Request;

class CalendarController extends Controller
{
    public function index(Request $request)
    {
        return $request->user()->calendars()->orderByDesc('is_default')->get();
    }

    public function store(Request $request)
    {
        return $request->user()->calendars()->create($this->data($request));
    }

    public function show(Request $request, Calendar $calendar)
    {
        abort_unless($calendar->user_id == $request->user()->id, 403);
        return $calendar;
    }

    public function update(Request $request, Calendar $calendar)
    {
        abort_unless($calendar->user_id == $request->user()->id, 403);
        $calendar->update($this->data($request));
        return $calendar;
    }

    public function destroy(Request $request, Calendar $calendar)
    {
        abort_unless($calendar->user_id == $request->user()->id, 403);
        abort_if($calendar->is_default, 422, 'Không thể xóa lịch mặc định.');
        $calendar->delete();
        return response()->noContent();
    }

    private function data(Request $request): array
    {
        return $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'color' => ['sometimes', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'is_visible' => ['sometimes', 'boolean'],
        ]);
    }
}
