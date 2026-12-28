<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EventStep extends Model
{
    protected $fillable = ['event_id', 'title', 'is_done', 'position'];
    protected $casts = ['is_done' => 'boolean'];

    public function event()
    {
        return $this->belongsTo(Event::class);
    }
}
