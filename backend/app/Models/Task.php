<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Task extends Model
{
    protected $fillable = ['title', 'description', 'status', 'priority', 'due_date', 'assigned_to'];

        public function project()  { return $this->belongsTo(Project::class); }
        public function assignee() { return $this->belongsTo(User::class, 'assigned_to'); }
        public function comments() { return $this->hasMany(Comment::class); }
        protected function casts(): array
        {
            return ['due_date' => 'date'];
        }
}
