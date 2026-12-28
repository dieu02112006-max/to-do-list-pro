@extends('admin.layout')
@section('title', 'Tài liệu')
@section('content')

<table class="table">
    <tr>
        <th>Tên file</th>
        <th>Nhóm</th>
        <th>Người tải lên</th>
        <th>Dung lượng</th>
        <th></th>
    </tr>
    @foreach ($documents as $doc)
    <tr>
        <td>{{ $doc->name }}</td>
        <td>{{ $doc->workspace->name }}</td>
        <td>{{ $doc->uploader->name }}</td>
        <td>{{ round($doc->size / 1024) }} KB</td>
        <td>
            <form method="post" action="/admin/documents/{{ $doc->id }}"
                onsubmit="return confirm('Xóa tài liệu này?')">
                @csrf
                @method('DELETE')
                <button>Xóa</button>
            </form>
        </td>
    </tr>
    @endforeach
</table>
{{ $documents->links() }}
@endsection
