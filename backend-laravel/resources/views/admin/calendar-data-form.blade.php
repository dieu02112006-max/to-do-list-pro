@extends('admin.layout')
@section('title', ($item->exists ? 'Sửa ' : 'Thêm ').$config[0])
@section('content')
<form class="record-form khung" method="post" action="/admin/records/{{ $resource }}{{ $item->exists ? '/'.$item->id : '' }}">
    @csrf
    @if ($item->exists) @method('PUT') @endif
    @foreach ($config[2] as $key => [$label, $type])
        @php
            $value = $item->{$key};
            if ($value instanceof \DateTimeInterface) {
                $value = $value->format($type === 'date' || $type === 'date?' ? 'Y-m-d' : 'Y-m-d\TH:i');
            }
            $value = old($key, $value ?? match ($type) {
                'bool' => 0, 'status' => 'todo', 'repeat' => 'none', 'interval' => 1,
                'number' => 0, 'color' => '#1a73e8', default => '',
            });
        @endphp
        <div class="record-field">
            <label for="{{ $key }}">{{ $label }}</label>
            @if (str_starts_with($type, 'ref:') || str_starts_with($type, 'ref?:'))
                <select id="{{ $key }}" name="{{ $key }}" @if (str_starts_with($type, 'ref:')) required @endif>
                    <option value="">{{ str_starts_with($type, 'ref?:') ? 'Không chọn' : 'Chọn '.$label }}</option>
                    @foreach ($options[$key] as $option)
                        <option value="{{ $option->id }}" @selected($value == $option->id)>
                            {{ $option->id }} · {{ $option->name ?? $option->title }}
                        </option>
                    @endforeach
                </select>
            @elseif (in_array($type, ['bool', 'status', 'repeat', 'priority']))
                @php
                    $choices = match ($type) {
                        'bool' => [0 => 'Không', 1 => 'Có'],
                        'status' => ['todo' => 'Chờ xử lý', 'doing' => 'Đang thực hiện', 'done' => 'Hoàn thành'],
                        'priority' => ['low' => 'Thấp', 'medium' => 'Trung bình', 'high' => 'Cao'],
                        default => ['none' => 'Không lặp', 'daily' => 'Hằng ngày', 'weekly' => 'Hằng tuần', 'monthly' => 'Hằng tháng', 'yearly' => 'Hằng năm'],
                    };
                @endphp
                <select id="{{ $key }}" name="{{ $key }}">
                    @foreach ($choices as $choice => $caption)
                        <option value="{{ $choice }}" @selected((string) $value === (string) $choice)>{{ $caption }}</option>
                    @endforeach
                </select>
            @elseif (in_array($type, ['long', 'required-long']))
                <textarea id="{{ $key }}" name="{{ $key }}" rows="3">{{ $value }}</textarea>
            @else
                <input id="{{ $key }}" name="{{ $key }}" value="{{ $value }}" type="{{ match ($type) {
                    'datetime', 'datetime?' => 'datetime-local', 'date', 'date?' => 'date',
                    'number', 'interval' => 'number', default => 'text',
                } }}" @if (str_starts_with($type, 'text:') || $type === 'datetime' || $type === 'date') required @endif
                    @if ($type === 'interval') min="1" max="100" @elseif ($type === 'number') min="0" @endif>
            @endif
        </div>
    @endforeach
    <div class="record-actions">
        <button type="submit">Lưu</button>
        <a class="record-edit" href="/admin/records/{{ $resource }}">Quay lại</a>
    </div>
</form>
@endsection

