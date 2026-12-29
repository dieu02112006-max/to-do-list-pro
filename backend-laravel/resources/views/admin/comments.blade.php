@extends('admin.layout')
@section('title', 'Bình luận')
@section('content')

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
        <td>{{ $comment->task?->title ?? 'Thảo luận nhóm' }}</td>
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
{{ $comments->links() }}
@endsection
