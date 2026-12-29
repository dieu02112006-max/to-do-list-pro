<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    protected function serializeDate(\DateTimeInterface $date): string
    {
        return $date->format('Y-m-d\TH:i:s');
    }

    protected $fillable = ['calendar_id', 'type', 'status', 'title', 'description', 'location', 'start_at', 'end_at', 'all_day', 'color', 'repeat_type', 'repeat_interval', 'repeat_until', 'completed_at'];
    protected $casts = [
        'start_at' => 'datetime',
        'end_at' => 'datetime',
        'completed_at' => 'datetime',
        'repeat_until' => 'date',
        'all_day' => 'boolean',
    ];

    public function calendar()
    {
        return $this->belongsTo(Calendar::class);
    }
    public function steps()
    {
        return $this->hasMany(EventStep::class);
    }
    public function reminders()
    {
        return $this->hasMany(EventReminder::class);
    }
    public function exceptions()
    {
        return $this->hasMany(EventException::class);
    }
}
