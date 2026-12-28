@extends('admin.layout')
@section('content')

<h1>Bình luận</h1>
<table class="table">
    <tr>
        <th>Người viết</th>
        <th>Công việc</th>
        <th>Nội dung</th>
        <th></th>
    </tr>
    @foreach ($comments as $comment)
    <tr>
        <td>{{ $comment->user->name }}</td>
        <td>{{ $comment->task->title }}</td>
        <td>{{ $comment->content }}</td>
        <td>
            <form method="post" action="/admin/comments/{{ $comment->id }}"
                onsubmit="return confirm('Xóa bình luận này?')">
                @csrf
                @method('DELETE')
                <button>Xóa</button>
            </form>
        </td>
    </tr>
    @endforeach
</table>
@endsection