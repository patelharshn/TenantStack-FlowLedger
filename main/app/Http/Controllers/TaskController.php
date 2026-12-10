<?php

namespace App\Http\Controllers;

use App\Models\Label;
use App\Models\Project;
use App\Models\Task;
use App\Models\TaskAttachment;
use App\Models\TaskList;
use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Http\Requests\MoveTaskRequest;
use App\Http\Requests\ReorderTasksRequest;
use App\Http\Requests\AssignTaskRequest;
use App\Http\Requests\StoreTaskAttachmentRequest;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Spatie\MediaLibrary\MediaCollections\Models\Media;

class TaskController extends Controller
{
    public function index()
    {
        if(Auth::user()->can('manage-tasks')){
            $tasks = Task::select('tasks.id', 'tasks.project_id', 'tasks.task_list_id', 'tasks.title', 'tasks.description', 'tasks.priority', 'tasks.status', 'tasks.due_date', 'tasks.assigned_to', 'tasks.completed_at', 'tasks.created_at')
                ->accessible()
                ->with(['project:id,name,color,status', 'taskList:id,name', 'assignee:id,name', 'labels:id,name,color'])
                ->when(request('title'), fn($q) => $q->where('tasks.title', 'like', '%' . request('title') . '%'))
                ->when(request('project_id'), fn($q) => $q->where('tasks.project_id', request('project_id')))
                ->when(request('priority'), fn($q) => $q->where('tasks.priority', request('priority')))
                ->when(request('status'), fn($q) => $q->where('tasks.status', request('status')))
                ->when(request('assigned_to'), fn($q) => $q->where('tasks.assigned_to', request('assigned_to')))
                ->when(request('sort'), fn($q) => $q->orderBy('tasks.' . request('sort'), request('direction', 'asc')), fn($q) => $q->latest('tasks.created_at'))
                ->paginate(request('per_page', 10))
                ->withQueryString();

            $tasks->getCollection()->transform(function ($task) {
                $task->label_ids = $task->labels->pluck('id')->values();
                return $task;
            });

            $projects = Project::select('id', 'name', 'owner_id')
                ->accessible()
                ->where('projects.status', 'active')
                ->with(['taskLists:id,project_id,name,position,is_done', 'members:id,name', 'owner:id,name'])
                ->orderBy('projects.name')
                ->get()
                ->map(fn($project) => [
                    'id' => $project->id,
                    'name' => $project->name,
                    'lists' => $project->taskLists,
                    'assignees' => $project->members->push($project->owner)->filter()->unique('id')->values()->map(fn($user) => ['id' => $user->id, 'name' => $user->name]),
                ]);

            return Inertia::render('tasks/index', [
                'tasks' => $tasks,
                'projects' => $projects,
                'labels' => Label::select('id', 'name', 'color')->where('created_by', creatorId())->orderBy('name')->get(),
            ]);
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function store(StoreTaskRequest $request)
    {
        if(Auth::user()->can('create-tasks')){
            $validated = $request->validated();

            $project = Project::find($validated['project_id']);
            if (!$project || !$project->isAccessible()) {
                return back()->with('error', __('Permission denied'));
            }

            if ($project->status === 'archived') {
                return back()->with('error', __('Archived projects cannot be changed.'));
            }

            $taskList = TaskList::where('id', $validated['task_list_id'])->where('project_id', $project->id)->first();
            if (!$taskList) {
                return back()->with('error', __('The selected task list is invalid.'));
            }

            $assignedTo = Auth::user()->can('assign-tasks') ? ($validated['assigned_to'] ?? null) : null;
            if ($assignedTo && !$project->hasMember($assignedTo)) {
                return back()->with('error', __('The assignee must be a member of the project.'));
            }

            $limit = canCreateResource('tasks', 'max_tasks');
            if (!$limit['can_create']) {
                return back()->with('error', $limit['message']);
            }

            $task = new Task();
            $task->project_id = $project->id;
            $task->task_list_id = $taskList->id;
            $task->title = $validated['title'] ?? '';
            $task->description = $validated['description'] ?? null;
            $task->priority = $validated['priority'] ?? 'medium';
            $task->due_date = $validated['due_date'] ?? null;
            $task->assigned_to = $assignedTo;
            $task->position = (int) Task::where('task_list_id', $taskList->id)->max('position') + 1;
            $this->applyListState($task, $taskList);
            $task->creator_id = Auth::id();
            $task->created_by = creatorId();
            $task->save();

            $task->labels()->sync($this->companyLabelIds($validated['label_ids'] ?? []));

            return back()->with('success', __('The task has been created successfully.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function update(UpdateTaskRequest $request, Task $task)
    {
        if(Auth::user()->can('edit-tasks')){
            if (!$task->isAccessible()) {
                return back()->with('error', __('Permission denied'));
            }

            if ($task->project->status === 'archived') {
                return back()->with('error', __('Archived projects cannot be changed.'));
            }

            $validated = $request->validated();

            $taskList = TaskList::where('id', $validated['task_list_id'])->where('project_id', $task->project_id)->first();
            if (!$taskList) {
                return back()->with('error', __('The selected task list is invalid.'));
            }

            if (Auth::user()->can('assign-tasks')) {
                $assignedTo = $validated['assigned_to'] ?? null;
                if ($assignedTo && !$task->project->hasMember($assignedTo)) {
                    return back()->with('error', __('The assignee must be a member of the project.'));
                }
                $task->assigned_to = $assignedTo;
            }

            $task->title = $validated['title'] ?? '';
            $task->description = $validated['description'] ?? null;
            $task->priority = $validated['priority'] ?? 'medium';
            $task->due_date = $validated['due_date'] ?? null;

            if ($task->task_list_id != $taskList->id) {
                if (!Auth::user()->can('move-tasks')) {
                    return back()->with('error', __('Permission denied'));
                }
                $task->task_list_id = $taskList->id;
                $task->position = (int) Task::where('task_list_id', $taskList->id)->max('position') + 1;
                $this->applyListState($task, $taskList);
            }

            $task->save();

            $task->labels()->sync($this->companyLabelIds($validated['label_ids'] ?? []));

            return back()->with('success', __('The task details are updated successfully.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function destroy(Task $task)
    {
        if(Auth::user()->can('delete-tasks')){
            if (!$task->isAccessible()) {
                return back()->with('error', __('Permission denied'));
            }

            $task->delete();

            return back()->with('success', __('The task has been deleted.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function move(MoveTaskRequest $request, Task $task)
    {
        if(Auth::user()->can('move-tasks')){
            if (!$task->isAccessible()) {
                return back()->with('error', __('Permission denied'));
            }

            if ($task->project->status === 'archived') {
                return back()->with('error', __('Archived projects cannot be changed.'));
            }

            $validated = $request->validated();

            $taskList = TaskList::where('id', $validated['task_list_id'])->where('project_id', $task->project_id)->first();
            if (!$taskList) {
                return back()->with('error', __('The selected task list is invalid.'));
            }

            if ($task->task_list_id != $taskList->id) {
                $task->task_list_id = $taskList->id;
                $task->position = (int) Task::where('task_list_id', $taskList->id)->max('position') + 1;
                $this->applyListState($task, $taskList);
                $task->save();
            }

            return back()->with('success', __('The task has been moved successfully.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function reorder(ReorderTasksRequest $request)
    {
        if(Auth::user()->can('move-tasks')){
            $validated = $request->validated();

            $taskList = TaskList::find($validated['task_list_id']);
            if (!$taskList || $taskList->created_by != creatorId() || !$taskList->project || !$taskList->project->isAccessible()) {
                return back()->with('error', __('Permission denied'));
            }

            $tasks = Task::whereIn('id', $validated['task_ids'])->where('project_id', $taskList->project_id)->get()->keyBy('id');
            if ($tasks->count() !== count($validated['task_ids'])) {
                return back()->with('error', __('The selected task is invalid.'));
            }

            foreach (array_values($validated['task_ids']) as $position => $taskId) {
                $task = $tasks[$taskId];
                if (!$task->isAccessible()) {
                    return back()->with('error', __('Permission denied'));
                }
                $task->task_list_id = $taskList->id;
                $task->position = $position;
                $this->applyListState($task, $taskList);
                $task->save();
            }

            return back()->with('success', __('The tasks have been reordered.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function toggleComplete(Task $task)
    {
        if(Auth::user()->can('complete-tasks')){
            if (!$task->isAccessible()) {
                return back()->with('error', __('Permission denied'));
            }

            if ($task->project->status === 'archived') {
                return back()->with('error', __('Archived projects cannot be changed.'));
            }

            if ($task->status === 'completed') {
                $targetList = TaskList::where('project_id', $task->project_id)->where('is_done', false)->orderBy('position')->first();
                $task->status = 'open';
                $task->completed_at = null;
            } else {
                $targetList = TaskList::where('project_id', $task->project_id)->where('is_done', true)->orderBy('position')->first();
                $task->status = 'completed';
                $task->completed_at = now();
            }

            if ($targetList && $task->task_list_id != $targetList->id) {
                $task->task_list_id = $targetList->id;
                $task->position = (int) Task::where('task_list_id', $targetList->id)->max('position') + 1;
            }
            $task->save();

            return back()->with('success', $task->status === 'completed'
                ? __('The task has been marked as completed.')
                : __('The task has been reopened.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function assign(AssignTaskRequest $request, Task $task)
    {
        if(Auth::user()->can('assign-tasks')){
            if (!$task->isAccessible()) {
                return back()->with('error', __('Permission denied'));
            }

            if ($task->project->status === 'archived') {
                return back()->with('error', __('Archived projects cannot be changed.'));
            }

            $validated = $request->validated();
            $assignedTo = $validated['assigned_to'] ?? null;

            if ($assignedTo && !$task->project->hasMember($assignedTo)) {
                return back()->with('error', __('The assignee must be a member of the project.'));
            }

            $task->assigned_to = $assignedTo;
            $task->save();

            return back()->with('success', __('The task assignee is updated successfully.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function storeAttachment(StoreTaskAttachmentRequest $request, Task $task)
    {
        if(Auth::user()->can('edit-tasks')){
            if (!$task->isAccessible()) {
                return back()->with('error', __('Permission denied'));
            }

            $validated = $request->validated();

            $media = Media::where('id', $validated['media_id'])->where('created_by', creatorId())->first();
            if (!$media) {
                return back()->with('error', __('The selected file is invalid.'));
            }

            $attachment = new TaskAttachment();
            $attachment->task_id = $task->id;
            $attachment->media_id = $media->id;
            $attachment->creator_id = Auth::id();
            $attachment->created_by = creatorId();
            $attachment->save();

            return back()->with('success', __('The attachment has been added successfully.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function destroyAttachment(TaskAttachment $attachment)
    {
        if(Auth::user()->can('edit-tasks')){
            if ($attachment->created_by != creatorId() || !$attachment->task || !$attachment->task->isAccessible()) {
                return back()->with('error', __('Permission denied'));
            }

            $attachment->delete();

            return back()->with('success', __('The attachment has been removed.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    /**
     * Moving a task into a done list stamps completed_at, moving it out reopens it.
     */
    private function applyListState(Task $task, TaskList $taskList)
    {
        if ($taskList->is_done) {
            if ($task->status !== 'completed') {
                $task->status = 'completed';
                $task->completed_at = now();
            }
        } else {
            $task->status = 'open';
            $task->completed_at = null;
        }
    }

    private function companyLabelIds(array $labelIds)
    {
        return Label::whereIn('id', $labelIds)->where('created_by', creatorId())->pluck('id')->all();
    }
}
