<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\TaskList;
use App\Http\Requests\StoreTaskListRequest;
use App\Http\Requests\UpdateTaskListRequest;
use App\Http\Requests\ReorderTaskListsRequest;
use Illuminate\Support\Facades\Auth;

class TaskListController extends Controller
{
    public function store(StoreTaskListRequest $request)
    {
        if(Auth::user()->can('create-task-lists')){
            $validated = $request->validated();

            $project = Project::find($validated['project_id']);
            if (!$project || !$project->isAccessible()) {
                return back()->with('error', __('Permission denied'));
            }

            if ($project->status === 'archived') {
                return back()->with('error', __('Archived projects cannot be changed.'));
            }

            $taskList = new TaskList();
            $taskList->project_id = $project->id;
            $taskList->name = $validated['name'] ?? '';
            $taskList->position = (int) TaskList::where('project_id', $project->id)->max('position') + 1;
            $taskList->is_done = $request->boolean('is_done', false);
            $taskList->creator_id = Auth::id();
            $taskList->created_by = creatorId();
            $taskList->save();

            return back()->with('success', __('The task list has been created successfully.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function update(UpdateTaskListRequest $request, TaskList $task_list)
    {
        if(Auth::user()->can('edit-task-lists')){
            if (!$this->canAccess($task_list)) {
                return back()->with('error', __('Permission denied'));
            }

            if ($task_list->project->status === 'archived') {
                return back()->with('error', __('Archived projects cannot be changed.'));
            }

            $validated = $request->validated();

            $task_list->name = $validated['name'] ?? '';
            $task_list->is_done = $request->boolean('is_done', false);
            $task_list->save();

            return back()->with('success', __('The task list details are updated successfully.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function destroy(TaskList $task_list)
    {
        if(Auth::user()->can('delete-task-lists')){
            if (!$this->canAccess($task_list)) {
                return back()->with('error', __('Permission denied'));
            }

            if ($task_list->project->status === 'archived') {
                return back()->with('error', __('Archived projects cannot be changed.'));
            }

            if ($task_list->tasks()->exists()) {
                return back()->with('error', __('This list has tasks. Please move or delete its tasks first.'));
            }

            $task_list->delete();

            return back()->with('success', __('The task list has been deleted.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function reorder(ReorderTaskListsRequest $request)
    {
        if(Auth::user()->can('edit-task-lists')){
            $validated = $request->validated();

            $project = Project::find($validated['project_id']);
            if (!$project || !$project->isAccessible()) {
                return back()->with('error', __('Permission denied'));
            }

            $listIds = array_values($validated['list_ids']);
            $validCount = TaskList::where('project_id', $project->id)->whereIn('id', $listIds)->count();
            if ($validCount !== count($listIds)) {
                return back()->with('error', __('The selected task list is invalid.'));
            }

            foreach ($listIds as $position => $listId) {
                TaskList::where('id', $listId)->update(['position' => $position]);
            }

            return back()->with('success', __('The task lists have been reordered.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    private function canAccess(TaskList $taskList)
    {
        return $taskList->created_by == creatorId()
            && $taskList->project
            && $taskList->project->isAccessible();
    }
}
