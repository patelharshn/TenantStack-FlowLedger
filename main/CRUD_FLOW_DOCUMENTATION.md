# CRUD Flow Documentation

This document outlines the complete CRUD implementation pattern used in the Warehouse module, which can be replicated for other modules.

## 1. Database Migration

Create migration with proper foreign key relationships:

```php
// database/migrations/YYYY_MM_DD_HHMMSS_create_warehouses_table.php
if(!Schema::hasTable('warehouses'))
{
    Schema::create('warehouses', function (Blueprint $table) {
        $table->id();
        $table->string('name');
        $table->text('address');
        $table->string('city');
        $table->string('zip_code');
        $table->string('phone')->nullable();
        $table->string('email')->nullable();
        $table->boolean('is_active')->default(true);
        $table->foreignId('creator_id')->nullable()->index();
        $table->foreignId('created_by')->nullable()->index();

        $table->foreign('creator_id')->references('id')->on('users')->onDelete('set null');
        $table->foreign('created_by')->references('id')->on('users')->onDelete('cascade');

        $table->timestamps();
    });
}
```

## 2. Model

```php
// app/Models/Warehouse.php
class Warehouse extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'address',
        'city',
        'zip_code',
        'phone',
        'email',
        'is_active',
        'creator_id',
        'created_by',
    ];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }
}
```

## 3. Form Requests

### Store Request
```php
// app/Http/Requests/StoreWarehouseRequest.php
class StoreWarehouseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => 'required|string|max:255',
            'address' => 'required|string',
            'city' => 'required|string|max:255',
            'zip_code' => 'required|string|max:20',
            'phone' => 'nullable|string|regex:/^\+\d{1,3}\d{9,13}$/',
            'email' => 'nullable|email|max:255',
            'is_active' => 'boolean',
        ];
    }
}
```

### Update Request
```php
// app/Http/Requests/UpdateWarehouseRequest.php
// Same as StoreWarehouseRequest
```

## 4. Controller with Permission-Based Filtering

```php
// app/Http/Controllers/WarehouseController.php
class WarehouseController extends Controller
{
    public function index()
    {
        if(Auth::user()->can('manage-warehouses')){
            $warehouses = Warehouse::query()
                ->where(function($q) {
                    if(Auth::user()->can('manage-any-warehouses')) {
                        $q->where('created_by', creatorId());
                    } elseif(Auth::user()->can('manage-own-warehouses')) {
                        $q->where('creator_id', Auth::id());
                    } else {
                        $q->whereRaw('1 = 0');
                    }
                })
                ->when(request('name'), fn($q) => $q->where('name', 'like', '%' . request('name') . '%'))
                ->when(request('city'), fn($q) => $q->where('city', 'like', '%' . request('city') . '%'))
                ->when(request('is_active') !== null, fn($q) => $q->where('is_active', request('is_active')))
                ->when(request('sort'), fn($q) => $q->orderBy(request('sort'), request('direction', 'asc')), fn($q) => $q->latest())
                ->paginate(request('per_page', 10))
                ->withQueryString();

            return Inertia::render('warehouses/index', [
                'warehouses' => $warehouses,
            ]);
        }
        else{
            return back()->with('error', __('Permission denied'));
        }
    }

    public function store(StoreWarehouseRequest $request)
    {
        if(Auth::user()->can('create-warehouses')){
            $validated = $request->validated();
            $validated['is_active'] = $request->boolean('is_active', true);

            $warehouse = new Warehouse();
            $warehouse->name = $validated['name'];
            $warehouse->address = $validated['address'];
            $warehouse->city = $validated['city'];
            $warehouse->zip_code = $validated['zip_code'];
            $warehouse->phone = $validated['phone'];
            $warehouse->email = $validated['email'];
            $warehouse->is_active = $validated['is_active'];
            $warehouse->creator_id = Auth::id();
            $warehouse->created_by = creatorId();
            $warehouse->save();

            // Dispatch event for packages to handle their fields
            CreateWarehouse::dispatch($request, $warehouse);

            return redirect()->route('warehouses.index')->with('success', __('The warehouse has been created successfully.'));
        }
        else{
            return redirect()->route('warehouses.index')->with('error', __('Permission denied'));
        }
    }

    public function update(UpdateWarehouseRequest $request, Warehouse $warehouse)
    {
        if(Auth::user()->can('edit-warehouses')){
            $validated = $request->validated();
            $validated['is_active'] = $request->boolean('is_active', true);

            $warehouse->name = $validated['name'];
            $warehouse->address = $validated['address'];
            $warehouse->city = $validated['city'];
            $warehouse->zip_code = $validated['zip_code'];
            $warehouse->phone = $validated['phone'];
            $warehouse->email = $validated['email'];
            $warehouse->is_active = $validated['is_active'];
            $warehouse->save();

            // Dispatch event for packages to handle their fields
            UpdateWarehouse::dispatch($request, $warehouse);

            return back()->with('success', __('The warehouse details are updated successfully'));
        }
        else{
            return redirect()->route('warehouses.index')->with('error', __('Permission denied'));
        }
    }

    public function destroy(Warehouse $warehouse)
    {
        if(Auth::user()->can('delete-warehouses')){
            DestroyWarehouse::dispatch($warehouse);

            $warehouse->delete();

           return back()->with('success', __('The warehouse has been deleted.'));
        }
        else{
            return redirect()->route('warehouses.index')->with('error', __('Permission denied'));
        }
    }
}
```

## 5. Events

Create events for extensibility by packages:

### Create Event
```php
// app/Events/CreateWarehouse.php
class CreateWarehouse
{
    use Dispatchable;

    public function __construct(
        public Request $request,
        public Warehouse $warehouse
    ) {}
}
```

### Update Event
```php
// app/Events/UpdateWarehouse.php
class UpdateWarehouse
{
    use Dispatchable;

    public function __construct(
        public Request $request,
        public Warehouse $warehouse
    ) {}
}
```

### Destroy Event
```php
// app/Events/DestroyWarehouse.php
class DestroyWarehouse
{
    use Dispatchable;

    public function __construct(
        public Warehouse $warehouse,
    ) {}
}
```

## 6. Permission System

### Add Permissions to Seeder
```php
// database/seeders/PermissionRoleSeeder.php
$permissions = [
    // Module management
    ['name' => 'manage-warehouses', 'module' => 'warehouses', 'label' => 'Manage Warehouses'],
    ['name' => 'manage-any-warehouses', 'module' => 'warehouses', 'label' => 'Manage All Warehouses'],
    ['name' => 'manage-own-warehouses', 'module' => 'warehouses', 'label' => 'Manage Own Warehouses'],
    ['name' => 'view-warehouses', 'module' => 'warehouses', 'label' => 'View Warehouses'],
    ['name' => 'create-warehouses', 'module' => 'warehouses', 'label' => 'Create Warehouses'],
    ['name' => 'edit-warehouses', 'module' => 'warehouses', 'label' => 'Edit Warehouses'],
    ['name' => 'delete-warehouses', 'module' => 'warehouses', 'label' => 'Delete Warehouses'],
];
```

### Permission Logic
- **manage-warehouses**: General permission for page access and sidebar visibility
- **manage-any-warehouses**: Show records where `created_by = creatorId()` (same company/group)
- **manage-own-warehouses**: Show records where `creator_id = Auth::user()->id` (own created records)

## 7. Routes

```php
// routes/web.php
Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('warehouses', WarehouseController::class);
});
```

## 8. Menu Configuration

```typescript
// resources/js/utils/menus/company-menu.ts
{
    title: t('Warehouses'),
    href: route('warehouses.index'),
    icon: Warehouse,
    permission: 'manage-warehouses',
    order: 30,
}
```

## 9. Demo Data Seeder

```php
// database/seeders/DemoWarehouseSeeder.php
class DemoWarehouseSeeder extends Seeder
{
    public function run($userId): void
    {
        $faker = Faker::create();

        for ($i = 0; $i < 25; $i++) {
            Warehouse::create([
                'name' => $faker->company . ' Warehouse',
                'address' => $faker->streetAddress,
                'city' => $faker->city,
                'zip_code' => $faker->postcode,
                'phone' => '+' . $faker->numberBetween(1, 999) . $faker->numerify('##########'),
                'email' => $faker->companyEmail,
                'is_active' => $faker->boolean(80),
                'creator_id' => $userId,
                'created_by' => $userId,
            ]);
        }
    }
}
```

## 10. Role-Based Seeder

```php
// database/seeders/StaffRoleSeeder.php
class StaffRoleSeeder extends Seeder
{
    public function run()
    {
        // Create staff role
        $staffRole = Role::firstOrCreate(
            ['name' => 'staff', 'guard_name' => 'web'],
            ['label' => 'Staff']
        );

        // Assign permissions to staff role
        $permissions = Permission::whereIn('name', [
            'manage-dashboard',
            'manage-warehouses',
            'manage-own-warehouses'
        ])->get();

        $staffRole->syncPermissions($permissions);

        // Create fake users with role
        $companyUser = User::where('type', 'company')->first();
        
        for ($i = 1; $i <= 10; $i++) {
            $user = User::create([
                'name' => fake()->name(),
                'email' => fake()->unique()->safeEmail(),
                'email_verified_at' => now(),
                'password' => Hash::make('1234'),
                'mobile_no' => fake()->phoneNumber(),
                'type' => 'staff',
                'creator_id' => $companyUser->id,
                'created_by' => $companyUser->id,
            ]);

            $user->assignRole('staff');
        }
    }
}
```

## 11. Implementation Checklist

When creating a new CRUD module, follow this checklist:

- [ ] Create migration with `creator_id` and `created_by` foreign keys
- [ ] Create Model with proper fillable fields and casts
- [ ] Create StoreRequest and UpdateRequest with validation rules
- [ ] Create Events (Create, Update, Destroy) for package extensibility
- [ ] Create Controller with permission-based filtering in index method
- [ ] Add sorting functionality with `sort` and `direction` parameters
- [ ] Add dynamic pagination with `per_page` parameter
- [ ] Add search filters for relevant fields
- [ ] Add permissions to PermissionRoleSeeder (manage-module, manage-any-module, manage-own-module, view, create, edit, delete)
- [ ] Add route resource in web.php
- [ ] Add menu item with `manage-module` permission
- [ ] Create demo data seeder with faker
- [ ] Create role-based seeder if needed
- [ ] Test permission-based filtering works correctly
- [ ] Test sorting and search functionality

## 12. Advanced Features

### Sorting and Pagination
The controller supports dynamic sorting and pagination:

```php
// In index method
->when(request('sort'), fn($q) => $q->orderBy(request('sort'), request('direction', 'asc')))
->paginate(request('per_page', 10))
```

**Query Parameters:**
- `sort`: Column name to sort by
- `direction`: Sort direction (`asc` or `desc`, defaults to `asc`)
- `per_page`: Number of records per page (defaults to 10)

### Search Filters
The controller supports multiple search filters:

```php
// Filter by name (partial match)
->when(request('name'), fn($q) => $q->where('name', 'like', '%' . request('name') . '%'))

// Filter by city (partial match)
->when(request('city'), fn($q) => $q->where('city', 'like', '%' . request('city') . '%'))

// Filter by active status (exact match)
->when(request('is_active') !== null, fn($q) => $q->where('is_active', request('is_active')))
```

**Query Parameters:**
- `name`: Search warehouses by name
- `city`: Search warehouses by city
- `is_active`: Filter by active status (true/false)

## 13. Key Patterns

### Permission Filtering Pattern
```php
->where(function($q) {
    if(Auth::user()->can('manage-any-module')) {
        $q->where('created_by', creatorId());
    } elseif(Auth::user()->can('manage-own-module')) {
        $q->where('creator_id', Auth::id());
    } else {
        $q->whereRaw('1 = 0'); // No records if no permission
    }
})
```

### Permission Check Pattern
```php
if(Auth::user()->can('manage-module')){
    // Show data with nested permission filtering
} else {
    return back()->with('error', 'Permission denied');
}
```

This pattern ensures consistent permission-based data filtering across all CRUD modules.

---

# Warehouses Module Implementation

The warehouses module serves as a complete reference implementation of the CRUD pattern described above. Below are the specific implementation details:

## Frontend Implementation (React/TypeScript)

### File Structure
```
resources/js/pages/warehouses/
├── index.tsx      # Main listing page with table/grid view
├── create.tsx     # Create form modal
├── edit.tsx       # Edit form modal
└── types.ts       # TypeScript interfaces
```

### Types Definition
```typescript
// resources/js/pages/warehouses/types.ts
export interface Warehouse {
    id: number;
    name: string;
    address: string;
    city: string;
    zip_code: string;
    phone?: string;
    email?: string;
    is_active: boolean;
    created_at: string;
}

export interface CreateWarehouseFormData {
    name: string;
    address: string;
    city: string;
    zip_code: string;
    phone: string;
    email: string;
    is_active: boolean;
}

export interface WarehouseFilters {
    name: string;
    city: string;
    is_active: string;
}
```

### Index Page Features
- **Dual View Mode**: List and grid view toggle
- **Advanced Filtering**: Search by name, city, and status with collapsible filter panel
- **Sorting**: Sortable columns (name, city, status)
- **Pagination**: Dynamic per-page selection
- **Permission-Based Actions**: Create, edit, delete based on user permissions
- **Modal Management**: Unified modal state for create/edit operations
- **Delete Confirmation**: Confirmation dialog with custom messages
- **Enhanced UI Structure**: Organized sections with proper visual hierarchy
- **Active Filter Badge**: Visual indicator showing number of applied filters
- **Page Buttons Hook**: Dynamic action buttons via usePageButtons hook
- **Improved Scrolling**: Custom scrollbar styling and responsive table containers

### Key Frontend Patterns

#### Modal State Management
```typescript
const [modalState, setModalState] = useState<WarehouseModalState>({
    isOpen: false,
    mode: '',
    data: null
});

const openModal = (mode: 'add' | 'edit', data: Warehouse | null = null) => {
    setModalState({ isOpen: true, mode, data });
};
```

#### Filter Management with URL Sync
```typescript
const [filters, setFilters] = useState<WarehouseFilters>({
    name: urlParams.get('name') || '',
    city: urlParams.get('city') || '',
    is_active: urlParams.get('is_active') || ''
});

const handleFilter = () => {
    router.get(route('warehouses.index'), {
        ...filters, 
        per_page: perPage, 
        sort: sortField, 
        direction: sortDirection, 
        view: viewMode
    }, {
        preserveState: true,
        replace: true
    });
};
```

#### Permission-Based UI Rendering
```typescript
{auth.user?.permissions?.includes('create-warehouses') && (
    <Button size="sm" onClick={() => openModal('add')}>
        <Plus className="h-4 w-4" />
    </Button>
)}
```

### Form Components

#### Create Form
- Modal-based form with validation
- Uses Inertia.js useForm hook
- Real-time error display
- Form submission with success callback

#### Edit Form
- Pre-populated with existing data
- Same validation as create form
- PUT request for updates

### UI Components Used
- **DataTable**: Sortable table with custom columns and enhanced scrolling
- **SearchInput**: Debounced search with filter integration in dedicated header section
- **ListGridToggle**: View mode switcher with consistent spacing
- **PerPageSelector**: Dynamic pagination control
- **FilterButton**: Collapsible filter panel with active filter badge
- **ConfirmationDialog**: Delete confirmation with custom messages
- **NoRecordsFound**: Empty state with contextual actions
- **Card**: Enhanced card structure with shadow and proper sections
- **CardContent**: Organized content sections with consistent backgrounds

### Grid View Implementation
```typescript
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    {warehouses.data.map((warehouse) => (
        <Card key={warehouse.id} className="p-6 hover:shadow-md transition-shadow">
            {/* Card content with warehouse details */}
        </Card>
    ))}
</div>
```

### Responsive Design
- Mobile-first approach
- Responsive grid layouts
- Adaptive table scrolling
- Touch-friendly action buttons

## 14. Frontend Implementation Features

### Key Frontend Features from Warehouse Implementation
- **Translation Support**: Uses `useTranslation()` hook with `t()` function
- **Phone Input Component**: Specialized phone input with international format
- **Dynamic Form Fields**: `useFormFields` hook for package extensibility
- **Page Buttons Hook**: `usePageButtons` for dynamic action buttons
- **Grid Card Layout**: Detailed card view with warehouse information
- **Advanced Tooltips**: Tooltip delays and positioning
- **Responsive Design**: Mobile-first grid layouts
- **URL State Persistence**: Maintains filters and view mode in URL

## 15. Frontend Code Flow (React/TypeScript/Inertia.js)

### Step 1: Create TypeScript Interfaces

```typescript
// resources/js/pages/[module]/types.ts
import { PaginatedData, ModalState, AuthContext, CreateProps, EditProps } from '@/types/common';

export interface [Module] {
    id: number;
    name: string;
    // Add other fields
    is_active: boolean;
    created_at: string;
}

export interface Create[Module]FormData {
    name: string;
    // Add other fields (make optional fields required for forms)
    is_active: boolean;
}

export interface Edit[Module]FormData {
    name: string;
    // Same as Create form
    is_active: boolean;
}

export interface [Module]Filters {
    name: string;
    // Add searchable fields
}

export type Paginated[Module]s = PaginatedData<[Module]>;
export type [Module]ModalState = ModalState<[Module]>;

export interface [Module]sIndexProps {
    [module]s: Paginated[Module]s;
    auth: AuthContext;
    [key: string]: unknown;
}
```

### Step 2: Index Page Structure

```typescript
// resources/js/pages/[module]/index.tsx
import { useState } from 'react';
import { Head, usePage, router } from '@inertiajs/react';
import { useFlashMessages } from '@/hooks/useFlashMessages';
import { useDeleteHandler } from '@/hooks/useDeleteHandler';
import { usePageButtons } from '@/hooks/usePageButtons';
import AuthenticatedLayout from "@/layouts/authenticated-layout";
// Import UI components

export default function Index() {
    const { [module]s, auth } = usePage<[Module]sIndexProps>().props;
    const urlParams = new URLSearchParams(window.location.search);
    
    // State management
    const [filters, setFilters] = useState<[Module]Filters>({
        name: urlParams.get('name') || '',
        // Initialize from URL params
    });
    
    const [perPage] = useState(urlParams.get('per_page') || '10');
    const [sortField, setSortField] = useState(urlParams.get('sort') || '');
    const [sortDirection, setSortDirection] = useState(urlParams.get('direction') || 'asc');
    const [viewMode, setViewMode] = useState<'list' | 'grid'>(urlParams.get('view') as 'list' | 'grid' || 'list');
    const [modalState, setModalState] = useState<[Module]ModalState>({
        isOpen: false,
        mode: '',
        data: null
    });
    const [showFilters, setShowFilters] = useState(false);

    // Hooks
    useFlashMessages();
    
    // Add hook here
    const pageButtons = usePageButtons('[module]Btn','Test data');
    
    const { deleteState, openDeleteDialog, closeDeleteDialog, confirmDelete } = useDeleteHandler({
        routeName: '[module]s.destroy',
        defaultMessage: 'Are you sure you want to delete this [module]?'
    });

    // Event handlers
    const handleFilter = () => {
        router.get(route('[module]s.index'), {
            ...filters, 
            per_page: perPage, 
            sort: sortField, 
            direction: sortDirection, 
            view: viewMode
        }, {
            preserveState: true,
            replace: true
        });
    };

    const handleSort = (field: string) => {
        const direction = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
        setSortField(field);
        setSortDirection(direction);
        router.get(route('[module]s.index'), {
            ...filters, 
            per_page: perPage, 
            sort: field, 
            direction, 
            view: viewMode
        }, {
            preserveState: true,
            replace: true
        });
    };

    const clearFilters = () => {
        setFilters({ name: '' /* reset all filters */ });
        router.get(route('[module]s.index'), {per_page: perPage, view: viewMode});
    };

    const openModal = (mode: 'add' | 'edit', data: [Module] | null = null) => {
        setModalState({ isOpen: true, mode, data });
    };

    const closeModal = () => {
        setModalState({ isOpen: false, mode: '', data: null });
    };

    // Table columns configuration
    const tableColumns = [
        {
            key: 'name',
            header: t('name'),
            sortable: true
        },
        // Add other columns
        {
            key: 'is_active',
            header: t('status'),
            sortable: true,
            render: (value: boolean) => (
                <span className={`px-2 py-1 rounded text-sm ${
                    value ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                    {value ? t('active') : t('inactive')}
                </span>
            )
        },
        {
            key: 'actions',
            header: t('actions'),
            render: (_: any, item: [Module]) => (
                <div className="flex gap-1">
                    <TooltipProvider>
                        {auth.user?.permissions?.includes('edit-[module]s') && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="sm" onClick={() => openModal('edit', item)} className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700">
                                        <Edit className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>{t('edit')}</p></TooltipContent>
                            </Tooltip>
                        )}
                        {auth.user?.permissions?.includes('delete-[module]s') && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => openDeleteDialog(item.id)}
                                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent><p>{t('delete')}</p></TooltipContent>
                            </Tooltip>
                        )}
                    </TooltipProvider>
                </div>
            )
        }
    ];

    return (
        <AuthenticatedLayout
            breadcrumbs={[{label: '[Module]s'}]}
            pageTitle="[Module]s List"
            pageActions={
                <div className="flex gap-2">
                    <TooltipProvider>
                        {auth.user?.permissions?.includes('create-[module]s') && (
                            <Tooltip delayDuration={0}>
                                <TooltipTrigger asChild>
                                    <Button size="sm" onClick={() => openModal('add')}>
                                        <Plus className="h-4 w-4" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent>
                                    <p>{t('Create')}</p>
                                </TooltipContent>
                            </Tooltip>
                        )}
                        {pageButtons.map((button) => (
                            <div key={button.id}>{button.component}</div>
                        ))}
                    </TooltipProvider>
                </div>
            }
        >
            <Head title="[Module]s" />

            {/* Main Content Card */}
            <Card className="shadow-sm">
                {/* Search & Controls Header */}
                <CardContent className="p-6 border-b bg-gray-50/50">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 max-w-md">
                            <SearchInput
                                value={filters.name}
                                onChange={(value) => setFilters({...filters, name: value})}
                                onSearch={handleFilter}
                                placeholder="Search [module]s..."
                            />
                        </div>
                        <div className="flex items-center gap-3">
                            <ListGridToggle
                                currentView={viewMode}
                                routeName="[module]s.index"
                                filters={{...filters, per_page: perPage}}
                            />
                            <PerPageSelector
                                routeName="[module]s.index"
                                filters={{...filters, view: viewMode}}
                            />
                            <div className="relative">
                                <FilterButton 
                                    showFilters={showFilters}
                                    onToggle={() => setShowFilters(!showFilters)}
                                />
                                {(() => {
                                    const activeFilters = [/* list filter fields */].filter(Boolean).length;
                                    return activeFilters > 0 && (
                                        <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                                            {activeFilters}
                                        </span>
                                    );
                                })()}
                            </div>
                        </div>
                    </div>
                </CardContent>

                {/* Advanced Filters */}
                {showFilters && (
                    <CardContent className="p-6 bg-blue-50/30 border-b">
                        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {/* Filter inputs with labels */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">{t('Filter Label')}</label>
                                {/* Filter input */}
                            </div>
                            <div className="flex items-end gap-2">
                                <Button onClick={handleFilter} size="sm">{t('Apply')}</Button>
                                <Button variant="outline" onClick={clearFilters} size="sm">{t('Clear')}</Button>
                            </div>
                        </div>
                    </CardContent>
                )}

                {/* Table Content */}
                <CardContent className="p-0">
                    {/* List/Grid view toggle */}
                    {viewMode === 'list' ? (
                        <div className="overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 max-h-[70vh] rounded-none w-full">
                            <div className="min-w-[800px]">
                            <DataTable
                                data={[module]s.data}
                                columns={tableColumns}
                                onSort={handleSort}
                                sortKey={sortField}
                                sortDirection={sortDirection as 'asc' | 'desc'}
                                className="rounded-none"
                                emptyState={
                                    <NoRecordsFound
                                        icon={[Module]Icon}
                                        title="No [module]s found"
                                        description="Get started by creating your first [module]."
                                        hasFilters={!!(filters.name /* || other filters */)}
                                        onClearFilters={clearFilters}
                                        createPermission="create-[module]s"
                                        onCreateClick={() => openModal('add')}
                                        createButtonText="Create [Module]"
                                        className="h-auto"
                                    />
                                }
                            />
                            </div>
                        </div>
                    ) : (
                        <div className="overflow-auto max-h-[70vh] p-6">
                            {[module]s.data.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                    {[module]s.data.map((item) => (
                                        <Card key={item.id} className="p-6 hover:shadow-md transition-shadow">
                                            {/* Grid card content */}
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <NoRecordsFound /* same as list view */ />
                            )}
                        </div>
                    )}
                </CardContent>

                {/* Pagination Footer */}
                <CardContent className="px-4 py-2 border-t bg-gray-50/30">
                    <Pagination
                        data={[module]s}
                        routeName="[module]s.index"
                        filters={{...filters, per_page: perPage, view: viewMode}}
                    />
                </CardContent>
            </Card>

            {/* Modals */}
            <Dialog open={modalState.isOpen} onOpenChange={closeModal}>
                {modalState.mode === 'add' && (
                    <Create onSuccess={closeModal} />
                )}
                {modalState.mode === 'edit' && modalState.data && (
                    <Edit[Module]
                        [module]={modalState.data}
                        onSuccess={closeModal}
                    />
                )}
            </Dialog>

            <ConfirmationDialog
                open={deleteState.isOpen}
                onOpenChange={closeDeleteDialog}
                title="Delete [Module]"
                message={deleteState.message}
                confirmText="Delete"
                onConfirm={confirmDelete}
                variant="destructive"
            />
        </AuthenticatedLayout>
    );
}
```

### Step 3: Create Form Component

```typescript
// resources/js/pages/[module]/create.tsx
import { DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "@inertiajs/react";
import { useTranslation } from 'react-i18next';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import InputError from "@/components/ui/input-error";
import { PhoneInputComponent } from "@/components/ui/phone-input";
import { useFormFields } from '@/hooks/useFormFields';
import { Create[Module]Props, Create[Module]FormData } from './types';

export default function Create({ onSuccess }: Create[Module]Props) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors } = useForm<Create[Module]FormData>({
        name: '',
        // Initialize all form fields
        is_active: true,
    });

    // Hook for dynamic package fields
    const formFields = useFormFields('[module]', data, setData, errors);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('[module]s.store'), {
            onSuccess: () => {
                onSuccess();
            }
        });
    };

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{t('Create [Module]')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                <div>
                    <Label htmlFor="name">{t('Name')}</Label>
                    <Input
                        id="name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder={t('Enter [module] name')}
                        required
                    />
                    <InputError message={errors.name} />
                </div>
                
                {/* Grid layout for side-by-side fields */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="field1">{t('Field 1')}</Label>
                        <Input
                            id="field1"
                            value={data.field1}
                            onChange={(e) => setData('field1', e.target.value)}
                            placeholder={t('Enter field 1')}
                            required
                        />
                        <InputError message={errors.field1} />
                    </div>
                    <div>
                        <Label htmlFor="field2">{t('Field 2')}</Label>
                        <Input
                            id="field2"
                            value={data.field2}
                            onChange={(e) => setData('field2', e.target.value)}
                            placeholder={t('Enter field 2')}
                            required
                        />
                        <InputError message={errors.field2} />
                    </div>
                </div>
                
                {/* Phone and email in grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="phone">{t('Phone')}</Label>
                        <PhoneInputComponent
                            value={data.phone}
                            onChange={(value) => setData('phone', value)}
                            placeholder={t('Enter phone number')}
                        />
                        <InputError message={errors.phone} />
                    </div>
                    <div>
                        <Label htmlFor="email">{t('Email')}</Label>
                        <Input
                            id="email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder={t('Enter email address')}
                        />
                        <InputError message={errors.email} />
                    </div>
                </div>
                
                <div>
                    <Label htmlFor="is_active">{t('Status')}</Label>
                    <Select value={data.is_active ? "1" : "0"} onValueChange={(value) => setData('is_active', value === "1")}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="1">{t('Active')}</SelectItem>
                            <SelectItem value="0">{t('Inactive')}</SelectItem>
                        </SelectContent>
                    </Select>
                    <InputError message={errors.is_active} />
                </div>
                
                {/* Dynamic package fields */}
                {formFields.map((field) => (
                    <div key={field.id}>{field.component}</div>
                ))}
                
                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onSuccess}>
                        {t('Cancel')}
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? t('Creating...') : t('Create')}
                    </Button>
                </div>
            </form>
        </DialogContent>
    );
}
```

### Step 4: Edit Form Component

```typescript
// resources/js/pages/[module]/edit.tsx
import { DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "@inertiajs/react";
import { useTranslation } from 'react-i18next';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import InputError from "@/components/ui/input-error";
import { PhoneInputComponent } from "@/components/ui/phone-input";
import { useFormFields } from '@/hooks/useFormFields';
import { Edit[Module]Props, Edit[Module]FormData } from './types';

export default function Edit({ [module], onSuccess }: Edit[Module]Props) {
    const { t } = useTranslation();
    // Pre-populate form with existing data
    const { data, setData, put, processing, errors } = useForm<Edit[Module]FormData>([module]);

    // Hook for dynamic package fields
    const formFields = useFormFields('[module]', data, setData, errors, 'edit');

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('[module]s.update', [module].id), {
            onSuccess: () => {
                onSuccess();
            }
        });
    };

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{t('Edit [Module]')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                {/* Same form structure as create, but with edit_ prefixed IDs */}
                <div>
                    <Label htmlFor="edit_name">{t('Name')}</Label>
                    <Input
                        id="edit_name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder={t('Enter [module] name')}
                        required
                    />
                    <InputError message={errors.name} />
                </div>
                
                {/* Grid layout for side-by-side fields */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="edit_field1">{t('Field 1')}</Label>
                        <Input
                            id="edit_field1"
                            value={data.field1}
                            onChange={(e) => setData('field1', e.target.value)}
                            placeholder={t('Enter field 1')}
                            required
                        />
                        <InputError message={errors.field1} />
                    </div>
                    <div>
                        <Label htmlFor="edit_field2">{t('Field 2')}</Label>
                        <Input
                            id="edit_field2"
                            value={data.field2}
                            onChange={(e) => setData('field2', e.target.value)}
                            placeholder={t('Enter field 2')}
                            required
                        />
                        <InputError message={errors.field2} />
                    </div>
                </div>
                
                {/* Phone and email in grid */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="edit_phone">{t('Phone')}</Label>
                        <PhoneInputComponent
                            value={data.phone || ''}
                            onChange={(value) => setData('phone', value)}
                            placeholder={t('Enter phone number')}
                        />
                        <InputError message={errors.phone} />
                    </div>
                    <div>
                        <Label htmlFor="edit_email">{t('Email')}</Label>
                        <Input
                            id="edit_email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder={t('Enter email address')}
                        />
                        <InputError message={errors.email} />
                    </div>
                </div>
                
                <div>
                    <Label htmlFor="edit_is_active">{t('Status')}</Label>
                    <Select value={data.is_active ? "1" : "0"} onValueChange={(value) => setData('is_active', value === "1")}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="1">{t('Active')}</SelectItem>
                            <SelectItem value="0">{t('Inactive')}</SelectItem>
                        </SelectContent>
                    </Select>
                    <InputError message={errors.is_active} />
                </div>
                
                {/* Dynamic package fields */}
                {formFields.map((field) => (
                    <div key={field.id}>{field.component}</div>
                ))}
                
                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onSuccess}>
                        {t('Cancel')}
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? t('Updating...') : t('Update')}
                    </Button>
                </div>
            </form>
        </DialogContent>
    );
}
```

## 16. Frontend Implementation Checklist

When creating frontend components for a new CRUD module:

- [ ] Create types.ts with all necessary interfaces
- [ ] Implement index.tsx with enhanced UI structure (Search & Controls Header, Advanced Filters, Table Content, Pagination Footer)
- [ ] Add search and filter functionality with URL sync and active filter badge
- [ ] Implement sorting with visual indicators
- [ ] Create modal-based create.tsx form
- [ ] Create modal-based edit.tsx form
- [ ] Add permission-based UI rendering
- [ ] Implement delete confirmation dialog
- [ ] Add responsive design for mobile devices
- [ ] Include empty state handling
- [ ] Add loading states for form submissions
- [ ] Implement proper error handling and display
- [ ] Add tooltips for action buttons
- [ ] Implement translation support with useTranslation hook
- [ ] Add PhoneInputComponent for phone fields
- [ ] Implement useFormFields hook for package extensibility
- [ ] Add usePageButtons hook for dynamic actions
- [ ] Apply enhanced card structure with shadow-sm styling
- [ ] Implement custom scrollbar styling for table containers
- [ ] Add proper section backgrounds (bg-gray-50/50, bg-blue-50/30)
- [ ] Ensure consistent spacing and visual hierarchy
- [ ] Ensure accessibility compliance
- [ ] Test all CRUD operations
- [ ] Verify permission-based access control

## 17. Key Frontend Patterns

### URL State Synchronization
```typescript
// Initialize state from URL parameters
const urlParams = new URLSearchParams(window.location.search);
const [filters, setFilters] = useState({
    name: urlParams.get('name') || '',
});

// Update URL when filters change
router.get(route('[module]s.index'), filters, {
    preserveState: true,
    replace: true
});
```

### Permission-Based Rendering
```typescript
{auth.user?.permissions?.includes('create-[module]s') && (
    <Button onClick={() => openModal('add')}>Create</Button>
)}
```

### Modal State Management
```typescript
const [modalState, setModalState] = useState<ModalState>({
    isOpen: false,
    mode: '',
    data: null
});
```

### Responsive Grid Layout
```typescript
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    {/* Grid items */}
</div>
```

## 18. Common UI Components Used

### Required Components
- **AuthenticatedLayout**: Main layout with breadcrumbs and page actions
- **DataTable**: Sortable table with custom column rendering and enhanced scrolling
- **SearchInput**: Debounced search with integrated filtering in dedicated header section
- **ListGridToggle**: View mode switcher with URL persistence
- **PerPageSelector**: Dynamic pagination control
- **FilterButton**: Collapsible advanced filter panel with active filter badge
- **ConfirmationDialog**: Delete confirmation with custom messages
- **NoRecordsFound**: Empty state with contextual actions
- **Pagination**: Navigation with query string preservation in dedicated footer
- **Dialog**: Modal container for forms
- **Button, Input, Label, Select**: Basic form controls
- **PhoneInputComponent**: International phone number input
- **Card**: Enhanced container with shadow-sm and organized sections
- **CardContent**: Content sections with consistent backgrounds and spacing
- **Tooltip**: Action button descriptions

### Hooks Used
- **useFlashMessages**: Display success/error notifications
- **useDeleteHandler**: Manage delete confirmation flow
- **useForm**: Inertia.js form handling with validation
- **usePage**: Access page props and auth context
- **useTranslation**: Internationalization support
- **useFormFields**: Dynamic form fields for package extensibility
- **usePageButtons**: Dynamic page action buttons (required for enhanced UI structure)

## 19. Performance Considerations

### Frontend Optimizations
- **URL State Sync**: Preserve filters/sorting in browser history
- **Debounced Search**: Prevent excessive API calls
- **Lazy Loading**: Load modals only when needed
- **Memoization**: Cache expensive calculations
- **Virtual Scrolling**: For large datasets (if needed)

### Backend Optimizations
- **Selective Fields**: Only fetch required columns in index
- **Eager Loading**: Load relationships efficiently
- **Query Caching**: Cache frequently accessed data
- **Pagination**: Limit records per request
- **Database Indexing**: Index searchable and sortable columns

## 20. Error Handling Strategy

### Frontend Error Handling
```typescript
// Form submission errors
post(route('[module]s.store'), {
    onError: (errors) => {
        // Errors automatically displayed via InputError components
        console.error('Validation errors:', errors);
    }
});

// Network/server errors
try {
    // API calls
} catch (error) {
    // Handle network errors
    console.error('Network error:', error);
}
```

### Backend Error Handling
```php
// Controller error handling
try {
    $warehouse->delete();
    return redirect()->route('warehouses.index')
        ->with('success', 'The warehouse has been deleted.');
} catch (\Exception $e) {
    return redirect()->route('warehouses.index')
        ->with('error', 'Failed to delete warehouse: ' . $e->getMessage());
}
```

## 21. Testing Guidelines

### Frontend Testing
- **Unit Tests**: Test individual components
- **Integration Tests**: Test form submissions and API interactions
- **E2E Tests**: Test complete user workflows
- **Accessibility Tests**: Ensure WCAG compliance

### Backend Testing
- **Feature Tests**: Test controller methods
- **Unit Tests**: Test model methods and relationships
- **Permission Tests**: Verify access control
- **Validation Tests**: Test form request rules

## 23. Enhanced UI Structure Implementation

### New Table UI Pattern
All table implementations now follow a consistent enhanced UI structure:

```typescript
{/* Main Content Card */}
<Card className="shadow-sm">
    {/* Search & Controls Header */}
    <CardContent className="p-6 border-b bg-gray-50/50">
        <div className="flex items-center justify-between gap-4">
            <div className="flex-1 max-w-md">
                <SearchInput />
            </div>
            <div className="flex items-center gap-3">
                <ListGridToggle />
                <PerPageSelector />
                <div className="relative">
                    <FilterButton />
                    {/* Active filter badge */}
                    {activeFilters > 0 && (
                        <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                            {activeFilters}
                        </span>
                    )}
                </div>
            </div>
        </div>
    </CardContent>

    {/* Advanced Filters */}
    {showFilters && (
        <CardContent className="p-6 bg-blue-50/30 border-b">
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {/* Filter inputs with proper labels */}
            </div>
        </CardContent>
    )}

    {/* Table Content */}
    <CardContent className="p-0">
        <div className="overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-100 max-h-[70vh] rounded-none w-full">
            <div className="min-w-[800px]">
                <DataTable className="rounded-none" />
            </div>
        </div>
    </CardContent>

    {/* Pagination Footer */}
    <CardContent className="px-4 py-2 border-t bg-gray-50/30">
        <Pagination />
    </CardContent>
</Card>
```

### Key Visual Improvements
- **Organized Sections**: Clear visual separation between search, filters, content, and pagination
- **Consistent Backgrounds**: `bg-gray-50/50` for headers, `bg-blue-50/30` for filters
- **Enhanced Scrolling**: Custom scrollbar styling with proper container constraints
- **Active Filter Badge**: Visual indicator showing number of applied filters
- **Improved Spacing**: Consistent `gap-3` and `gap-4` spacing throughout
- **Shadow Enhancement**: `shadow-sm` for subtle card elevation
- **Responsive Grid**: Proper grid layout for filter inputs with labels

### Implementation Status
This enhanced UI structure has been successfully applied to:
- ✅ Manage Warehouses 
- ✅ Manage Users   
- ✅ Manage Demo Items 
- ✅ Manage Demo Types 
- ✅ Manage Demo Type Categories 
- ✅ Manage Roles 

All tables now share the same professional, consistent appearance with improved user experience and visual hierarchy.

## 24. Permission-Based Actions Column Visibility

### Actions Column Implementation
The Actions column in data tables should only be visible if the user has relevant permissions. This prevents empty action columns for users without edit/delete permissions.

**Key Pattern**: Use spread operator with conditional array to include/exclude the entire Actions column based on permissions.

```typescript
// Hide entire Actions column if user has no edit/delete permissions
const tableColumns = [
    // ... other columns
    ...(auth.user?.permissions?.some((p: string) => ['edit-warehouses', 'delete-warehouses'].includes(p)) ? [{
        key: 'actions',
        header: t('Actions'),
        render: (_: any, warehouse: Warehouse) => (
            <div className="flex gap-1">
                <TooltipProvider>
                    {auth.user?.permissions?.includes('edit-warehouses') && (
                        <Tooltip delayDuration={0}>
                            <TooltipTrigger asChild>
                                <Button variant="ghost" size="sm" onClick={() => openModal('edit', warehouse)} className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700">
                                    <Edit className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{t('Edit')}</p>
                            </TooltipContent>
                        </Tooltip>
                    )}
                    {auth.user?.permissions?.includes('delete-warehouses') && (
                        <Tooltip delayDuration={0}>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => openDeleteDialog(warehouse.id)}
                                    className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                                <p>{t('Delete')}</p>
                            </TooltipContent>
                        </Tooltip>
                    )}
                </TooltipProvider>
            </div>
        )
    }] : [])
];
```

**Line 136 Reference**: This pattern is implemented in `resources/js/pages/warehouses/index.tsx` at line 136 where the Actions column is conditionally included in the table columns array.

### Grid View Actions
For grid view, individual action buttons are shown based on specific permissions, but the entire actions section remains visible if any action permission exists:

```typescript
<div className="flex items-center justify-between pt-3 border-t">
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
        warehouse.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
    }`}>
        {warehouse.is_active ? t('Active') : t('Inactive')}
    </span>
    <div className="flex gap-1">
        <TooltipProvider>
            {auth.user?.permissions?.includes('edit-warehouses') && (
                <Tooltip delayDuration={300}>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => openModal('edit', warehouse)} className="h-8 w-8 p-0 text-blue-600">
                            <Edit className="h-4 w-4" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{t('Edit')}</p>
                    </TooltipContent>
                </Tooltip>
            )}
            {auth.user?.permissions?.includes('delete-warehouses') && (
                <Tooltip delayDuration={300}>
                    <TooltipTrigger asChild>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openDeleteDialog(warehouse.id)}
                            className="h-8 w-8 p-0 text-red-600"
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{t('Delete')}</p>
                    </TooltipContent>
                </Tooltip>
            )}
        </TooltipProvider>
    </div>
</div>
```

**Note**: In grid view, the actions section is always present but individual buttons are conditionally rendered based on permissions. This maintains consistent card layout.

### Permission Patterns by Module

#### Users Module
```typescript
// Actions column visibility
...(auth.user?.permissions?.some((p: string) => ['change-password-users', 'edit-users', 'delete-users'].includes(p)) ? [{
    // Actions column definition
}] : [])
```

#### Warehouses Module
```typescript
// Actions column visibility
...(auth.user?.permissions?.some((p: string) => ['edit-warehouses', 'delete-warehouses'].includes(p)) ? [{
    // Actions column definition
}] : [])
```

#### Roles Module
```typescript
// Actions column visibility
...(auth.user?.permissions?.some((p: string) => ['edit-roles', 'delete-roles'].includes(p)) ? [{
    // Actions column definition
}] : [])
```

#### Demo Items Module
```typescript
// Actions column visibility
...(auth.user?.permissions?.some((p: string) => ['edit-demo-items', 'delete-demo-items'].includes(p)) ? [{
    // Actions column definition
}] : [])
```

#### Demo Types Module
```typescript
// Actions column visibility
...(auth.user?.permissions?.some((p: string) => ['edit-demo-types', 'delete-demo-types'].includes(p)) ? [{
    // Actions column definition
}] : [])
```

#### Demo Type Categories Module
```typescript
// Actions column visibility
...(auth.user?.permissions?.some((p: string) => ['edit-demo-type-categories', 'delete-demo-type-categories'].includes(p)) ? [{
    // Actions column definition
}] : [])
```

#### Test Items Module (Package)
```typescript
// Actions column visibility
...(auth.user?.permissions?.some((p: string) => ['edit-test', 'delete-test'].includes(p)) ? [{
    // Actions column definition
}] : [])
```

### Implementation Benefits
- **Clean UI**: No empty Actions columns for users without permissions
- **Better UX**: Users only see relevant interface elements
- **Consistent**: Same pattern across all modules
- **Maintainable**: Easy to add/remove action permissions
- **Responsive**: Works in both list and grid view modes

### Key Implementation Points
1. **Table View**: Entire Actions column is conditionally included using spread operator
2. **Grid View**: Individual action buttons are conditionally rendered
3. **Permission Check**: Uses `auth.user?.permissions?.some()` for column visibility
4. **Individual Actions**: Uses `auth.user?.permissions?.includes()` for specific buttons
5. **Tooltip Integration**: All action buttons include tooltips with permission checks

### Implementation Status
This permission-based Actions column visibility has been implemented in:
- ✅ Manage Users 
- ✅ Manage Warehouses (Reference implementation at line 136)
- ✅ Manage Roles 
- ✅ Manage Demo Items 
- ✅ Manage Demo Types 
- ✅ Manage Demo Type Categories 
- ✅ Manage Test Items (Package)

### Code Reference
The complete implementation can be found in `resources/js/pages/warehouses/index.tsx` starting at line 136, which serves as the reference pattern for all other CRUD modules.

## 25. Warehouse Create & Edit Form Implementation

### Create Form (resources/js/pages/warehouses/create.tsx)

```typescript
import { DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "@inertiajs/react";
import { useTranslation } from 'react-i18next';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import InputError from "@/components/ui/input-error";
import { PhoneInputComponent } from "@/components/ui/phone-input";
import { useFormFields } from '@/hooks/useFormFields';
import { CreateWarehouseProps, CreateWarehouseFormData } from './types';

export default function Create({ onSuccess }: CreateWarehouseProps) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors } = useForm<CreateWarehouseFormData>({
        name: '',
        address: '',
        city: '',
        zip_code: '',
        phone: '',
        email: '',
        is_active: true,
    });

    // Hook for dynamic package fields
    const formFields = useFormFields('warehouse', data, setData, errors);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('warehouses.store'), {
            onSuccess: () => {
                onSuccess();
            }
        });
    };

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{t('Create Warehouse')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                <div>
                    <Label htmlFor="name">{t('Name')}</Label>
                    <Input
                        id="name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder={t('Enter warehouse name')}
                        required
                    />
                    <InputError message={errors.name} />
                </div>
                <div>
                    <Label htmlFor="address">{t('Address')}</Label>
                    <Input
                        id="address"
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        placeholder={t('Enter full address')}
                        required
                    />
                    <InputError message={errors.address} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="city">{t('City')}</Label>
                        <Input
                            id="city"
                            value={data.city}
                            onChange={(e) => setData('city', e.target.value)}
                            placeholder={t('Enter city')}
                            required
                        />
                        <InputError message={errors.city} />
                    </div>
                    <div>
                        <Label htmlFor="zip_code">{t('Zip Code')}</Label>
                        <Input
                            id="zip_code"
                            value={data.zip_code}
                            onChange={(e) => setData('zip_code', e.target.value)}
                            placeholder={t('Enter zip code')}
                            required
                        />
                        <InputError message={errors.zip_code} />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="phone">{t('Phone')}</Label>
                        <PhoneInputComponent
                            value={data.phone}
                            onChange={(value) => setData('phone', value)}
                            placeholder={t('Enter phone number')}
                        />
                        <InputError message={errors.phone} />
                    </div>
                    <div>
                        <Label htmlFor="email">{t('Email')}</Label>
                        <Input
                            id="email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder={t('Enter email address')}
                        />
                        <InputError message={errors.email} />
                    </div>
                </div>
                <div>
                    <Label htmlFor="is_active">{t('Status')}</Label>
                    <Select value={data.is_active ? "1" : "0"} onValueChange={(value) => setData('is_active', value === "1")}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="1">{t('Active')}</SelectItem>
                            <SelectItem value="0">{t('Inactive')}</SelectItem>
                        </SelectContent>
                    </Select>
                    <InputError message={errors.is_active} />
                </div>
                {/* Dynamic package fields */}
                {formFields.map((field) => (
                    <div key={field.id}>{field.component}</div>
                ))}
                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onSuccess}>
                        {t('Cancel')}
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? t('Creating...') : t('Create')}
                    </Button>
                </div>
            </form>
        </DialogContent>
    );
}
```

### Edit Form (resources/js/pages/warehouses/edit.tsx)

```typescript
import { DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "@inertiajs/react";
import { useTranslation } from 'react-i18next';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import InputError from "@/components/ui/input-error";
import { PhoneInputComponent } from "@/components/ui/phone-input";
import { useFormFields } from '@/hooks/useFormFields';
import { EditWarehouseProps, EditWarehouseFormData } from './types';

export default function Edit({ warehouse, onSuccess }: EditWarehouseProps) {
    const { t } = useTranslation();
    const { data, setData, put, processing, errors } = useForm<EditWarehouseFormData>(warehouse);

    // Hook for dynamic package fields
    const formFields = useFormFields('warehouse', data, setData, errors, 'edit');

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('warehouses.update', warehouse.id), {
            onSuccess: () => {
                onSuccess();
            }
        });
    };

    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{t('Edit Warehouse')}</DialogTitle>
            </DialogHeader>
            <form onSubmit={submit} className="space-y-4">
                <div>
                    <Label htmlFor="edit_name">{t('Name')}</Label>
                    <Input
                        id="edit_name"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        placeholder={t('Enter warehouse name')}
                        required
                    />
                    <InputError message={errors.name} />
                </div>
                <div>
                    <Label htmlFor="edit_address">{t('Address')}</Label>
                    <Input
                        id="edit_address"
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        placeholder={t('Enter full address')}
                        required
                    />
                    <InputError message={errors.address} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="edit_city">{t('City')}</Label>
                        <Input
                            id="edit_city"
                            value={data.city}
                            onChange={(e) => setData('city', e.target.value)}
                            placeholder={t('Enter city')}
                            required
                        />
                        <InputError message={errors.city} />
                    </div>
                    <div>
                        <Label htmlFor="edit_zip_code">{t('Zip Code')}</Label>
                        <Input
                            id="edit_zip_code"
                            value={data.zip_code}
                            onChange={(e) => setData('zip_code', e.target.value)}
                            placeholder={t('Enter zip code')}
                            required
                        />
                        <InputError message={errors.zip_code} />
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <Label htmlFor="edit_phone">{t('Phone')}</Label>
                        <PhoneInputComponent
                            value={data.phone || ''}
                            onChange={(value) => setData('phone', value)}
                            placeholder={t('Enter phone number')}
                        />
                        <InputError message={errors.phone} />
                    </div>
                    <div>
                        <Label htmlFor="edit_email">{t('Email')}</Label>
                        <Input
                            id="edit_email"
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder={t('Enter email address')}
                        />
                        <InputError message={errors.email} />
                    </div>
                </div>
                <div>
                    <Label htmlFor="edit_is_active">{t('Status')}</Label>
                    <Select value={data.is_active ? "1" : "0"} onValueChange={(value) => setData('is_active', value === "1")}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="1">{t('Active')}</SelectItem>
                            <SelectItem value="0">{t('Inactive')}</SelectItem>
                        </SelectContent>
                    </Select>
                    <InputError message={errors.is_active} />
                </div>
                {/* Dynamic package fields */}
                {formFields.map((field) => (
                    <div key={field.id}>{field.component}</div>
                ))}
                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onSuccess}>
                        {t('Cancel')}
                    </Button>
                    <Button type="submit" disabled={processing}>
                        {processing ? t('Updating...') : t('Update')}
                    </Button>
                </div>
            </form>
        </DialogContent>
    );
}
```

### Key Form Implementation Features

#### Form Structure
- **Modal-based**: Uses DialogContent for consistent modal appearance
- **Translation Support**: All labels and placeholders use `t()` function
- **Grid Layout**: Uses `grid grid-cols-2 gap-4` for side-by-side fields
- **Responsive Design**: Form adapts to different screen sizes

#### Form Fields
- **Text Inputs**: Standard Input components with placeholders
- **Phone Input**: Specialized PhoneInputComponent for international numbers
- **Email Input**: Input with `type="email"` for validation
- **Select Dropdown**: Status selection with Active/Inactive options
- **Dynamic Fields**: useFormFields hook for package extensibility

#### Form Validation
- **Client-side**: Required attributes on form fields
- **Server-side**: InputError components display validation errors
- **Real-time**: Errors appear immediately after form submission

#### Form Behavior
- **Create Form**: POST request to `warehouses.store` route
- **Edit Form**: PUT request to `warehouses.update` route with ID
- **Success Callback**: Calls `onSuccess()` to close modal and refresh data
- **Loading States**: Disabled submit button and loading text during processing

#### Accessibility Features
- **Proper Labels**: Each input has associated label with `htmlFor`
- **Unique IDs**: Edit form uses `edit_` prefix to avoid ID conflicts
- **Required Fields**: Visual and semantic indication of required fields
- **Error Messages**: Screen reader accessible error descriptions

#### Package Extensibility
- **useFormFields Hook**: Allows packages to inject additional form fields
- **Dynamic Rendering**: Package fields rendered after standard fields
- **Context Aware**: Hook receives form data, setData, and errors

This comprehensive documentation provides a complete blueprint for implementing consistent CRUD functionality across all modules in the application.
## 22. Additional Implementation Notes

### Input Placeholders
All form inputs should include helpful placeholders for better UX:

```typescript
// Warehouse example
<Input placeholder="Enter warehouse name" />
<Input placeholder="Enter full address" />
<Input placeholder="Enter email address" />

// User example  
<Input placeholder="Enter full name" />
<Input placeholder="Enter mobile number" />
```

### Dynamic Role Management
For user management with role-based permissions:

```php
// Controller - Fetch roles dynamically
$roles = Role::where('created_by', creatorId())->pluck('label', 'name');

// Validation - Use dynamic validation
'type' => 'nullable|string|exists:roles,name',
```

```typescript
// Frontend - Dynamic role dropdown
{Object.entries(roles).map(([name, label]) => (
    <SelectItem key={name} value={name}>{label}</SelectItem>
))}
```

### Role Assignment & Restrictions
```php
// Assign role during user creation
if (isset($validated['type'])) {
    $user->assignRole($validated['type']);
}

// Prevent role changes after creation (edit form shows read-only)
```

```typescript
// Edit form - Read-only role display
<Input value={user.role} disabled className="bg-gray-50" />
<p className="text-sm text-muted-foreground">Role cannot be changed after user creation</p>
```

### View Mode & Pagination Persistence
```typescript
// Preserve current page when changing view modes
const urlParams = new URLSearchParams(window.location.search);
const params = { ...filters, view, page: urlParams.get('page') || '1' };
```

### Form Error Handling
```typescript
// Simplified error handling - errors automatically displayed via InputError components
post(route('[module]s.store'), {
    onSuccess: () => onSuccess()
});
```

This documentation now reflects all current implementation patterns including placeholders, dynamic roles, role restrictions, and view persistence features.
