# 📋 Kanban Integration Guide for Event Management

## Overview
This comprehensive guide shows how to integrate the existing Kanban board component into your event management system. Follow the steps in order for a complete implementation.

## Prerequisites
- ✅ Existing KanbanBoard component (`resources/js/components/kanban-board.tsx`)
- ✅ Laravel application with Inertia.js and React setup
- ✅ Basic Event model (can be created if doesn't exist)
- ✅ Understanding of React/TypeScript and Laravel

## What You'll Build
- 📋 Event Kanban board with drag-and-drop functionality
- ➕ Create/Edit/Delete event modals
- 🎯 Event-specific card design with location, attendees, dates
- 🔄 Real-time status updates
- 📱 Mobile-responsive design
- 🔐 Permission-based access control

## Estimated Time: 4-6 hours

## Step 1: Create Event Kanban Controller

### 1.1 Create Controller
```bash
php artisan make:controller EventKanbanController
```

### 1.2 Controller Implementation
```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\Event;

class EventKanbanController extends Controller
{
    public function index()
    {
        $columns = [
            ['id' => 1, 'title' => 'Planning', 'color' => '#3B82F6'],
            ['id' => 2, 'title' => 'In Progress', 'color' => '#F59E0B'],
            ['id' => 3, 'title' => 'Completed', 'color' => '#10B981'],
            ['id' => 4, 'title' => 'Cancelled', 'color' => '#EF4444']
        ];

        $events = Event::with(['organizer', 'attendees'])->get();
        
        $eventsByStatus = [
            1 => [],
            2 => [],
            3 => [],
            4 => []
        ];

        foreach ($events as $event) {
            $eventsByStatus[$event->status][] = [
                'id' => $event->id,
                'title' => $event->name,
                'description' => $event->description,
                'priority' => $event->priority ?? 'medium',
                'assigned_to' => $event->organizer ? [
                    'name' => $event->organizer->name,
                    'avatar' => $event->organizer->avatar
                ] : null,
                'due_date' => $event->event_date,
                'location' => $event->location,
                'attendee_count' => $event->attendees->count(),
                'event_type' => $event->type,
                'created_at' => $event->created_at->format('Y-m-d')
            ];
        }

        return Inertia::render('events/kanban', [
            'events' => $eventsByStatus,
            'columns' => $columns,
        ]);
    }

    public function move(Request $request, Event $event)
    {
        $request->validate([
            'status' => 'required|integer|in:1,2,3,4'
        ]);

        $event->update([
            'status' => $request->status
        ]);

        return response()->json(['success' => true]);
    }
}
```

## Step 2: Create Event Kanban Page

### 2.1 Create Page Component
File: `resources/js/pages/events/kanban.tsx`

```tsx
import { useState } from 'react'
import { Head } from '@inertiajs/react'
import { useTranslation } from 'react-i18next'
import { useDeleteHandler } from '@/hooks/useDeleteHandler'
import AuthenticatedLayout from '@/layouts/authenticated-layout'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog'
import { Plus, Calendar, Edit, Trash2, MoreVertical, MapPin, Users } from 'lucide-react'
import KanbanBoard, { KanbanTask, KanbanColumn } from '@/components/kanban-board'
import CreateEvent from './create'
import EditEvent from './edit'

interface EventsByStatus {
  [key: string]: KanbanTask[]
}

interface EventKanbanProps {
  events: EventsByStatus
  columns: KanbanColumn[]
}

type ModalMode = 'add' | 'edit'

interface ModalState {
  isOpen: boolean
  mode: ModalMode | ''
  data: KanbanTask | null
}

export default function EventKanban({ events, columns }: EventKanbanProps) {
  const { t } = useTranslation()
  const [modalState, setModalState] = useState<ModalState>({
    isOpen: false,
    mode: '',
    data: null
  })

  const { deleteState, openDeleteDialog, closeDeleteDialog, confirmDelete } = useDeleteHandler({
    routeName: 'events.destroy',
    defaultMessage: t('Are you sure you want to delete this event?')
  })

  const handleMove = (eventId: number, fromStatus: string, toStatus: string) => {
    // API call to update event status
    console.log(`Moving event ${eventId} from ${fromStatus} to ${toStatus}`)
  }

  const openModal = (mode: ModalMode, data: KanbanTask | null = null) => {
    setModalState({ isOpen: true, mode, data })
  }

  const closeModal = () => {
    setModalState({ isOpen: false, mode: '', data: null })
  }

  const EventCard = ({ task }: { task: KanbanTask }) => {
    const isOverdue = task.due_date && new Date(task.due_date) < new Date()
    
    const handleDragStart = (e: React.DragEvent) => {
      e.dataTransfer.setData('application/json', JSON.stringify({ taskId: task.id }))
      e.dataTransfer.effectAllowed = 'move'
    }
    
    return (
      <div 
        className="bg-white rounded-lg shadow-sm border border-gray-200 p-3 mb-2 hover:shadow-md transition-all cursor-move select-none group" 
        draggable={true}
        onDragStart={handleDragStart}
      >
        <div className="flex items-start justify-between mb-2">
          <h4 className="font-medium text-sm text-gray-900 leading-tight pr-2">{task.title}</h4>
          <div className="flex items-center gap-1">
            {task.priority && (
              <Badge className={`text-xs shrink-0 pointer-events-none ${
                task.priority === 'low' ? 'bg-green-100 text-green-800' :
                task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                task.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                'bg-red-100 text-red-800'
              }`}>
                {task.priority}
              </Badge>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100">
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => openModal('edit', task)}>
                  <Edit className="h-3 w-3 mr-2" />
                  {t('Edit')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openDeleteDialog(task.id)} className="text-red-600">
                  <Trash2 className="h-3 w-3 mr-2" />
                  {t('Delete')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        
        {task.description && (
          <p className="text-xs text-gray-600 mb-3 line-clamp-2">{task.description}</p>
        )}
        
        <div className="space-y-2 mb-3">
          {task.location && (
            <div className="flex items-center text-xs text-gray-600">
              <MapPin className="h-3 w-3 mr-1" />
              <span className="truncate">{task.location}</span>
            </div>
          )}
          {task.attendee_count && (
            <div className="flex items-center text-xs text-gray-600">
              <Users className="h-3 w-3 mr-1" />
              <span>{task.attendee_count} attendees</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center justify-between mt-3">
          {task.assigned_to ? (
            <Avatar className="h-6 w-6">
              <AvatarFallback className="text-xs bg-gray-100">
                {task.assigned_to.name.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
          ) : (
            <div className="h-6 w-6" />
          )}
          
          {task.due_date && (
            <div className={`flex items-center space-x-1 text-xs px-2 py-1 rounded ${isOverdue ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
              <Calendar className="h-3 w-3" />
              <span>{new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <AuthenticatedLayout
      breadcrumbs={[{ label: t('Events') }, { label: t('Kanban Board') }]}
      pageTitle={t('Event Kanban Board')}
      pageActions={
        <div className="flex gap-2">
          <TooltipProvider>
            <Button size="sm" onClick={() => openModal('add')}>
              <Plus className="h-4 w-4" />
            </Button>
          </TooltipProvider>
        </div>
      }
    >
      <Head title={t('Event Kanban Board')} />

      <KanbanBoard
        tasks={events}
        columns={columns}
        onMove={handleMove}
        taskCard={EventCard}
        kanbanActions={
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 hover:bg-white/50"
            onClick={() => openModal('add')}
          >
            <Plus className="h-4 w-4" />
          </Button>
        }
      />
      
      <Dialog open={modalState.isOpen} onOpenChange={closeModal}>
        {modalState.mode === 'add' && (
          <CreateEvent onSuccess={closeModal} columns={columns} />
        )}
        {modalState.mode === 'edit' && modalState.data && (
          <EditEvent onSuccess={closeModal} columns={columns} event={modalState.data} />
        )}
      </Dialog>
      
      <ConfirmationDialog
        open={deleteState.isOpen}
        onOpenChange={closeDeleteDialog}
        title={t('Delete Event')}
        message={deleteState.message}
        confirmText={t('Delete')}
        onConfirm={confirmDelete}
        variant="destructive"
      />
    </AuthenticatedLayout>
  )
}
```

## Step 3: Create Event Form Components

### 3.1 Create Event Form Component
File: `resources/js/pages/events/create.tsx`

```tsx
import { useState } from 'react'
import { useForm } from '@inertiajs/react'
import { useTranslation } from 'react-i18next'
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'

interface CreateEventProps {
  onSuccess: () => void
  columns: Array<{ id: string; title: string }>
}

export default function CreateEvent({ onSuccess, columns }: CreateEventProps) {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data, setData, post, errors, reset } = useForm({
    name: '',
    description: '',
    event_date: '',
    location: '',
    capacity: '',
    type: '',
    status: '',
    priority: 'medium'
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    post(route('events.store'), {
      onSuccess: () => {
        reset()
        onSuccess()
        setIsSubmitting(false)
      },
      onError: () => {
        setIsSubmitting(false)
      }
    })
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{t('Create Event')}</DialogTitle>
      </DialogHeader>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name">{t('Event Name')}</Label>
          <Input
            id="name"
            placeholder={t('Enter event name')}
            value={data.name}
            onChange={(e) => setData('name', e.target.value)}
            error={errors.name}
            required
          />
        </div>

        <div>
          <Label htmlFor="description">{t('Description')}</Label>
          <Textarea
            id="description"
            placeholder={t('Enter event description')}
            value={data.description}
            onChange={(e) => setData('description', e.target.value)}
            error={errors.description}
          />
        </div>

        <div>
          <Label htmlFor="event_date">{t('Event Date')}</Label>
          <Input
            id="event_date"
            type="datetime-local"
            value={data.event_date}
            onChange={(e) => setData('event_date', e.target.value)}
            error={errors.event_date}
            required
          />
        </div>

        <div>
          <Label htmlFor="location">{t('Location')}</Label>
          <Input
            id="location"
            placeholder={t('Enter event location')}
            value={data.location}
            onChange={(e) => setData('location', e.target.value)}
            error={errors.location}
          />
        </div>

        <div>
          <Label htmlFor="capacity">{t('Capacity')}</Label>
          <Input
            id="capacity"
            type="number"
            placeholder={t('Enter maximum capacity')}
            value={data.capacity}
            onChange={(e) => setData('capacity', e.target.value)}
            error={errors.capacity}
          />
        </div>

        <div>
          <Label htmlFor="type">{t('Event Type')}</Label>
          <Select value={data.type} onValueChange={(value) => setData('type', value)}>
            <SelectTrigger>
              <SelectValue placeholder={t('Select event type')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="conference">{t('Conference')}</SelectItem>
              <SelectItem value="workshop">{t('Workshop')}</SelectItem>
              <SelectItem value="seminar">{t('Seminar')}</SelectItem>
              <SelectItem value="meeting">{t('Meeting')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="status">{t('Status')}</Label>
          <Select value={data.status} onValueChange={(value) => setData('status', value)}>
            <SelectTrigger>
              <SelectValue placeholder={t('Select status')} />
            </SelectTrigger>
            <SelectContent>
              {columns.map((column) => (
                <SelectItem key={column.id} value={column.id}>
                  {column.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.status && <p className="text-sm text-red-600 mt-1">{errors.status}</p>}
        </div>

        <div>
          <Label htmlFor="priority">{t('Priority')}</Label>
          <Select value={data.priority} onValueChange={(value) => setData('priority', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">{t('Low')}</SelectItem>
              <SelectItem value="medium">{t('Medium')}</SelectItem>
              <SelectItem value="high">{t('High')}</SelectItem>
              <SelectItem value="urgent">{t('Urgent')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onSuccess}>
            {t('Cancel')}
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? t('Creating...') : t('Create')}
          </Button>
        </div>
      </form>
    </DialogContent>
  )
}
```

### 3.2 Edit Event Form Component
File: `resources/js/pages/events/edit.tsx`

```tsx
import { useState } from 'react'
import { useForm } from '@inertiajs/react'
import { useTranslation } from 'react-i18next'
import { DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'

interface EditEventProps {
  onSuccess: () => void
  columns: Array<{ id: string; title: string }>
  event: any
}

export default function EditEvent({ onSuccess, columns, event }: EditEventProps) {
  const { t } = useTranslation()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data, setData, put, errors, reset } = useForm({
    name: event.title || '',
    description: event.description || '',
    event_date: event.due_date || '',
    location: event.location || '',
    capacity: event.capacity || '',
    type: event.event_type || '',
    status: event.status || '',
    priority: event.priority || 'medium'
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    put(route('events.update', event.id), {
      onSuccess: () => {
        reset()
        onSuccess()
        setIsSubmitting(false)
      },
      onError: () => {
        setIsSubmitting(false)
      }
    })
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{t('Edit Event')}</DialogTitle>
      </DialogHeader>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name">{t('Event Name')}</Label>
          <Input
            id="name"
            placeholder={t('Enter event name')}
            value={data.name}
            onChange={(e) => setData('name', e.target.value)}
            error={errors.name}
            required
          />
        </div>

        <div>
          <Label htmlFor="description">{t('Description')}</Label>
          <Textarea
            id="description"
            placeholder={t('Enter event description')}
            value={data.description}
            onChange={(e) => setData('description', e.target.value)}
            error={errors.description}
          />
        </div>

        <div>
          <Label htmlFor="event_date">{t('Event Date')}</Label>
          <Input
            id="event_date"
            type="datetime-local"
            value={data.event_date}
            onChange={(e) => setData('event_date', e.target.value)}
            error={errors.event_date}
            required
          />
        </div>

        <div>
          <Label htmlFor="location">{t('Location')}</Label>
          <Input
            id="location"
            placeholder={t('Enter event location')}
            value={data.location}
            onChange={(e) => setData('location', e.target.value)}
            error={errors.location}
          />
        </div>

        <div>
          <Label htmlFor="capacity">{t('Capacity')}</Label>
          <Input
            id="capacity"
            type="number"
            placeholder={t('Enter maximum capacity')}
            value={data.capacity}
            onChange={(e) => setData('capacity', e.target.value)}
            error={errors.capacity}
          />
        </div>

        <div>
          <Label htmlFor="type">{t('Event Type')}</Label>
          <Select value={data.type} onValueChange={(value) => setData('type', value)}>
            <SelectTrigger>
              <SelectValue placeholder={t('Select event type')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="conference">{t('Conference')}</SelectItem>
              <SelectItem value="workshop">{t('Workshop')}</SelectItem>
              <SelectItem value="seminar">{t('Seminar')}</SelectItem>
              <SelectItem value="meeting">{t('Meeting')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="status">{t('Status')}</Label>
          <Select value={data.status} onValueChange={(value) => setData('status', value)}>
            <SelectTrigger>
              <SelectValue placeholder={t('Select status')} />
            </SelectTrigger>
            <SelectContent>
              {columns.map((column) => (
                <SelectItem key={column.id} value={column.id}>
                  {column.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.status && <p className="text-sm text-red-600 mt-1">{errors.status}</p>}
        </div>

        <div>
          <Label htmlFor="priority">{t('Priority')}</Label>
          <Select value={data.priority} onValueChange={(value) => setData('priority', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">{t('Low')}</SelectItem>
              <SelectItem value="medium">{t('Medium')}</SelectItem>
              <SelectItem value="high">{t('High')}</SelectItem>
              <SelectItem value="urgent">{t('Urgent')}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="outline" onClick={onSuccess}>
            {t('Cancel')}
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? t('Updating...') : t('Update')}
          </Button>
        </div>
      </form>
    </DialogContent>
  )
}
```

## Step 4: Backend API Routes

### 4.1 Add Routes to web.php
```php
// In routes/web.php
Route::middleware(['auth'])->group(function () {
    // Event Kanban routes
    Route::get('/events/kanban', [EventKanbanController::class, 'index'])->name('events.kanban');
    Route::patch('/events/{event}/move', [EventKanbanController::class, 'move'])->name('events.move');
    
    // Standard event CRUD routes
    Route::resource('events', EventController::class);
});
```

### 4.2 Update EventController
```php
<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\Request;
use Inertia\Inertia;

class EventController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'event_date' => 'required|date',
            'location' => 'nullable|string|max:255',
            'capacity' => 'nullable|integer|min:1',
            'type' => 'required|string',
            'status' => 'required|integer|in:1,2,3,4',
            'priority' => 'required|string|in:low,medium,high,urgent'
        ]);

        Event::create($validated);

        return redirect()->route('events.kanban')
            ->with('success', 'Event created successfully.');
    }

    public function update(Request $request, Event $event)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'description' => 'nullable|string',
            'event_date' => 'required|date',
            'location' => 'nullable|string|max:255',
            'capacity' => 'nullable|integer|min:1',
            'type' => 'required|string',
            'status' => 'required|integer|in:1,2,3,4',
            'priority' => 'required|string|in:low,medium,high,urgent'
        ]);

        $event->update($validated);

        return redirect()->route('events.kanban')
            ->with('success', 'Event updated successfully.');
    }

    public function destroy(Event $event)
    {
        $event->delete();

        return redirect()->route('events.kanban')
            ->with('success', 'Event deleted successfully.');
    }
}
```

## Step 5: Database Migration

### 5.1 Create Migration for Events Table
```bash
php artisan make:migration create_events_table
```

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('events', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->datetime('event_date');
            $table->string('location')->nullable();
            $table->integer('capacity')->nullable();
            $table->string('type');
            $table->integer('status')->default(1); // 1=Planning, 2=In Progress, 3=Completed, 4=Cancelled
            $table->enum('priority', ['low', 'medium', 'high', 'urgent'])->default('medium');
            $table->foreignId('organizer_id')->nullable()->constrained('users');
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('events');
    }
};
```

### 5.2 Add Status Field to Existing Events Table (if needed)
```bash
php artisan make:migration add_status_to_events_table
```

```php
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('events', function (Blueprint $table) {
            $table->integer('status')->default(1)->after('type');
            $table->enum('priority', ['low', 'medium', 'high', 'urgent'])->default('medium')->after('status');
        });
    }

    public function down()
    {
        Schema::table('events', function (Blueprint $table) {
            $table->dropColumn(['status', 'priority']);
        });
    }
};
```

## Step 6: Event Model Updates

### 6.1 Update Event Model
```php
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Event extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'event_date',
        'location',
        'capacity',
        'type',
        'status',
        'priority',
        'organizer_id'
    ];

    protected $casts = [
        'event_date' => 'datetime',
        'status' => 'integer'
    ];

    // Status constants
    const STATUS_PLANNING = 1;
    const STATUS_IN_PROGRESS = 2;
    const STATUS_COMPLETED = 3;
    const STATUS_CANCELLED = 4;

    // Priority constants
    const PRIORITY_LOW = 'low';
    const PRIORITY_MEDIUM = 'medium';
    const PRIORITY_HIGH = 'high';
    const PRIORITY_URGENT = 'urgent';

    // Relationships
    public function organizer(): BelongsTo
    {
        return $this->belongsTo(User::class, 'organizer_id');
    }

    public function attendees(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'event_attendees')
                    ->withTimestamps();
    }

    // Scopes
    public function scopeByStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    public function scopeUpcoming($query)
    {
        return $query->where('event_date', '>', now());
    }

    // Helper methods
    public function getStatusNameAttribute()
    {
        return match($this->status) {
            self::STATUS_PLANNING => 'Planning',
            self::STATUS_IN_PROGRESS => 'In Progress',
            self::STATUS_COMPLETED => 'Completed',
            self::STATUS_CANCELLED => 'Cancelled',
            default => 'Unknown'
        };
    }

    public function isCompleted()
    {
        return $this->status === self::STATUS_COMPLETED;
    }

    public function isCancelled()
    {
        return $this->status === self::STATUS_CANCELLED;
    }

    public function canBeEdited()
    {
        return !in_array($this->status, [self::STATUS_COMPLETED, self::STATUS_CANCELLED]);
    }
}
```

## Step 7: Frontend Integration

### 7.1 Add Navigation Link
Update your navigation component to include kanban view:

```tsx
// In your navigation component
<NavLink href={route('events.kanban')} active={route().current('events.kanban')}>
  {t('Event Kanban')}
</NavLink>
```

### 7.2 Add View Toggle (Optional)
If you want to toggle between list and kanban views:

```tsx
// In events index page
const ViewToggle = () => {
  const currentRoute = route().current()
  
  return (
    <div className="flex rounded-lg border">
      <Link
        href={route('events.index')}
        className={`px-3 py-1 text-sm ${
          currentRoute === 'events.index' ? 'bg-primary text-white' : 'text-gray-600'
        }`}
      >
        List
      </Link>
      <Link
        href={route('events.kanban')}
        className={`px-3 py-1 text-sm ${
          currentRoute === 'events.kanban' ? 'bg-primary text-white' : 'text-gray-600'
        }`}
      >
        Kanban
      </Link>
    </div>
  )
}
```

### 7.3 Permission Checks
Add permission checks in your EventCard component:

```tsx
// In EventCard component
const { auth } = usePage().props

// In the dropdown menu
{auth.user?.permissions?.includes('edit-events') && (
  <DropdownMenuItem onClick={() => openModal('edit', task)}>
    <Edit className="h-3 w-3 mr-2" />
    {t('Edit')}
  </DropdownMenuItem>
)}
{auth.user?.permissions?.includes('delete-events') && (
  <DropdownMenuItem onClick={() => openDeleteDialog(task.id)} className="text-red-600">
    <Trash2 className="h-3 w-3 mr-2" />
    {t('Delete')}
  </DropdownMenuItem>
)}
```

## Step 8: Styling and Customization

### 8.1 Event Type Colors
Add event type styling to EventCard:

```tsx
// In EventCard component
const getEventTypeColor = (type: string) => {
  switch (type) {
    case 'conference': return 'bg-blue-100 text-blue-800'
    case 'workshop': return 'bg-green-100 text-green-800'
    case 'seminar': return 'bg-purple-100 text-purple-800'
    case 'meeting': return 'bg-gray-100 text-gray-800'
    default: return 'bg-gray-100 text-gray-800'
  }
}

// Add to EventCard JSX
{task.event_type && (
  <Badge className={`text-xs ${getEventTypeColor(task.event_type)}`}>
    {task.event_type}
  </Badge>
)}
```

### 8.2 Priority Indicators
Enhance priority display:

```tsx
// In EventCard component
const getPriorityIcon = (priority: string) => {
  switch (priority) {
    case 'urgent': return <AlertTriangle className="h-3 w-3" />
    case 'high': return <ArrowUp className="h-3 w-3" />
    case 'medium': return <Minus className="h-3 w-3" />
    case 'low': return <ArrowDown className="h-3 w-3" />
    default: return null
  }
}
```

### 8.3 Column Actions
Add column-specific actions:

```tsx
// In kanban.tsx, modify kanbanActions
kanbanActions={
  <div className="flex gap-1">
    <Button
      variant="ghost"
      size="sm"
      className="h-6 w-6 p-0 hover:bg-white/50"
      onClick={() => openModal('add')}
    >
      <Plus className="h-4 w-4" />
    </Button>
    <Button
      variant="ghost"
      size="sm"
      className="h-6 w-6 p-0 hover:bg-white/50"
      onClick={() => console.log('Filter column')}
    >
      <Filter className="h-4 w-4" />
    </Button>
  </div>
}
```

## Step 9: Testing

### 9.1 Manual Testing Checklist
- [ ] Events display correctly in kanban columns
- [ ] Drag and drop moves events between columns
- [ ] Create event modal opens and submits
- [ ] Edit event modal pre-fills data correctly
- [ ] Delete confirmation works
- [ ] Form validation displays errors
- [ ] Responsive design works on mobile
- [ ] Permissions hide/show appropriate actions

### 9.2 API Testing
Test endpoints using tools like Postman or create feature tests:

```php
// tests/Feature/EventKanbanTest.php
<?php

namespace Tests\Feature;

use App\Models\Event;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EventKanbanTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_view_kanban_board()
    {
        $user = User::factory()->create();
        
        $response = $this->actingAs($user)
            ->get(route('events.kanban'));
            
        $response->assertStatus(200);
    }

    public function test_can_create_event()
    {
        $user = User::factory()->create();
        
        $eventData = [
            'name' => 'Test Event',
            'description' => 'Test Description',
            'event_date' => now()->addDays(7)->format('Y-m-d H:i'),
            'location' => 'Test Location',
            'capacity' => 100,
            'type' => 'conference',
            'status' => 1,
            'priority' => 'medium'
        ];
        
        $response = $this->actingAs($user)
            ->post(route('events.store'), $eventData);
            
        $response->assertRedirect(route('events.kanban'));
        $this->assertDatabaseHas('events', ['name' => 'Test Event']);
    }

    public function test_can_move_event_status()
    {
        $user = User::factory()->create();
        $event = Event::factory()->create(['status' => 1]);
        
        $response = $this->actingAs($user)
            ->patch(route('events.move', $event), ['status' => 2]);
            
        $response->assertJson(['success' => true]);
        $this->assertEquals(2, $event->fresh()->status);
    }
}
```

## Step 10: Advanced Features (Optional)

### 10.1 Event Filtering
```tsx
// Add filters to kanban page
const [filters, setFilters] = useState({
  dateRange: '',
  eventType: '',
  priority: ''
})

const FilterBar = () => (
  <div className="flex gap-4 mb-4">
    <Select value={filters.eventType} onValueChange={(value) => setFilters({...filters, eventType: value})}>
      <SelectTrigger className="w-48">
        <SelectValue placeholder="Filter by type" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="conference">Conference</SelectItem>
        <SelectItem value="workshop">Workshop</SelectItem>
        <SelectItem value="seminar">Seminar</SelectItem>
      </SelectContent>
    </Select>
    
    <Input
      type="date"
      placeholder="From date"
      onChange={(e) => setFilters({...filters, dateRange: e.target.value})}
    />
  </div>
)
```

### 10.2 Search Functionality
```tsx
// Add search to kanban page
const [searchTerm, setSearchTerm] = useState('')

const filteredEvents = useMemo(() => {
  if (!searchTerm) return events
  
  const filtered = {}
  Object.keys(events).forEach(status => {
    filtered[status] = events[status].filter(event => 
      event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.description?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })
  return filtered
}, [events, searchTerm])
```

### 10.3 Bulk Operations
```tsx
// Add bulk selection and operations
const [selectedEvents, setSelectedEvents] = useState<number[]>([])

const BulkActions = () => (
  <div className="flex gap-2">
    <Button 
      onClick={() => handleBulkStatusChange(selectedEvents, 3)}
      disabled={selectedEvents.length === 0}
    >
      Mark as Completed
    </Button>
    <Button 
      variant="destructive"
      onClick={() => handleBulkDelete(selectedEvents)}
      disabled={selectedEvents.length === 0}
    >
      Delete Selected
    </Button>
  </div>
)
```

### 10.4 Real-time Updates with Laravel Echo
```php
// In EventKanbanController
use App\Events\EventStatusChanged;

public function move(Request $request, Event $event)
{
    $oldStatus = $event->status;
    $event->update(['status' => $request->status]);
    
    // Broadcast the change
    broadcast(new EventStatusChanged($event, $oldStatus, $request->status));
    
    return response()->json(['success' => true]);
}
```

```tsx
// In kanban.tsx, listen for real-time updates
useEffect(() => {
  window.Echo?.channel('events')
    .listen('EventStatusChanged', (e) => {
      // Update local state with the change
      console.log('Event status changed:', e)
    })
    
  return () => {
    window.Echo?.leaveChannel('events')
  }
}, [])
```



## Quick Start Commands

```bash
# 1. Create controller
php artisan make:controller EventKanbanController

# 2. Create migration (if events table doesn't exist)
php artisan make:migration create_events_table
# OR add status field to existing table
php artisan make:migration add_status_to_events_table

# 3. Run migration
php artisan migrate

# 4. Create directories
mkdir -p resources/js/pages/events

# 5. Create React components
touch resources/js/pages/events/kanban.tsx
touch resources/js/pages/events/create.tsx
touch resources/js/pages/events/edit.tsx
```

## Implementation Order

1. **Backend First**: Controller → Routes → Migration → Model
2. **Frontend Components**: kanban.tsx → create.tsx → edit.tsx → EventCard
3. **Integration**: Test drag-drop → Test modals → Add permissions
4. **Polish**: Styling → Responsive → Error handling

## Complete File Structure
```
app/
├── Http/Controllers/
│   ├── EventController.php          # Updated with CRUD methods
│   └── EventKanbanController.php    # New kanban controller
├── Models/
│   └── Event.php                    # Updated with status fields
└── database/migrations/
    └── xxxx_create_events_table.php # Events migration

resources/js/pages/events/
├── kanban.tsx                       # Main kanban page
├── create.tsx                       # Create event form
└── edit.tsx                         # Edit event form

routes/
└── web.php                          # Updated with kanban routes
```

## Environment Setup

Ensure your `.env` file has proper database configuration:
```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=your_database
DB_USERNAME=your_username
DB_PASSWORD=your_password
```

## Troubleshooting

### Common Issues:
1. **Route not found**: Clear route cache with `php artisan route:clear`
2. **Component not rendering**: Check import paths and component names
3. **Database errors**: Verify migration ran successfully
4. **TypeScript errors**: Ensure proper type definitions
5. **Drag-drop not working**: Check event handlers and data transfer

### Debug Commands:
```bash
# Clear all caches
php artisan optimize:clear

# Check routes
php artisan route:list | grep events

# Check database
php artisan tinker
>>> App\Models\Event::count()

# Rebuild frontend
npm run build
```

## Key Considerations & Best Practices

### 1. Data Consistency
```php
// Use database transactions for critical operations
DB::transaction(function () use ($event, $newStatus) {
    $event->update(['status' => $newStatus]);
    // Log status change
    EventStatusLog::create([
        'event_id' => $event->id,
        'old_status' => $event->getOriginal('status'),
        'new_status' => $newStatus,
        'user_id' => auth()->id()
    ]);
});
```

### 2. Performance Optimization
```php
// In EventKanbanController, use eager loading
$events = Event::with(['organizer:id,name,avatar', 'attendees:id'])
    ->select(['id', 'name', 'description', 'event_date', 'location', 'status', 'priority', 'organizer_id'])
    ->get();
```

### 3. Error Handling
```tsx
// In kanban.tsx, add error handling
const handleMove = async (eventId: number, fromStatus: string, toStatus: string) => {
  try {
    await router.patch(route('events.move', eventId), { status: toStatus })
  } catch (error) {
    // Revert UI state on error
    console.error('Failed to move event:', error)
    // Show error message to user
  }
}
```

### 4. Accessibility
```tsx
// Add ARIA labels and keyboard navigation
<div 
  role="button"
  tabIndex={0}
  aria-label={`Move ${task.title} to different column`}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      // Handle keyboard interaction
    }
  }}
>
```

### 5. Mobile Responsiveness
```tsx
// Add touch event handlers for mobile
const handleTouchStart = (e: React.TouchEvent) => {
  // Handle touch drag start
}

const handleTouchMove = (e: React.TouchEvent) => {
  // Handle touch drag move
}
```

### 6. Security
```php
// Add proper authorization
public function move(Request $request, Event $event)
{
    $this->authorize('update', $event);
    
    $request->validate([
        'status' => 'required|integer|in:1,2,3,4'
    ]);
    
    $event->update(['status' => $request->status]);
    
    return response()->json(['success' => true]);
}
```

## Development Checklist

### Backend Setup
- [ ] Create EventKanbanController with index() and move() methods
- [ ] Add routes to web.php
- [ ] Update EventController with store(), update(), destroy() methods
- [ ] Create/update events migration with status and priority fields
- [ ] Update Event model with fillable fields, relationships, and helper methods
- [ ] Run migrations: `php artisan migrate`

### Frontend Setup
- [ ] Create `resources/js/pages/events/kanban.tsx`
- [ ] Create `resources/js/pages/events/create.tsx`
- [ ] Create `resources/js/pages/events/edit.tsx`
- [ ] Implement EventCard component with event-specific fields
- [ ] Add modal management (create/edit/delete)
- [ ] Implement drag-and-drop status updates
- [ ] Add form validation and error handling
- [ ] Add permission checks for actions

### Styling & UX
- [ ] Customize EventCard with event-specific styling
- [ ] Add event type colors and priority indicators
- [ ] Implement responsive design
- [ ] Add loading states and feedback messages
- [ ] Test on different screen sizes

### Testing & Deployment
- [ ] Test all CRUD operations
- [ ] Test drag-and-drop functionality
- [ ] Verify form validation
- [ ] Test permission enforcement
- [ ] Write feature tests (optional)
- [ ] Update navigation to include kanban view
- [ ] Deploy and test in production environment

## Notes for Developer

- Copy code blocks directly from this guide
- Follow the exact file structure shown
- Test each step before moving to the next
- Use existing UI components from the kanban implementation
- Maintain consistency with application design patterns
- Add proper TypeScript types for better development experience
- Consider adding loading states and optimistic updates for better UX