<!doctype html>
<html lang="vi">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Quản trị</title>
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css">
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Serif+4:wght@500;700&display=swap">
    <link rel="stylesheet" href="{{ asset('css/admin.css') }}">
</head>
<body>
<div class="khung-trang">
    @auth
    <aside class="sidebar menu">
        <div class="h3 mb-4">✓ Quản trị</div>

        @foreach ([
            'admin' => 'Thống kê',
            'admin/users' => 'Người dùng',
            'admin/workspaces' => 'Nhóm',
            'admin/members' => 'Thành viên nhóm',
            'admin/tasks' => 'Công việc',
            'admin/assignments' => 'Phân công',
            'admin/comments' => 'Bình luận',
            'admin/documents' => 'Tài liệu',
            'admin/calendar-reports/calendars' => 'Thống kê lịch',
            'admin/calendar-reports/events' => 'Thống kê mục lịch',
            'admin/calendar-reports/event-steps' => 'Thống kê bước nhỏ',
            'admin/calendar-reports/event-reminders' => 'Thống kê nhắc lịch',
            'admin/calendar-reports/event-exceptions' => 'Thống kê ngoại lệ',
        ] as $duongDan => $ten)
            <a href="/{{ $duongDan }}" class="{{ request()->is($duongDan) ? 'active' : '' }}">{{ $ten }}</a>
        @endforeach

        <form method="post" action="/admin/logout" class="mt-auto">
            @csrf
            <button class="btn btn-outline-danger w-100">Đăng xuất</button>
        </form>
    </aside>
    @endauth

    <main class="noi-dung">
        @if (session('success'))
            <div class="alert alert-success">{{ session('success') }}</div>
        @endif
        @if ($errors->any())
            <div class="alert alert-danger">
                @foreach ($errors->all() as $error)
                    <div>{{ $error }}</div>
                @endforeach
            </div>
        @endif
        @yield('content')
    </main>
</div>
</body>
</html>
