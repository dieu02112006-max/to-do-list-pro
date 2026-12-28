<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Calendar extends Model
{
    protected $fillable = ['user_id', 'name', 'color', 'is_default', 'is_visible'];
    protected $casts = ['is_default' => 'boolean', 'is_visible' => 'boolean'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
    public function events()
    {
        return $this->hasMany(Event::class);
    }
}
