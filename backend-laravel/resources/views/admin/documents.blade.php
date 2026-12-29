@extends('admin.layout')
@section('title', 'Tài liệu')
@section('content')

<form class="record-form khung mb-3" method="post" action="/admin/documents" enctype="multipart/form-data">
    @csrf
    <div class="record-field">
        <label for="document-workspace">Không gian lưu tài liệu</label>
        <select id="document-workspace" name="workspace_id" required>
            <option value="">Chọn không gian</option>
            @foreach ($workspaces as $workspace)
                <option value="{{ $workspace->id }}">{{ $workspace->id }} · {{ $workspace->name }}</option>
            @endforeach
        </select>
    </div>
    <div class="record-field">
        <label for="document-file">Tệp tài liệu</label>
        <input id="document-file" type="file" name="file" required>
    </div>
    <div><button type="submit">Tải lên</button></div>
</form>
<div class="table-responsive">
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
        <td>
            <form method="post" action="/admin/documents/{{ $doc->id }}" class="record-actions">
                @csrf @method('PUT')
                <input name="name" value="{{ $doc->name }}" aria-label="Tên tài liệu" required maxlength="255">
                <button>Lưu tên</button>
            </form>
        </td>
        <td>{{ $doc->workspace->name }}</td>
        <td>{{ $doc->uploader->name }}</td>
        <td>{{ round($doc->size / 1024) }} KB</td>
        <td><div class="record-actions">
            <a class="record-edit" href="/admin/documents/{{ $doc->id }}/download">Tải xuống</a>
            <form method="post" action="/admin/documents/{{ $doc->id }}"
                onsubmit="return confirm('Xóa tài liệu này?')">
                @csrf
                @method('DELETE')
                <button class="record-delete">Xóa</button>
            </form>
        </div></td>
    </tr>
    @endforeach
</table>
</div>
{{ $documents->links() }}
@endsection
