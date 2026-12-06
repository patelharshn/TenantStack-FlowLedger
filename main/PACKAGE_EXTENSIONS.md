# Package Extensions Guide

This guide explains how to extend core pages with buttons and form fields from packages without modifying core files.

## Adding Buttons to Pages

### Step 1: Create Button File
Create a button file in your package:
```
packages/tenantstack/{PackageName}/src/Resources/js/buttons/buttons.tsx
```

### Step 2: Export Button Functions with Permission Checks
```tsx
import { Button } from '@/components/ui/button';
import { TestTube } from 'lucide-react';
import { router } from '@inertiajs/react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useTranslation } from 'react-i18next';
import { usePage } from '@inertiajs/react';

export const warehouseBtn = (data?: any) => {
    const { t } = useTranslation();
    const { auth } = usePage().props as any;

    if (auth.user?.permissions?.includes('manage-test')) {
        return [{
            id: 'test-warehouse',
            order: 4,
            component: (
                <Tooltip delayDuration={0}>
                    <TooltipTrigger asChild>
                        <Button
                            size="sm"
                            variant="secondary"
                            data={data}
                            onClick={() => router.visit(route('test.items.index'))}
                        >
                            <TestTube className="h-4 w-4" />
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{t('Test Items')}</p>
                    </TooltipContent>
                </Tooltip>
            )
        }];
    }
    else
    {
        return [];
    }
};
```

### Step 3: Add Hook to Core Page
In the core page component, add the hook:
```tsx
// Add import
import { usePageButtons } from '@/hooks/usePageButtons';

// Add hook in component
const pageButtons = usePageButtons('warehouseBtn', 'Test data');

// Render buttons in pageActions
pageActions={
    <div className="flex gap-2">
        {auth.user?.permissions?.includes('create-warehouses') && (
            <Button size="sm" onClick={() => openModal('add')}>
                <Plus className="h-4 w-4" />
            </Button>
        )}
        {pageButtons.map((button) => (
            <div key={button.id}>{button.component}</div>
        ))}
    </div>
}
```

## Adding Form Fields

### Step 1: Create Field File
Create a field file in your package:
```
packages/tenantstack/{PackageName}/src/Resources/js/fields/fields.tsx
```

### Step 2: Export Field Functions
```tsx
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/ui/input-error';
import { useTranslation } from 'react-i18next';

export const warehouse = (data: any, setData: any, errors: any, mode: string = 'create') => {
    const { t } = useTranslation();
    const fieldId = mode === 'edit' ? 'edit_test_code' : 'test_code';

    return [{
        id: 'test-code',
        order: 4,
        component: (
            <div>
                <Label htmlFor={fieldId}>{t('Test Code')}</Label>
                <Input
                    id={fieldId}
                    name="test_code"
                    value={data.test_code || ''}
                    onChange={(e) => setData('test_code', e.target.value)}
                    placeholder={t('Enter test code')}
                />
                <InputError message={errors.test_code} />
            </div>
        )
    }];
};
```

### Step 3: Add Hook to Core Form
In the core form component, add the hook:
```tsx
// Add import
import { useFormFields } from '@/hooks/useFormFields';

// Add hook in component (after useForm)
const { data, setData, post, processing, errors } = useForm(initialData);

// Hook for dynamic package fields
const formFields = useFormFields('warehouse', data, setData, errors); // For create
const formFields = useFormFields('warehouse', data, setData, errors, 'edit'); // For edit

// Render fields in form
{formFields.map((field) => (
    <div key={field.id}>{field.component}</div>
))}
```

## File Naming Convention

### Buttons
- **File**: `buttons.tsx` (single file for all buttons)
- **Function Names**: `{entityName}Btn` 
- **Examples**: 
  - `warehouseBtn` (for warehouse page buttons)
  - `userBtn` (for user page buttons)

### Fields
- **File**: `fields.tsx` (single file for all fields)
- **Function Names**: `{entityName}` 
- **Examples**:
  - `warehouse` (for warehouse create/edit forms)
  - `user` (for user create/edit forms)

## Package Structure
```
packages/tenantstack/{PackageName}/
├── src/
│   ├── Listeners/
│   │   ├── CreateWarehouseLis.php
│   │   └── UpdateWarehouseLis.php
│   ├── Providers/
│   │   ├── EventServiceProvider.php
│   │   └── {PackageName}ServiceProvider.php
│   └── Resources/
│       └── js/
│           ├── buttons/
│           │   └── buttons.tsx
│           └── fields/
│               └── fields.tsx
```

## Examples

### Button Example (Test Package)
```tsx
// packages/tenantstack/Test/src/Resources/js/buttons/buttons.tsx
import { Button } from '@/components/ui/button';
import { TestTube } from 'lucide-react';
import { router } from '@inertiajs/react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useTranslation } from 'react-i18next';

export const warehouseBtn = (data?: any) => {
    const { t } = useTranslation();
    
    return [{
        id: 'test-warehouse',
        order: 4,
        component: (
            <Tooltip delayDuration={0}>
                <TooltipTrigger asChild>
                    <Button
                        size="sm"
                        variant="secondary"
                        data={data}
                        onClick={() => router.visit(route('test.items.index'))}
                    >
                        <TestTube className="h-4 w-4" />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>{t('Test Items')}</p>
                </TooltipContent>
            </Tooltip>
        )
    }];
};
```

### Field Example (Test Package)
```tsx
// packages/tenantstack/Test/src/Resources/js/fields/fields.tsx
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import InputError from '@/components/ui/input-error';
import { useTranslation } from 'react-i18next';

export const warehouse = (data: any, setData: any, errors: any, mode: string = 'create') => {
    const { t } = useTranslation();
    const fieldId = mode === 'edit' ? 'edit_test_code' : 'test_code';

    return [{
        id: 'test-code',
        order: 4,
        component: (
            <div>
                <Label htmlFor={fieldId}>{t('Test Code')}</Label>
                <Input
                    id={fieldId}
                    name="test_code"
                    value={data.test_code || ''}
                    onChange={(e) => setData('test_code', e.target.value)}
                    placeholder={t('Enter test code')}
                />
                <InputError message={errors.test_code} />
            </div>
        )
    }];
};
```

## Event-Listener System for Dynamic Fields

### Step 1: Create Events
Create events for form operations:
```php
// app/Events/CreateWarehouse.php
use App\Models\Warehouse;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Http\Request;

class CreateWarehouse
{
    use Dispatchable;
    public function __construct(public Warehouse $warehouse, public Request $request) {}
}

// app/Events/UpdateWarehouse.php  
class UpdateWarehouse
{
    use Dispatchable;
    public function __construct(public Warehouse $warehouse, public Request $request) {}
}
```

### Step 2: Dispatch Events in Controller
```php
// In store method
CreateWarehouse::dispatch($warehouse, $request);

// In update method  
UpdateWarehouse::dispatch($warehouse, $request);
```

### Step 3: Create Package Listeners
```php
// packages/tenantstack/Test/src/Listeners/CreateWarehouseLis.php
namespace TenantStack\Test\Listeners;

use App\Events\CreateWarehouse;

class CreateWarehouseLis
{
    public function handle(CreateWarehouse $event): void
    {
        $warehouse = $event->warehouse;
        $request = $event->request;

        // Handle test_code field
        if ($request->has('test_code')) {
            $warehouse->test_code = $request->input('test_code');
            $warehouse->save();
        }
    }
}
```

```php
// packages/tenantstack/Test/src/Listeners/UpdateWarehouseLis.php
namespace TenantStack\Test\Listeners;

use App\Events\UpdateWarehouse;

class UpdateWarehouseLis
{
    public function handle(UpdateWarehouse $event): void
    {
        $warehouse = $event->warehouse;
        $request = $event->request;

        // Handle test_code field
        if ($request->has('test_code')) {
            $warehouse->test_code = $request->input('test_code');
            $warehouse->save();
        }
    }
}
```

### Step 4: Register Listeners in Package
```php
// packages/tenantstack/Test/src/Providers/EventServiceProvider.php
namespace TenantStack\Test\Providers;

use App\Events\CreateWarehouse;
use App\Events\UpdateWarehouse;
use TenantStack\Test\Listeners\CreateWarehouseLis;
use TenantStack\Test\Listeners\UpdateWarehouseLis;
use Illuminate\Foundation\Support\Providers\EventServiceProvider as ServiceProvider;

class EventServiceProvider extends ServiceProvider
{
    protected $listen = [
        CreateWarehouse::class => [
            CreateWarehouseLis::class,
        ],
        UpdateWarehouse::class => [
            UpdateWarehouseLis::class,
        ],
    ];
}
```

### Step 5: Register EventServiceProvider
```php
// packages/tenantstack/Test/src/Providers/TestServiceProvider.php
namespace TenantStack\Test\Providers;

use Illuminate\Support\ServiceProvider;

class TestServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        $routesPath = __DIR__.'/../Routes/web.php';
        if (file_exists($routesPath)) {
            $this->loadRoutesFrom($routesPath);
        }

        $migrationsPath = __DIR__.'/../Database/Migrations';
        if (is_dir($migrationsPath)) {
            $this->loadMigrationsFrom($migrationsPath);
        }
    }

    public function register(): void
    {
        $this->app->register(EventServiceProvider::class);
    }
}
```

## Permission-Based Button Visibility

### Adding Permission Checks
Package buttons should include permission checks to only display when users have appropriate access:

```tsx
import { usePage } from '@inertiajs/react';

export const warehouseBtn = (data?: any) => {
    const { t } = useTranslation();
    const { auth } = usePage().props as any;
    
    // Return empty array if user lacks permission
    if (!auth.permissions.includes('manage-test')) {
        return [];
    }
    
    // Return button array if permission exists
    return [{ /* button definition */ }];
};
```

### Permission Check Benefits
- **Clean UI**: No empty button spaces for unauthorized users
- **Security**: Prevents unauthorized access attempts
- **Consistent**: Same pattern across all package buttons
- **Performance**: Avoids rendering unnecessary components

## Key Implementation Details

### Button Function Signature
- **Returns**: Array of button objects (or empty array if no permission)
- **Parameters**: Optional data parameter for context
- **Function Name**: Must match the hook call (e.g., `warehouseBtn`)
- **Permission Check**: Use `auth.permissions.includes('permission-name')`

### Field Function Signature
- **Returns**: Array of field objects
- **Parameters**: `(data, setData, errors, mode = 'create')`
- **Function Name**: Must match entity name (e.g., `warehouse`)

### Hook Usage Pattern
```tsx
// Buttons hook
const pageButtons = usePageButtons('warehouseBtn', 'Test data');

// Fields hook
const formFields = useFormFields('warehouse', data, setData, errors, 'edit');
```

### Event Listener Pattern
- Create separate listeners for Create and Update events
- Use proper namespacing for package listeners
- Register listeners in EventServiceProvider
- Register EventServiceProvider in main ServiceProvider

## Benefits
- ✅ **No core file modifications** needed
- ✅ **Package isolation** - each package manages its own extensions
- ✅ **Ordered display** using order property
- ✅ **Automatic discovery** - no manual registration required
- ✅ **Event-driven architecture** for dynamic field handling
- ✅ **Reusable pattern** for any page or form
- ✅ **Data passing** - buttons can receive contextual data
- ✅ **Mode awareness** - fields adapt to create/edit modes
