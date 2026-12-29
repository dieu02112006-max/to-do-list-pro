<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EventException extends Model
{
    protected function serializeDate(\DateTimeInterface $date): string
    {
        return $date->format('Y-m-d\TH:i:s');
    }

    protected $fillable = ['event_id', 'occurrence_date', 'is_cancelled', 'is_completed'];
    protected $casts = ['occurrence_date' => 'date', 'is_cancelled' => 'boolean', 'is_completed' => 'boolean'];

    public function event()
    {
        return $this->belongsTo(Event::class);
    }
}
