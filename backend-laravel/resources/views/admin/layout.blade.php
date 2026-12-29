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
            'admin/records/workspaces' => 'Không gian làm việc',
            'admin/members' => 'Thành viên nhóm',
            'admin/records/tasks' => 'Công việc nhóm',
            'admin/records/personal-tasks' => 'Công việc cá nhân',
            'admin/records/events' => 'Sự kiện cá nhân',
            'admin/records/calendars' => 'Lịch cá nhân',
            'admin/records/event-steps' => 'Bước nhỏ',
            'admin/records/event-reminders' => 'Nhắc lịch',
            'admin/records/event-exceptions' => 'Ngoại lệ lịch',
            'admin/assignments' => 'Phân công',
            'admin/records/comments' => 'Bình luận',
            'admin/documents' => 'Tài liệu',
        ] as $duongDan => $ten)
            <a href="/{{ $duongDan }}" class="{{ request()->is($duongDan, $duongDan.'/*') ? 'active' : '' }}">{{ $ten }}</a>
        @endforeach

    </aside>
    @endauth

    <main class="noi-dung">
        @auth
        <header class="thanh-quan-tri">
            <h1>@yield('title')</h1>
            <form method="post" action="/admin/logout">
                @csrf
                <button type="submit">Đăng xuất</button>
            </form>
        </header>
        @endauth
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
