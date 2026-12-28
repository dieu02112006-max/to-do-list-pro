<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Comment;

class CommentController extends Controller
{
    public function index()
    {
        $comments = Comment::with(['task', 'user'])->latest('id')->paginate(10);

        return view('admin.comments', ['comments' => $comments]);
    }

    public function destroy(Comment $comment)
    {
        $comment->delete();
        return back();
    }
}
