<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Document extends Model
{
    protected $fillable = ['workspace_id', 'task_id', 'uploaded_by', 'name', 'path', 'size'];

    public function workspace()
    {
        return $this->belongsTo(Workspace::class);
    }
    public function task()
    {
        return $this->belongsTo(Task::class);
    }
    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
