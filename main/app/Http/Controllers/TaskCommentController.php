<?php

namespace App\Http\Controllers;

use App\Models\Task;
use App\Models\TaskComment;
use App\Http\Requests\StoreTaskCommentRequest;
use App\Http\Requests\UpdateTaskCommentRequest;
use Illuminate\Support\Facades\Auth;

class TaskCommentController extends Controller
{
    public function store(StoreTaskCommentRequest $request)
    {
        if(Auth::user()->can('create-task-comments')){
            $validated = $request->validated();

            $task = Task::find($validated['task_id']);
            if (!$task || !$task->isAccessible()) {
                return back()->with('error', __('Permission denied'));
            }

            $comment = new TaskComment();
            $comment->task_id = $task->id;
            $comment->user_id = Auth::id();
            $comment->comment = $validated['comment'] ?? '';
            $comment->creator_id = Auth::id();
            $comment->created_by = creatorId();
            $comment->save();

            return back()->with('success', __('The comment has been added successfully.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function update(UpdateTaskCommentRequest $request, TaskComment $task_comment)
    {
        if(Auth::user()->can('edit-task-comments')){
            if (!$this->canAccess($task_comment) || $task_comment->user_id != Auth::id()) {
                return back()->with('error', __('Permission denied'));
            }

            $validated = $request->validated();

            $task_comment->comment = $validated['comment'] ?? '';
            $task_comment->save();

            return back()->with('success', __('The comment is updated successfully.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function destroy(TaskComment $task_comment)
    {
        if(Auth::user()->can('delete-task-comments')){
            if (!$this->canAccess($task_comment)
                || ($task_comment->user_id != Auth::id() && !Auth::user()->can('manage-any-tasks'))) {
                return back()->with('error', __('Permission denied'));
            }

            $task_comment->delete();

            return back()->with('success', __('The comment has been deleted.'));
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    private function canAccess(TaskComment $comment)
    {
        return $comment->created_by == creatorId()
            && $comment->task
            && $comment->task->isAccessible();
    }
}
