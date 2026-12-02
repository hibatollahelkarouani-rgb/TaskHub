<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = ['name', 'email', 'password'];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function ownedProjects() { return $this->hasMany(Project::class, 'owner_id'); }
    public function projects()      { return $this->belongsToMany(Project::class); }
    public function assignedTasks() { return $this->hasMany(Task::class, 'assigned_to'); }
    public function isAdmin(): bool
    {
         return $this->role === 'admin';
    }  
}