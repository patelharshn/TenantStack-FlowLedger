# AI Assistant Usage Guide

## Overview
The AI Assistant package provides AI-powered content generation for form fields using OpenAI, Anthropic (Claude), and Google (Gemini) APIs.

## Configuration

### 1. AI Settings
Configure AI provider in admin settings:
- **Provider**: Choose from OpenAI, Anthropic, or Google
- **Model**: Select appropriate model for your provider
- **API Key**: Enter your API key

### 2. Supported Models
- **OpenAI**: gpt-4, gpt-4-turbo, gpt-3.5-turbo
- **Anthropic**: claude-3-opus, claude-3-sonnet, claude-3-haiku  
- **Google**: gemini-2.0-flash-exp, gemini-1.5-flash, gemini-1.5-pro

## Usage in Forms

### Basic Implementation
```tsx
import { useFormFields } from '@/hooks/useFormFields';

// In your form component
const nameAI = useFormFields('aiField', data, setData, errors, 'create', 'name', 'Field Label', 'module');
```

### Parameters
- `'aiField'` - Hook name (required)
- `data` - Form data object
- `setData` - Form setter function
- `errors` - Form errors object
- `'create'` - Action mode (create/edit)
- `'name'` - Field name to populate
- `'Field Label'` - Display label for AI generation
- `'module'` - Module name for context

### Example: Warehouse Form
```tsx
const nameAI = useFormFields('aiField', data, setData, errors, 'create', 'name', 'Warehouse Name', 'warehouses');
const addressAI = useFormFields('aiField', data, setData, errors, 'create', 'address', 'Warehouse Address', 'warehouses');

// In JSX
<div className="flex gap-2 items-end">
    <div className="flex-1">
        <Input value={data.name} onChange={(e) => setData('name', e.target.value)} />
    </div>
    {nameAI.map(field => <div key={field.id}>{field.component}</div>)}
</div>
```

## AI Generation Options

### Settings Available
- **Language**: English, Spanish, French, German
- **Creativity**: Low (0.3), Medium (0.7), High (1.0)
- **Results Count**: 1-5 generated options
- **Maximum Length**: 2000+ tokens recommended
- **Additional Context**: Custom prompt context

### Best Practices
- Set Maximum Length to 2000+ for full content generation
- Use descriptive field labels for better AI context
- Provide additional context for complex fields
- Test with different creativity levels for optimal results

## Error Handling

### Common Issues
- **"Invalid API key"** - Check AI configuration settings
- **"Content blocked by safety filters"** - Modify request content
- **"Rate limit exceeded"** - Wait and try again
- **"Response truncated"** - Increase Maximum Length setting

### Troubleshooting
1. Verify API key is correctly configured
2. Check model availability for your provider
3. Ensure Maximum Length is set to 2000+
4. Review Laravel logs for detailed error messages

## API Endpoints

### Generate Content
```
POST /ai-assistant/generate
```

**Request:**
```json
{
    "fieldType": "name",
    "settings": {
        "language": "english",
        "creativity": "medium",
        "resultCount": 1,
        "maxLength": 2000,
        "fieldContent": "additional context"
    },
    "context": {},
    "module": "warehouses"
}
```

**Response:**
```json
{
    "success": true,
    "results": ["Generated content"],
    "message": "Content generated successfully!"
}
```

## Package Structure
```
packages/tenantstack/AIAssistant/
├── src/
│   ├── Http/Controllers/
│   │   ├── AIGeneratorController.php
│   │   └── AIAssistantSettingsController.php
│   ├── Services/
│   │   ├── AIService.php
│   │   └── PromptBuilder.php
│   └── Resources/js/
│       ├── components/AIGenerationModal.tsx
│       ├── hooks/useAIField.tsx
│       └── fields/fields.tsx
```

## Database Seeding

### Adding New AI Prompts
To add custom AI prompts via seeder:

```php
// In your seeder file
use TenantStack\AIAssistant\Models\AIPrompt;

AIPrompt::create([
    'field_type' => 'product_description',
    'module' => 'products',
    'prompt_template' => 'Generate a compelling product description for {field_label} in {language}. Context: {context}',
    'description' => 'AI prompt for generating product descriptions',
    'status' => true
]);
```

### Seeder Structure
```php
class AIAssistantSeeder extends Seeder
{
    public function run()
    {
        $prompts = [
            [
                'field_type' => 'name',
                'module' => 'warehouses',
                'prompt_template' => 'Generate a professional {field_label} for {module}',
                'description' => 'AI prompt for warehouse names',
                'status' => true
            ],
            [
                'field_type' => 'description',
                'module' => 'products',
                'prompt_template' => 'Create detailed {field_label} for {module} with features and benefits',
                'description' => 'AI prompt for product descriptions',
                'status' => true
            ]
        ];
        
        foreach ($prompts as $prompt) {
            AIPrompt::updateOrCreate(
                ['field_type' => $prompt['field_type'], 'module' => $prompt['module']],
                $prompt
            );
        }
    }
}
```

### Running Seeders
```bash
php artisan db:seed --class=AIAssistantSeeder
```

## Requirements
- Laravel 10+
- React/TypeScript frontend
- Valid API key for chosen AI provider
- Internet connection for API calls


## For now in this file i've used this:
## resources/js/pages/warehouses/create.tsx
## resources/js/pages/warehouses/edit.tsx