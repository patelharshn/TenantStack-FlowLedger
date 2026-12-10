<?php

namespace App\Http\Controllers;

use App\Models\Label;
use App\Models\Project;
use App\Models\Task;
use App\Models\User;
use App\Http\Requests\StoreProjectRequest;
use App\Http\Requests\UpdateProjectRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class ProjectController extends Controller
{
    public function index()
    {
        if(Auth::user()->can('manage-projects')){
            $projects = Project::select('projects.id', 'projects.name', 'projects.description', 'projects.color', 'projects.status', 'projects.start_date', 'projects.end_date', 'projects.owner_id', 'projects.creator_id', 'projects.created_at')
                ->accessible()
                ->with(['owner:id,name', 'members:id,name'])
                ->withCount(['tasks', 'tasks as completed_tasks_count' => fn($q) => $q->where('status', 'completed')])
                ->when(request('name'), fn($q) => $q->where('projects.name', 'like', '%' . request('name') . '%'))
                ->when(request('status'), fn($q) => $q->where('projects.status', request('status')))
                ->when(request('owner_id'), fn($q) => $q->where('projects.owner_id', request('owner_id')))
                ->when(request('sort'), fn($q) => $q->orderBy(request('sort'), request('direction', 'asc')), fn($q) => $q->latest())
                ->paginate(request('per_page', 10))
                ->withQueryString();

            $projects->getCollection()->transform(function ($project) {
                $project->member_ids = $project->members->pluck('id')->values();
                return $project;
            });

            return Inertia::render('projects/index', [
                'projects' => $projects,
                'users' => $this->tenantUsers(),
            ]);
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function store(StoreProjectRequest $request)
    {
        if(Auth::user()->can('create-projects')){
            $limit = canCreateResource('projects', 'max_projects');
            if (!$limit['can_create']) {
                return redirect()->route('projects.index')->with('error', $limit['message']);
            }

            $validated = $request->validated();

            $ownerId = $validated['owner_id'] ?? Auth::id();
            $memberIds = $validated['member_ids'] ?? [];

            if (!$this->belongsToCompany(array_merge([$ownerId], $memberIds))) {
                return redirect()->route('projects.index')->with('error', __('The selected owner or members are invalid.'));
            }

            $project = new Project();
            $project->name = $validated['name'] ?? '';
            $project->description = $validated['description'] ?? null;
            $project->color = $validated['color'] ?? '#3b82f6';
            $project->status = 'active';
            $project->start_date = $validated['start_date'] ?? null;
            $project->end_date = $validated['end_date'] ?? null;
            $project->owner_id = $ownerId;
            $project->creator_id = Auth::id();
            $project->created_by = creatorId();
            $project->save();

            $project->members()->sync($memberIds);

            foreach ([['To Do', false], ['In Progress', false], ['Done', true]] as $position => $list) {
                $project->taskLists()->create([
                    'name' => $list[0],
                    'position' => $position,
                    'is_done' => $list[1],
                    'creator_id' => Auth::id(),
                    'created_by' => creatorId(),
                ]);
            }

            return redirect()->route('projects.index')->with('success', __('The project has been created successfully.'));
        }
        else{
            return redirect()->route('projects.index')->with('error', __('Permission denied'));
        }
    }

    public function update(UpdateProjectRequest $request, Project $project)
    {
        if(Auth::user()->can('edit-projects')){
            if (!$project->isAccessible()) {
                return redirect()->route('projects.index')->with('error', __('Permission denied'));
            }

            $validated = $request->validated();

            $ownerId = $validated['owner_id'] ?? $project->owner_id;
            $memberIds = $validated['member_ids'] ?? [];

            if (!$this->belongsToCompany(array_merge([$ownerId], $memberIds))) {
                return back()->with('error', __('The selected owner or members are invalid.'));
            }

            $project->name = $validated['name'] ?? '';
            $project->description = $validated['description'] ?? null;
            $project->color = $validated['color'] ?? '#3b82f6';
            $project->start_date = $validated['start_date'] ?? null;
            $project->end_date = $validated['end_date'] ?? null;
            $project->owner_id = $ownerId;
            $project->save();

            $this->syncMembers($project, $memberIds);

            return back()->with('success', __('The project details are updated successfully.'));
        }
        else{
            return redirect()->route('projects.index')->with('error', __('Permission denied'));
        }
    }

    public function destroy(Project $project)
    {
        if(Auth::user()->can('delete-projects')){
            if (!$project->isAccessible()) {
                return redirect()->route('projects.index')->with('error', __('Permission denied'));
            }

            $project->delete();

            return redirect()->route('projects.index')->with('success', __('The project has been deleted.'));
        }
        else{
            return redirect()->route('projects.index')->with('error', __('Permission denied'));
        }
    }

    public function show(Project $project)
    {
        if(Auth::user()->can('view-projects')){
            if (!$project->isAccessible()) {
                return redirect()->route('projects.index')->with('error', __('Permission denied'));
            }

            $project->load(['owner:id,name', 'members:id,name']);
            $project->member_ids = $project->members->pluck('id')->values();

            $lists = $project->taskLists()->select('id', 'project_id', 'name', 'position', 'is_done')->get();

            $tasks = Task::accessible()
                ->where('tasks.project_id', $project->id)
                ->with(['labels:id,name,color', 'assignee:id,name', 'creator:id,name', 'comments.user:id,name', 'attachments.media'])
                ->orderBy('tasks.position')
                ->get()
                ->map(fn($task) => $this->formatTask($task));

            $assignees = $project->members->push($project->owner)->filter()->unique('id')->values()->map(fn($user) => ['id' => $user->id, 'name' => $user->name]);

            return Inertia::render('projects/show', [
                'project' => $project,
                'lists' => $lists,
                'tasks' => $tasks,
                'assignees' => $assignees,
                'labels' => Label::select('id', 'name', 'color')->where('created_by', creatorId())->orderBy('name')->get(),
                'users' => $this->tenantUsers(),
            ]);
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function archive(Project $project)
    {
        if(Auth::user()->can('archive-projects')){
            if (!$project->isAccessible()) {
                return redirect()->route('projects.index')->with('error', __('Permission denied'));
            }

            $project->status = $project->status === 'archived' ? 'active' : 'archived';
            $project->save();

            return back()->with('success', $project->status === 'archived'
                ? __('The project has been archived.')
                : __('The project has been restored.'));
        }
        else{
            return redirect()->route('projects.index')->with('error', __('Permission denied'));
        }
    }

    public function members(Request $request, Project $project)
    {
        if(Auth::user()->can('edit-projects')){
            if (!$project->isAccessible()) {
                return redirect()->route('projects.index')->with('error', __('Permission denied'));
            }

            $validated = $request->validate([
                'member_ids' => 'nullable|array',
                'member_ids.*' => 'integer|exists:users,id',
            ], [
                'member_ids.array' => __('Members must be a valid list.'),
                'member_ids.*.exists' => __('One of the selected members is invalid.'),
            ]);

            $memberIds = $validated['member_ids'] ?? [];

            if (!$this->belongsToCompany($memberIds)) {
                return back()->with('error', __('The selected owner or members are invalid.'));
            }

            $this->syncMembers($project, $memberIds);

            return back()->with('success', __('The project members are updated successfully.'));
        }
        else{
            return redirect()->route('projects.index')->with('error', __('Permission denied'));
        }
    }

    private function syncMembers(Project $project, array $memberIds)
    {
        $project->members()->sync($memberIds);

        // Tasks assigned to someone who is no longer part of the project become unassigned
        Task::where('project_id', $project->id)
            ->whereNotNull('assigned_to')
            ->where('assigned_to', '!=', $project->owner_id)
            ->whereNotIn('assigned_to', $memberIds)
            ->update(['assigned_to' => null]);
    }

    private function tenantUsers()
    {
        return User::select('id', 'name')
            ->where(fn($q) => $q->where('created_by', creatorId())->orWhere('id', creatorId()))
            ->orderBy('name')
            ->get();
    }

    private function belongsToCompany(array $userIds)
    {
        $userIds = array_unique(array_filter($userIds));

        return User::whereIn('id', $userIds)
            ->where(fn($q) => $q->where('created_by', creatorId())->orWhere('id', creatorId()))
            ->count() === count($userIds);
    }

    private function formatTask(Task $task)
    {
        return [
            'id' => $task->id,
            'project_id' => $task->project_id,
            'task_list_id' => $task->task_list_id,
            'title' => $task->title,
            'description' => $task->description,
            'priority' => $task->priority,
            'status' => $task->status,
            'due_date' => $task->due_date ? $task->due_date->format('Y-m-d') : null,
            'completed_at' => $task->completed_at,
            'assigned_to' => $task->assigned_to,
            'assignee' => $task->assignee ? ['name' => $task->assignee->name] : null,
            'creator' => $task->creator ? ['id' => $task->creator->id, 'name' => $task->creator->name] : null,
            'labels' => $task->labels,
            'label_ids' => $task->labels->pluck('id')->values(),
            'comments' => $task->comments->map(fn($comment) => [
                'id' => $comment->id,
                'comment' => $comment->comment,
                'user_id' => $comment->user_id,
                'user' => $comment->user ? ['id' => $comment->user->id, 'name' => $comment->user->name] : null,
                'created_at' => $comment->created_at,
            ])->values(),
            'attachments' => $task->attachments->map(function ($attachment) {
                $media = $attachment->media;
                return [
                    'id' => $attachment->id,
                    'name' => $media ? $media->name : '',
                    'size' => $media ? $media->size : 0,
                    'url' => $media ? Storage::disk($media->disk)->url('media/' . $media->file_name) : '',
                ];
            })->values(),
        ];
    }
}
