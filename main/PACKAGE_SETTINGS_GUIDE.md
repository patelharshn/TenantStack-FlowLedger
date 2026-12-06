# Package Settings Integration Guide

This guide explains how to add settings functionality to a package in the TenantStack system.

## Overview

The settings system automatically loads and displays settings from activated packages. Each package can define both company-level and superadmin-level settings that integrate seamlessly with the main settings page.

## File Structure

For a package named `YourPackage`, create the following structure:

```
packages/tenantstack/YourPackage/src/
├── Http/Controllers/
│   └── YourPackageSettingsController.php
└── Resources/js/settings/
    ├── company-setting.ts
    ├── superadmin-setting.ts
    └── components/
        └── feature-settings.tsx
```

## Step 1: Create Settings Menu Configuration

### Company Settings (`company-setting.ts`)

```typescript
import { YourIcon } from 'lucide-react';

export interface SettingMenuItem {
  order: number;
  title: string;
  href: string;
  icon: any;
  permission: string;
  component: string;
}

export const getYourPackageCompanySettings = (t: (key: string) => string): SettingMenuItem[] => [
  {
    order: 100, // Controls display order (lower = higher in list)
    title: t('Feature Settings'),
    href: '#feature-settings',
    icon: YourIcon,
    permission: 'manage-feature-settings', // For sidebar visibility
    component: 'feature-settings' // Must match component filename
  }
];
```

### SuperAdmin Settings (`superadmin-setting.ts`)

```typescript
import { YourIcon } from 'lucide-react';

export interface SettingMenuItem {
  order: number;
  title: string;
  href: string;
  icon: any;
  permission: string;
  component: string;
}

export const getYourPackageSuperAdminSettings = (t: (key: string) => string): SettingMenuItem[] => [
  {
    order: 200,
    title: t('Feature Admin Settings'),
    href: '#feature-admin-settings',
    icon: YourIcon,
    permission: 'manage-feature-settings', // For sidebar visibility
    component: 'feature-admin-settings'
  }
];
```

## Step 2: Create Settings Component

### Component (`components/feature-settings.tsx`)

```typescript
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { YourIcon, Save } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { router } from '@inertiajs/react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

interface FeatureSettings {
  feature_api_key: string;
  feature_enabled: boolean;
  [key: string]: any;
}

interface FeatureSettingsProps {
  userSettings?: Record<string, string>;
  auth?: any;
}

export default function FeatureSettings({ userSettings, auth }: FeatureSettingsProps) {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  
  // Permission check using auth prop
  const canEdit = auth?.user?.permissions?.includes('edit-feature-settings');
  
  const [settings, setSettings] = useState<FeatureSettings>({
    feature_api_key: userSettings?.feature_api_key || '',
    feature_enabled: userSettings?.feature_enabled === 'true' || false,
  });

  useEffect(() => {
    if (userSettings) {
      setSettings({
        feature_api_key: userSettings?.feature_api_key || '',
        feature_enabled: userSettings?.feature_enabled === 'true' || false,
      });
    }
  }, [userSettings]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleSwitchChange = (name: string, checked: boolean) => {
    setSettings(prev => ({ ...prev, [name]: checked }));
  };

  const saveSettings = () => {
    setIsLoading(true);

    router.post(route('feature.settings.update'), {
      settings: settings
    }, {
      preserveScroll: true,
      onSuccess: (page) => {
        setIsLoading(false);
        const successMessage = (page.props.flash as any)?.success;
        const errorMessage = (page.props.flash as any)?.error;

        if (successMessage) {
          toast.success(successMessage);
          router.reload({ only: ['globalSettings'] });
        } else if (errorMessage) {
          toast.error(errorMessage);
        }
      },
      onError: (errors) => {
        setIsLoading(false);
        const errorMessage = errors.error || Object.values(errors).join(', ') || t('Failed to save settings');
        toast.error(errorMessage);
      }
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-lg">
            <YourIcon className="h-5 w-5" />
            {t('Feature Settings')}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {t('Configure feature settings')}
          </p>
        </div>
        {canEdit && (
          <Button onClick={saveSettings} disabled={isLoading} size="sm">
            <Save className="h-4 w-4 mr-2" />
            {isLoading ? t('Saving...') : t('Save Changes')}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="feature_api_key">{t('API Key')}</Label>
            <Input
              id="feature_api_key"
              name="feature_api_key"
              value={settings.feature_api_key}
              onChange={handleInputChange}
              placeholder={t('Enter API key')}
              disabled={!canEdit}
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="feature_enabled">{t('Enable Feature')}</Label>
                <p className="text-xs text-muted-foreground">
                  {t('Enable or disable this feature')}
                </p>
              </div>
              <Switch
                id="feature_enabled"
                checked={settings.feature_enabled}
                onCheckedChange={(checked) => handleSwitchChange('feature_enabled', checked)}
                disabled={!canEdit}
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
```

## Step 3: Create Controller

### Controller (`YourPackageSettingsController.php`)

```php
<?php

namespace TenantStack\YourPackage\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class YourPackageSettingsController extends Controller
{
    public function update(Request $request)
    {
        if (Auth::user()->can('edit-feature-settings')) {

            $validator = Validator::make($request->all(), [
                'settings.feature_api_key' => 'nullable|string|max:255',
                'settings.feature_enabled' => 'boolean',
            ]);

            if ($validator->fails()) {
                return redirect()->back()
                    ->withErrors($validator)
                    ->with('error', __('Validation failed'));
            }

            $settings = $request->input('settings', []);

            try {
                foreach ($settings as $key => $value) {
                    if ($key === 'feature_enabled') {
                        $value = $value ? 'true' : 'false';
                    }

                    setSetting($key, $value, creatorId());
                }

                return redirect()->back()->with('success', __('Settings saved successfully.'));
            } catch (\Exception $e) {
                return redirect()->back()->with('error', __('Failed to update settings: ') . $e->getMessage());
            }

        } else {
            return redirect()->back()->with('error', __('Permission denied'));
        }
    }
}
```

## Step 4: Add Route

Add to your package's routes file:

```php
Route::post('/settings/feature', [YourPackageSettingsController::class, 'update'])
    ->name('feature.settings.update')
    ->middleware(['auth']);
```

## Step 5: Add Permissions

Add to your package's permission seeder:

```php
// In your PermissionSeeder or migration
$permissions = [
    'manage-feature-settings', // For sidebar visibility
    'edit-feature-settings',   // For form controls
];

foreach ($permissions as $permission) {
    Permission::firstOrCreate(['name' => $permission]);
}
```

## Key Patterns & Best Practices

### 1. Permission Pattern
- Use two permissions:
  - `manage-{feature-name}-settings` for sidebar visibility (e.g., `manage-brand-settings`)
  - `edit-{feature-name}-settings` for form controls (e.g., `edit-brand-settings`)
- Check permissions in component: `auth?.user?.permissions?.includes('edit-feature-settings')`
- Use `disabled={!canEdit}` for form controls

### 2. Settings State Management
- Initialize from `userSettings` prop
- Handle boolean values as strings ('true'/'false')
- Use `useEffect` to sync with prop changes

### 3. Form Handling
- Use controlled components with local state
- Validate on server side
- Show loading states during save
- Handle success/error feedback with toast

### 4. Component Structure
- Use Card layout with header and content
- Include icon and description
- Place save button in header when user can edit
- Use consistent spacing and styling

### 5. Auto-loading System
The system automatically:
- Loads settings from activated packages
- Registers components dynamically
- Filters by user permissions
- Sorts by order property

## Integration Points

### Main Settings Page
The main settings page (`resources/js/pages/settings/index.tsx`) automatically:
- Loads your settings via `allSettingsItems()`
- Renders your component via `getSettingsComponent()`
- Passes `auth`, `userSettings`, and `emailProviders` props
- Handles navigation and scrolling

### Utils Integration
- `settings.ts`: Auto-discovers your setting files
- `settings-components.ts`: Auto-loads your components
- Both use glob patterns to find package files

## Testing Your Integration

1. Ensure your package is activated
2. Add the permission to a user/role
3. Visit `/settings` page
4. Verify your setting appears in sidebar
5. Test form functionality and validation
6. Check settings are saved to database

## Common Issues

1. **Component not loading**: Check component filename matches `component` property
2. **Permission denied**: Ensure permission exists and is assigned to user
3. **Settings not saving**: Verify route name matches controller call
4. **Not appearing in sidebar**: Check package is activated and permission is correct

This system provides a seamless way to extend the settings page with package-specific configurations while maintaining consistency and security.