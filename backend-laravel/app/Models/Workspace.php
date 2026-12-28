<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Workspace extends Model
{
    protected $fillable = ['name', 'owner_id', 'is_personal'];
    protected $casts = ['is_personal' => 'boolean'];

    public function members()
    {
        return $this->belongsToMany(User::class, 'workspace_user')->withPivot('role');
    }
    public function owner()
    {
        return $this->belongsTo(User::class, 'owner_id');
    }
    public function tasks()
    {
        return $this->hasMany(Task::class);
    }
    public function documents()
    {
        return $this->hasMany(Document::class);
    }
}
