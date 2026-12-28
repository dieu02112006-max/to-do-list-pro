<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Calendar;
use App\Models\Event;
use App\Models\EventStep;
use App\Models\EventReminder;
use App\Models\EventException;

class CalendarReportController extends Controller
{
    public function index(string $loai)
    {
        $reports = [
            'calendars' => ['Lịch cá nhân', Calendar::class, 'is_visible', ['1' => 'Hiển thị', '0' => 'Ẩn']],
            'events' => ['Mục lịch', Event::class, 'type', ['event' => 'Sự kiện', 'task' => 'Việc cá nhân']],
            'event-steps' => ['Bước nhỏ', EventStep::class, 'is_done', ['1' => 'Đã xong', '0' => 'Chưa xong']],
            'event-reminders' => ['Nhắc lịch', EventReminder::class, 'minutes_before', null],
            'event-exceptions' => ['Ngoại lệ lịch', EventException::class, 'is_cancelled', ['1' => 'Đã hủy', '0' => 'Không hủy']],
        ];
        abort_unless(isset($reports[$loai]), 404);
        [$title, $model, $column, $labels] = $reports[$loai];
        $counts = $model::query()->selectRaw("$column as value, COUNT(*) as total")
            ->groupBy($column)->orderBy($column)->get();

        return view('admin.calendar-report', [
            'title' => $title,
            'counts' => $counts,
            'labels' => $labels,
            'total' => $counts->sum('total'),
        ]);
    }
}
