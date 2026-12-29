@extends('admin.layout')
@section('title', $config[0])
@section('content')
<div class="record-toolbar">
    <a class="record-primary" href="/admin/records/{{ $resource }}/create">+ Thêm mới</a>
    @if (isset($config[2]['title']) || isset($config[2]['name']))
    <form method="get" class="user-filter">
        <input name="q" value="{{ request('q') }}" placeholder="Tìm theo tên" aria-label="Tìm theo tên">
        <button>Tìm kiếm</button>
        <a class="reset-filter" href="/admin/records/{{ $resource }}">Xóa bộ lọc</a>
    </form>
    @endif
</div>
<div class="table-responsive">
<table class="table">
    <thead><tr>
        <th>ID</th>
        @foreach ($config[2] as [$label, $type]) <th>{{ $label }}</th> @endforeach
        <th>Thao tác</th>
    </tr></thead>
    <tbody>
    @forelse ($records as $item)
        <tr>
            <td>{{ $item->id }}</td>
            @foreach ($config[2] as $key => [$label, $type])
                @php($value = $item->{$key})
                <td>
                    @if (isset($references[$key]) && $value !== null)
                        {{ $references[$key][$value] ?? $value }}
                    @else
                        {{ is_bool($value) || $type === 'bool' ? ($value ? 'Có' : 'Không') : ($value instanceof \DateTimeInterface ? $value->format('d/m/Y H:i') : ($value ?? '—')) }}
                    @endif
                </td>
            @endforeach
            <td><div class="record-actions">
                <a class="record-edit" href="/admin/records/{{ $resource }}/{{ $item->id }}/edit">Sửa</a>
                <form method="post" action="/admin/records/{{ $resource }}/{{ $item->id }}" onsubmit="return confirm('Xóa bản ghi này? Dữ liệu liên quan có thể bị xóa theo.')">
                    @csrf @method('DELETE')
                    <button class="record-delete">Xóa</button>
                </form>
            </div></td>
        </tr>
    @empty
        <tr><td colspan="{{ count($config[2]) + 2 }}">Chưa có dữ liệu.</td></tr>
    @endforelse
    </tbody>
</table>
</div>
{{ $records->links() }}
@endsection

