<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventStep;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class PersonalEventController extends Controller
{
    public function index(Request $request)
    {
        return Event::whereHas('calendar', fn ($q) => $q->where('user_id', $request->user()->id))
            ->with(['steps', 'reminders', 'exceptions'])->orderBy('start_at')->get();
    }

    public function store(Request $request)
    {
        $data = $this->data($request);
        $this->calendar($request, $data['calendar_id']);
        $event = DB::transaction(function () use ($data) {
            $event = Event::create(collect($data)->except(['steps', 'reminders'])->all());
            $this->children($event, $data);
            return $event;
        });
        return response()->json($event->load(['steps', 'reminders', 'exceptions']), 201);
    }

    public function show(Request $request, Event $event)
    {
        $this->owner($request, $event);
        return $event->load(['steps', 'reminders', 'exceptions']);
    }

    public function update(Request $request, Event $event)
    {
        $this->owner($request, $event);
        $data = $this->data($request);
        $this->calendar($request, $data['calendar_id']);
        DB::transaction(function () use ($event, $data) {
            $statusChanged = isset($data['status']) && $event->status !== $data['status'];
            $event->update(collect($data)->except(['steps', 'reminders'])->all());
            if ($statusChanged) {
                $event->exceptions()->update(['is_completed' => $data['status'] === 'done']);
            }
            $this->children($event, $data);
        });
        return $event->fresh()->load(['steps', 'reminders', 'exceptions']);
    }

    public function destroy(Request $request, Event $event)
    {
        $this->owner($request, $event);
        $event->delete();
        return response()->noContent();
    }

    public function occurrence(Request $request, Event $event, string $date)
    {
        $this->owner($request, $event);
        $data = $request->validate(['is_cancelled' => ['sometimes', 'boolean'], 'is_completed' => ['sometimes', 'boolean']]);
        $this->assertOccurrence($event, $date);
        $exception = $event->exceptions()->firstOrNew(['occurrence_date' => $date]);
        if (!$exception->exists) {
            $exception->is_completed = $event->status === 'done';
        }
        $exception->fill($data)->save();
        return $exception;
    }

    public function override(Request $request, Event $event, string $date)
    {
        $this->owner($request, $event);
        $this->assertOccurrence($event, $date);
        $data = $this->data($request);
        $this->calendar($request, $data['calendar_id']);
        $data['repeat_type'] = 'none';
        $data['repeat_interval'] = 1;
        $data['repeat_until'] = null;
        $copy = DB::transaction(function () use ($event, $date, $data) {
            $copy = Event::create(collect($data)->except(['steps', 'reminders'])->all());
            $this->children($copy, $data);
            $event->exceptions()->updateOrCreate(['occurrence_date' => $date], ['is_cancelled' => true]);
            return $copy;
        });
        return response()->json($copy->load(['steps', 'reminders', 'exceptions']), 201);
    }

    private function assertOccurrence(Event $event, string $date): void
    {
        abort_unless(preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) && strtotime($date), 422, 'Ngày không hợp lệ.');
        $day = Carbon::parse($date)->startOfDay();
        $start = $event->start_at->copy()->startOfDay();
        $interval = max(1, $event->repeat_interval);
        $until = $event->repeat_until;
        $matches = false;
        if ($day->gte($start) && (!$until || $day->lte($until))) {
            $days = (int) $start->diffInDays($day);
            $months = ($day->year - $start->year) * 12 + $day->month - $start->month;
            $matches = match ($event->repeat_type) {
                'daily' => $days % $interval === 0,
                'weekly' => $days % (7 * $interval) === 0,
                'monthly' => $months % $interval === 0 && $start->copy()->addMonthsNoOverflow($months)->isSameDay($day),
                'yearly' => $months % (12 * $interval) === 0 && $start->copy()->addMonthsNoOverflow($months)->isSameDay($day),
                default => $start->isSameDay($day),
            };
        }
        abort_unless($matches, 422, 'Ngày không thuộc chuỗi lặp.');
    }

    public function step(Request $request, Event $event, EventStep $step)
    {
        $this->owner($request, $event);
        abort_unless($step->event_id == $event->id, 404);
        $step->update($request->validate(['is_done' => ['required', 'boolean']]));
        return $step;
    }

    private function data(Request $request): array
    {
        $data = $request->validate([
            'calendar_id' => ['required', 'integer'], 'type' => ['required', Rule::in(['event', 'task'])],
            'status' => ['sometimes', Rule::in(['todo', 'doing', 'done'])],
            'title' => ['required', 'string', 'max:255'], 'description' => ['nullable', 'string'],
            'location' => ['nullable', 'string', 'max:255'], 'start_at' => ['required', 'date'],
            'end_at' => ['required', 'date', 'after_or_equal:start_at'], 'all_day' => ['sometimes', 'boolean'],
            'repeat_type' => ['required', Rule::in(['none', 'daily', 'weekly', 'monthly', 'yearly'])],
            'repeat_interval' => ['required', 'integer', 'min:1', 'max:100'],
            'repeat_until' => ['nullable', 'date', 'after_or_equal:start_at'],
            'completed_at' => ['nullable', 'date'],
            'steps' => ['sometimes', 'array'], 'steps.*' => ['string', 'max:255'],
            'reminders' => ['sometimes', 'array'], 'reminders.*' => ['integer', 'min:0', 'max:525600'],
        ]);
        if ($data['type'] === 'task' && isset($data['status'])) {
            $data['completed_at'] = $data['status'] === 'done' ? ($data['completed_at'] ?? now()) : null;
        }
        return $data;
    }

    private function children(Event $event, array $data): void
    {
        if (array_key_exists('steps', $data)) {
            $titles = array_values(array_unique($data['steps']));
            $event->steps()->whereNotIn('title', $titles)->delete();
            foreach ($titles as $position => $title) {
                $event->steps()->updateOrCreate(['title' => $title], ['position' => $position]);
            }
        }
        if (array_key_exists('reminders', $data)) {
            $event->reminders()->delete();
            foreach (array_unique($data['reminders']) as $minutes) {
                $event->reminders()->create(['minutes_before' => $minutes]);
            }
        }
    }

    private function owner(Request $request, Event $event): void
    {
        abort_unless($event->calendar()->where('user_id', $request->user()->id)->exists(), 403);
    }

    private function calendar(Request $request, int $id): void
    {
        abort_unless($request->user()->calendars()->whereKey($id)->exists(), 422, 'Lịch không thuộc tài khoản.');
    }
}
