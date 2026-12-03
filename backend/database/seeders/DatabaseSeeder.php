<?php

namespace Database\Seeders;

use App\Models\Comment;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        
        User::forceCreate([
            'name' => 'Admin',
            'email' => 'admin@taskhub.test',
            'password' => 'password',
            'role' => 'admin',
        ]);

        
        $members = collect(['Amine', 'Sara', 'Youssef'])->map(fn ($name) => User::create([
            'name' => $name,
            'email' => strtolower($name) . '@taskhub.test',
            'password' => 'password',
        ]));

        $statuses = ['todo', 'in_progress', 'done'];
        $priorities = ['low', 'medium', 'high'];

        
        foreach ($members as $i => $owner) {
            $other = $members[($i + 1) % 3];

            
            $project = $owner->ownedProjects()->create([
                'name' => 'Projet ' . ($i + 1),
                'description' => 'Description du projet ' . ($i + 1),
            ]);

            
            $project->members()->attach([$owner->id, $other->id]);

            for ($j = 1; $j <= 7; $j++) {
                $task = $project->tasks()->create([
                    'title' => "Tâche $j - {$project->name}",
                    'description' => "Description de la tâche $j",
                    'status' => $statuses[array_rand($statuses)],
                    'priority' => $priorities[array_rand($priorities)],
                    'due_date' => now()->addDays(rand(-5, 15)),
                    'assigned_to' => collect([$owner->id, $other->id])->random(),
                ]);

               
                if ($j === 1) {
                    $comment = new Comment(['content' => 'Premier commentaire de test']);
                    $comment->user_id = $owner->id;
                    $task->comments()->save($comment);
                }
            }
        }
    }
}