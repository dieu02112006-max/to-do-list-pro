<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    protected $fillable = ['workspace_id', 'created_by', 'assignee_id', 'title', 'description', 'status', 'priority', 'due_at'];
    protected $casts = ['due_at' => 'datetime'];

    public function workspace()
    {
        return $this->belongsTo(Workspace::class);
    }
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function assignee()
    {
        return $this->belongsTo(User::class, 'assignee_id');
    }
    public function comments()
    {
        return $this->hasMany(Comment::class);
    }
}
