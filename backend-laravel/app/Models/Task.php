<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    protected function serializeDate(\DateTimeInterface $date): string
    {
        return $date->format('Y-m-d\TH:i:s');
    }

    protected $fillable = ['workspace_id', 'created_by', 'title', 'description', 'status', 'priority', 'due_at'];
    protected $casts = ['due_at' => 'datetime'];

    public function workspace()
    {
        return $this->belongsTo(Workspace::class);
    }
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }
    public function assignment()
    {
        return $this->hasOne(TaskAssignment::class);
    }
    public function comments()
    {
        return $this->hasMany(Comment::class);
    }
}
