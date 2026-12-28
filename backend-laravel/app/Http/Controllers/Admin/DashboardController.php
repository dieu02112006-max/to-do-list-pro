<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\{User, Workspace, Task, Calendar, Event, EventStep, EventReminder};
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $tabs = [
            'overview' => 'Thống kê chung',
            'group' => 'Tiến độ việc nhóm',
            'personal' => 'Lịch và việc cá nhân',
        ];
        $tab = $request->query('tab', 'overview');
        if (!is_string($tab) || !isset($tabs[$tab])) {
            $tab = 'overview';
        }

        $stats = match ($tab) {
            'group' => $this->groupStats(),
            'personal' => $this->personalStats(),
            default => [
                ['Tài khoản', User::count(), 'Tổng tài khoản đã tạo, gồm cả quản trị viên và tài khoản bị khóa.'],
                ['Nhóm làm việc', Workspace::where('is_personal', false)->count(), 'Số nhóm dùng để giao việc, không gồm không gian cá nhân.'],
                ['Việc nhóm', Task::count(), 'Tổng công việc được tạo trong các nhóm.'],
                ['Việc nhóm đã hoàn thành', Task::where('status', 'done')->count(), 'Số việc nhóm có trạng thái hoàn thành.'],
            ],
        };

        return view('admin.dashboard', compact('tabs', 'tab', 'stats'));
    }

    private function groupStats(): array
    {
        return [
            ['Chưa bắt đầu', Task::where('status', 'todo')->count(), 'Việc nhóm đang ở trạng thái cần làm.'],
            ['Đang thực hiện', Task::where('status', 'doing')->count(), 'Việc nhóm đang được thực hiện.'],
            ['Đã hoàn thành', Task::where('status', 'done')->count(), 'Việc nhóm đã được đánh dấu hoàn thành.'],
            ['Đã quá hạn', Task::where('status', '!=', 'done')
                ->where('due_at', '<', now())->count(), 'Việc chưa hoàn thành và đã qua hạn. Số này có thể nằm trong hai nhóm chưa bắt đầu và đang thực hiện.'],
        ];
    }

    private function personalStats(): array
    {
        return [
            ['Số lịch cá nhân', Calendar::count(), 'Tổng số lịch người dùng đã tạo. Một người có thể có nhiều lịch.'],
            ['Số sự kiện', Event::where('type', 'event')->count(), 'Số mục lịch được tạo dưới dạng sự kiện.'],
            ['Số việc cá nhân', Event::where('type', 'task')->count(), 'Số việc được tạo trong lịch cá nhân. Mỗi chuỗi lặp được tính một lần.'],
            ['Số bước nhỏ', EventStep::count(), 'Tổng số bước được thêm vào các mục lịch.'],
            ['Số mốc nhắc', EventReminder::count(), 'Tổng số mốc nhắc trước đã đặt. Một mục lịch có thể có nhiều mốc.'],
        ];
    }
}
