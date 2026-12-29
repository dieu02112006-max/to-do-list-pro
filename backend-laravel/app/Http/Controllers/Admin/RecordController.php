<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\{Calendar, Event, EventStep, EventReminder, EventException, Workspace, Task, Comment};
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class RecordController extends Controller
{
    private function resources(): array
    {
        $eventFields = [
            'calendar_id' => ['Lịch', 'ref:calendars'],
            'title' => ['Tên', 'text:255'],
            'description' => ['Mô tả', 'long'],
            'location' => ['Địa điểm', 'optional:255'],
            'start_at' => ['Bắt đầu', 'datetime'],
            'end_at' => ['Kết thúc', 'datetime'],
            'all_day' => ['Cả ngày', 'bool'],
            'status' => ['Trạng thái', 'status'],
            'repeat_type' => ['Lặp lại', 'repeat'],
            'repeat_interval' => ['Khoảng lặp', 'interval'],
            'repeat_until' => ['Lặp đến', 'date?'],
            'completed_at' => ['Hoàn thành lúc', 'datetime?'],
        ];
        return [
            'workspaces' => ['Không gian làm việc', Workspace::class, [
                'name' => ['Tên', 'text:255'], 'owner_id' => ['Chủ sở hữu', 'ref:users'],
                'is_personal' => ['Cá nhân', 'bool'],
            ]],
            'tasks' => ['Công việc nhóm', Task::class, [
                'workspace_id' => ['Nhóm', 'ref:workspaces'], 'created_by' => ['Người tạo', 'ref:users'],
                'title' => ['Tên việc', 'text:255'], 'description' => ['Mô tả', 'long'],
                'status' => ['Trạng thái', 'status'], 'priority' => ['Ưu tiên', 'priority'],
                'due_at' => ['Hạn hoàn thành', 'datetime?'],
            ]],
            'comments' => ['Bình luận', Comment::class, [
                'user_id' => ['Người viết', 'ref:users'], 'task_id' => ['Công việc', 'ref?:tasks'],
                'workspace_id' => ['Nhóm', 'ref?:workspaces'], 'content' => ['Nội dung', 'required-long'],
            ]],
            'personal-tasks' => ['Công việc cá nhân', Event::class, $eventFields, 'task'],
            'events' => ['Sự kiện cá nhân', Event::class, $eventFields, 'event'],
            'calendars' => ['Lịch cá nhân', Calendar::class, [
                'user_id' => ['Người dùng', 'ref:users'], 'name' => ['Tên lịch', 'text:100'],
                'color' => ['Màu', 'color'], 'is_default' => ['Mặc định', 'bool'],
                'is_visible' => ['Hiển thị', 'bool'],
            ]],
            'event-steps' => ['Bước nhỏ', EventStep::class, [
                'event_id' => ['Mục lịch', 'ref:events'], 'title' => ['Tên bước', 'text:255'],
                'is_done' => ['Hoàn thành', 'bool'], 'position' => ['Thứ tự', 'number'],
            ]],
            'event-reminders' => ['Nhắc lịch', EventReminder::class, [
                'event_id' => ['Mục lịch', 'ref:events'], 'minutes_before' => ['Nhắc trước (phút)', 'number'],
            ]],
            'event-exceptions' => ['Ngoại lệ lịch', EventException::class, [
                'event_id' => ['Mục lịch', 'ref:events'], 'occurrence_date' => ['Ngày lặp', 'date'],
                'is_cancelled' => ['Đã hủy', 'bool'], 'is_completed' => ['Đã hoàn thành', 'bool'],
            ]],
        ];
    }

    private function resource(string $resource): array
    {
        return $this->resources()[$resource] ?? abort(404);
    }

    private function query(array $config)
    {
        $query = $config[1]::query();
        if (isset($config[3])) {
            $query->where('type', $config[3]);
        }
        return $query;
    }

    public function index(Request $request, string $resource)
    {
        $config = $this->resource($resource);
        $query = $this->query($config);
        $searchField = isset($config[2]['title']) ? 'title' : (isset($config[2]['name']) ? 'name' : null);
        if ($request->filled('q') && $searchField) {
            $query->where($searchField, 'like', '%'.$request->query('q').'%');
        }
        $records = $query->orderByDesc('id')->paginate(10)->withQueryString();
        $references = [];
        foreach ($config[2] as $key => [, $type]) {
            if (str_starts_with($type, 'ref:') || str_starts_with($type, 'ref?:')) {
                $table = explode(':', $type)[1];
                $references[$key] = DB::table($table)->whereIn('id', $records->pluck($key)->filter()->unique())
                    ->pluck(in_array($table, ['events', 'tasks']) ? 'title' : 'name', 'id');
            }
        }
        return view('admin.calendar-data', compact('resource', 'config', 'records', 'references'));
    }

    public function edit(string $resource, ?string $record = null)
    {
        $config = $this->resource($resource);
        $item = $record === null ? new $config[1] : $this->query($config)->findOrFail($record);
        $options = [];
        foreach ($config[2] as $key => [, $type]) {
            if (str_starts_with($type, 'ref:') || str_starts_with($type, 'ref?:')) {
                $table = explode(':', $type)[1];
                $options[$key] = DB::table($table)->orderBy('id')->get(['id', match ($table) {
                    'events', 'tasks' => 'title', default => 'name',
                }]);
            }
        }
        return view('admin.calendar-data-form', compact('resource', 'config', 'item', 'options'));
    }

    public function save(Request $request, string $resource, ?string $record = null)
    {
        $config = $this->resource($resource);
        $item = $record === null ? new $config[1] : $this->query($config)->findOrFail($record);
        $rules = [];
        foreach ($config[2] as $key => [, $type]) {
            $rules[$key] = match (true) {
                str_starts_with($type, 'ref:') => ['required', 'integer', Rule::exists(substr($type, 4), 'id')],
                str_starts_with($type, 'ref?:') => ['nullable', 'integer', Rule::exists(substr($type, 5), 'id')],
                str_starts_with($type, 'text:') => ['required', 'string', 'max:'.substr($type, 5)],
                str_starts_with($type, 'optional:') => ['nullable', 'string', 'max:'.substr($type, 9)],
                $type === 'long' => ['nullable', 'string'],
                $type === 'required-long' => ['required', 'string'],
                $type === 'bool' => ['required', 'boolean'],
                $type === 'status' => ['required', Rule::in(['todo', 'doing', 'done'])],
                $type === 'repeat' => ['required', Rule::in(['none', 'daily', 'weekly', 'monthly', 'yearly'])],
                $type === 'priority' => ['required', Rule::in(['low', 'medium', 'high'])],
                $type === 'color' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
                $type === 'interval' => ['required', 'integer', 'min:1', 'max:100'],
                $type === 'number' => ['required', 'integer', 'min:0'],
                $type === 'datetime' => ['required', 'date'],
                $type === 'datetime?' || $type === 'date?' => ['nullable', 'date'],
                default => ['required', 'date'],
            };
        }
        if (isset($config[3])) {
            $rules['end_at'][] = 'after_or_equal:start_at';
            $rules['repeat_until'][] = 'after_or_equal:start_at';
        }
        $data = $request->validate($rules);
        if ($resource === 'tasks') {
            abort_unless(Workspace::whereKey($data['workspace_id'])->where('is_personal', false)->exists(), 422, 'Hãy chọn nhóm làm việc.');
            if ($item->exists && $item->workspace_id != $data['workspace_id'] && $item->assignment()->exists()) {
                return back()->withInput()->withErrors(['workspace_id' => 'Hãy bỏ phân công trước khi chuyển việc sang nhóm khác.']);
            }
            $data['workspace_is_personal'] = false;
        }
        if ($resource === 'workspaces' && $item->exists && (bool) $data['is_personal'] !== $item->is_personal) {
            return back()->withInput()->withErrors(['is_personal' => 'Không thể đổi loại không gian đã tạo.']);
        }
        if ($resource === 'comments') {
            if (empty($data['task_id']) && empty($data['workspace_id'])) {
                return back()->withInput()->withErrors(['task_id' => 'Chọn công việc hoặc nhóm.']);
            }
            if (!empty($data['task_id']) && !empty($data['workspace_id']) &&
                !Task::whereKey($data['task_id'])->where('workspace_id', $data['workspace_id'])->exists()) {
                return back()->withInput()->withErrors(['task_id' => 'Công việc không thuộc nhóm đã chọn.']);
            }
        }
        if (isset($config[3])) {
            $data['type'] = $config[3];
            $data['completed_at'] = $data['status'] === 'done' ? ($data['completed_at'] ?? now()) : null;
        }
        DB::transaction(function () use ($item, $data, $resource) {
            $newWorkspace = $resource === 'workspaces' && !$item->exists;
            $previousOwner = $resource === 'workspaces' ? $item->owner_id : null;
            $item->fill($data);
            if ($resource === 'tasks') {
                $item->workspace_is_personal = false;
            }
            $item->save();
            if ($newWorkspace) {
                $item->members()->attach($item->owner_id, ['role' => 'owner']);
            } elseif ($resource === 'workspaces' && $item->wasChanged('owner_id')) {
                $item->members()->syncWithoutDetaching([$item->owner_id => ['role' => 'owner']]);
                if ($previousOwner && $previousOwner != $item->owner_id) {
                    $item->members()->updateExistingPivot($previousOwner, ['role' => 'member']);
                }
            }
        });
        return redirect('/admin/records/'.$resource)->with('success', 'Đã lưu dữ liệu.');
    }

    public function destroy(string $resource, string $record)
    {
        $config = $this->resource($resource);
        $item = $this->query($config)->findOrFail($record);
        $paths = $resource === 'workspaces' ? $item->documents()->pluck('path')->all() : [];
        $item->delete();
        if ($paths) {
            Storage::disk('local')->delete($paths);
        }
        return back()->with('success', 'Đã xóa dữ liệu.');
    }
}
