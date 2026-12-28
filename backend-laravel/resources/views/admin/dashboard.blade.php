@extends('admin.layout')

@section('title', 'Thống kê')
@section('content')
<nav class="tab-thong-ke" aria-label="Các tab thống kê">
    @foreach ($tabs as $key => $label)
        <a href="{{ url('/admin').'?tab='.$key }}"
           class="{{ $tab === $key ? 'active' : '' }}"
           @if ($tab === $key) aria-current="page" @endif>{{ $label }}</a>
    @endforeach
</nav>

<p class="text-muted">
    @if ($tab === 'overview')
        Tổng hợp tài khoản, nhóm và công việc nhóm trong hệ thống.
    @elseif ($tab === 'group')
        Tiến độ công việc của các nhóm. Việc quá hạn là việc đã qua hạn và chưa hoàn thành.
    @else
        Số lượng lịch và việc cá nhân do tất cả người dùng tạo.
    @endif
</p>

<div class="row g-3">
    @foreach ($stats as [$label, $count, $description])
        <div class="col-12 col-md-6 col-xl-4">
            <div class="the xanh-la the-thong-ke">
                <h2 class="h5">{{ $label }}</h2>
                <div class="so">{{ number_format($count) }}</div>
                <p>{{ $description }}</p>
            </div>
        </div>
    @endforeach
</div>
@endsection
