<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Auth;

class Task extends Model
{
    use HasFactory;

    protected $fillable = [
        'project_id',
        'task_list_id',
        'title',
        'description',
        'priority',
        'status',
        'due_date',
        'position',
        'assigned_to',
        'completed_at',
        'creator_id',
        'created_by'
    ];

    protected $casts = [
        'due_date' => 'date:Y-m-d',
        'completed_at' => 'datetime',
    ];

    public function project(): BelongsTo
    {
        return $this->belongsTo(Project::class);
    }

    public function taskList(): BelongsTo
    {
        return $this->belongsTo(TaskList::class, 'task_list_id');
    }

    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'creator_id');
    }

    public function labels(): BelongsToMany
    {
        return $this->belongsToMany(Label::class, 'label_task', 'task_id', 'label_id');
    }

    public function comments(): HasMany
    {
        return $this->hasMany(TaskComment::class)->latest();
    }

    public function attachments(): HasMany
    {
        return $this->hasMany(TaskAttachment::class);
    }

    /**
     * Tasks the logged in user may see: they must be able to see the project, and
     * manage-any-tasks sees all of them, manage-own-tasks sees the ones they created
     * or are assigned to.
     */
    public function scopeAccessible($query)
    {
        $user = Auth::user();

        return $query->where('tasks.created_by', creatorId())
            ->whereIn('tasks.project_id', Project::accessible()->select('projects.id'))
            ->where(function ($q) use ($user) {
                if ($user->can('manage-any-tasks')) {
                    $q->whereRaw('1 = 1');
                } elseif ($user->can('manage-own-tasks')) {
                    $q->where('tasks.creator_id', $user->id)->orWhere('tasks.assigned_to', $user->id);
                } else {
                    $q->whereRaw('1 = 0');
                }
            });
    }

    public function isAccessible(): bool
    {
        $user = Auth::user();

        if ($this->created_by != creatorId() || !$this->project || !$this->project->isAccessible()) {
            return false;
        }

        if ($user->can('manage-any-tasks')) {
            return true;
        }

        if ($user->can('manage-own-tasks')) {
            return $this->creator_id == $user->id || $this->assigned_to == $user->id;
        }

        return false;
    }
}
