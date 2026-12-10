<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Auth;

class Project extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'color',
        'status',
        'start_date',
        'end_date',
        'owner_id',
        'creator_id',
        'created_by'
    ];

    protected $casts = [
        'start_date' => 'date:Y-m-d',
        'end_date' => 'date:Y-m-d',
    ];

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'creator_id');
    }

    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'project_members', 'project_id', 'user_id')->withTimestamps();
    }

    public function taskLists(): HasMany
    {
        return $this->hasMany(TaskList::class)->orderBy('position');
    }

    public function tasks(): HasMany
    {
        return $this->hasMany(Task::class);
    }

    /**
     * Projects of the logged in user's company that the user is allowed to see:
     * manage-any-projects sees all, manage-own-projects sees the projects they
     * created, own or are a member of.
     */
    public function scopeAccessible($query)
    {
        $user = Auth::user();

        return $query->where('projects.created_by', creatorId())
            ->where(function ($q) use ($user) {
                if ($user->can('manage-any-projects')) {
                    $q->whereRaw('1 = 1');
                } elseif ($user->can('manage-own-projects')) {
                    $q->where('projects.creator_id', $user->id)
                        ->orWhere('projects.owner_id', $user->id)
                        ->orWhereHas('members', fn($m) => $m->where('users.id', $user->id));
                } else {
                    $q->whereRaw('1 = 0');
                }
            });
    }

    public function isAccessible(): bool
    {
        $user = Auth::user();

        if ($this->created_by != creatorId()) {
            return false;
        }

        if ($user->can('manage-any-projects')) {
            return true;
        }

        if ($user->can('manage-own-projects')) {
            return $this->creator_id == $user->id
                || $this->owner_id == $user->id
                || $this->members()->where('users.id', $user->id)->exists();
        }

        return false;
    }

    public function hasMember($userId): bool
    {
        return $this->owner_id == $userId || $this->members()->where('users.id', $userId)->exists();
    }
}
