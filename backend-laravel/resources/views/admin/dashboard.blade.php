@extends('admin.layout')

@section('content')
<h1 class="display-5">Trạm điều hành.</h1>
<p class="text-muted">Tổng quan hoạt động của các nhóm.</p>

<div class="row g-3">
    @foreach ([
    ['Thành viên', $users, 'xanh-la'],
    ['Nhóm', $groups, 'cam'],
    ['Công việc', $tasks, 'xanh-bien'],
    ['Tỷ lệ hoàn thành', ($tasks ? round($done * 100 / $tasks) : 0).'%', 'toi'],
    ] as [$ten, $giaTri, $mau])
    <div class="col-6 col-xl-3">
        <div class="the {{ $mau }}">
            <small>{{ $ten }}</small>
            <div class="so">{{ $giaTri }}</div>
        </div>
    </div>
    @endforeach
</div>

<div class="khung mt-3">
    <h2 class="h4">Tiến độ công việc</h2>
    <div class="d-flex gap-1 my-3" style="height: 20px">
        <div style="--todo: {{ $todo }}; flex: var(--todo); background: #7a944c"></div>
        <div style="--doing: {{ $doing }}; flex: var(--doing); background: #d47b45"></div>
        <div style="--done: {{ $done }}; flex: var(--done); background: #527a6c"></div>
    </div>
    <div>Chờ xử lý: {{ $todo }} · Đang thực hiện: {{ $doing }} · Hoàn thành: {{ $done }}</div>
</div>
@endsection