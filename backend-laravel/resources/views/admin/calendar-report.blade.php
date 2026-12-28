@extends('admin.layout')
@section('content')
<h1>{{ $title }}</h1>
<p class="text-muted">Thống kê tổng hợp các mục cá nhân.</p>
<div class="khung mb-3">
    <small>Tổng số</small>
    <div class="h2 mb-0">{{ $total }}</div>
</div>
<table class="table">
    <tr><th>Phân loại</th><th>Số lượng</th></tr>
    @forelse ($counts as $count)
    <tr>
        <td>
            @if ($labels === null)
                Trước {{ $count->value }} phút
            @else
                {{ $labels[$count->value] ?? $count->value }}
            @endif
        </td>
        <td>{{ $count->total }}</td>
    </tr>
    @empty
    <tr><td colspan="2">Chưa có dữ liệu.</td></tr>
    @endforelse
</table>
@endsection
