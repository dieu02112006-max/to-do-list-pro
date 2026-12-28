<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EventReminder extends Model
{
    protected $fillable = ['event_id', 'minutes_before'];

    public function event()
    {
        return $this->belongsTo(Event::class);
    }
}
