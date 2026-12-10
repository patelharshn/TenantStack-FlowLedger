<?php

namespace App\Http\Controllers;

use App\Models\Label;
use App\Http\Requests\StoreLabelRequest;
use App\Http\Requests\UpdateLabelRequest;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class LabelController extends Controller
{
    public function index()
    {
        if(Auth::user()->can('manage-labels')){
            $labels = Label::select('id', 'name', 'color', 'created_at')
                ->withCount('tasks')
                ->where('created_by', creatorId())
                ->when(request('name'), fn($q) => $q->where('name', 'like', '%' . request('name') . '%'))
                ->when(request('sort'), fn($q) => $q->orderBy(request('sort'), request('direction', 'asc')), fn($q) => $q->latest())
                ->paginate(request('per_page', 10))
                ->withQueryString();

            return Inertia::render('labels/index', [
                'labels' => $labels,
            ]);
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function store(StoreLabelRequest $request)
    {
        if(Auth::user()->can('create-labels')){
            $validated = $request->validated();

            $label = new Label();
            $label->name = $validated['name'] ?? '';
            $label->color = $validated['color'] ?? '#6b7280';
            $label->creator_id = Auth::id();
            $label->created_by = creatorId();
            $label->save();

            return redirect()->route('labels.index')->with('success', __('The label has been created successfully.'));
        }
        else{
            return redirect()->route('labels.index')->with('error', __('Permission denied'));
        }
    }

    public function update(UpdateLabelRequest $request, Label $label)
    {
        if(Auth::user()->can('edit-labels')){
            if ($label->created_by != creatorId()) {
                return redirect()->route('labels.index')->with('error', __('Permission denied'));
            }

            $validated = $request->validated();

            $label->name = $validated['name'] ?? '';
            $label->color = $validated['color'] ?? '#6b7280';
            $label->save();

            return back()->with('success', __('The label details are updated successfully.'));
        }
        else{
            return redirect()->route('labels.index')->with('error', __('Permission denied'));
        }
    }

    public function destroy(Label $label)
    {
        if(Auth::user()->can('delete-labels')){
            if ($label->created_by != creatorId()) {
                return redirect()->route('labels.index')->with('error', __('Permission denied'));
            }

            $label->delete();

            return redirect()->route('labels.index')->with('success', __('The label has been deleted.'));
        }
        else{
            return redirect()->route('labels.index')->with('error', __('Permission denied'));
        }
    }
}
