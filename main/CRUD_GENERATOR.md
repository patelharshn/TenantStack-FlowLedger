# CRUD Generator Documentation

## Overview
This CRUD generator creates complete Laravel + React applications with dynamic forms, tables, relationships, and advanced features like dependent dropdowns, filtering, and custom field types.

## Basic Command Structure

### Core Application CRUD
```bash
php artisan make:crudly {ModelName} [options]
```

### Package-based CRUD
```bash
php artisan make:crudly {ModelName} --package={PackageName} [options]
```

## Available Options

### --fields
Define form fields with validation and options.

**Format:** `fieldname:type:validation:options`

**Examples:**
```bash
--fields="name:textbox:required|max:100,description:textarea:nullable|min:10|max:500"
```

### --relationships
Define model relationships.

**Format:** `relation_name:type:Model:foreign_key`

**Examples:**
```bash
--relationships="category:belongsTo:Category:category_id,user:belongsTo:User:user_id"
```

### --table-relationships
Show relationship data in tables.

**Format:** `relation.field,relation.field`

**Examples:**
```bash
--table-relationships="category.name,user.email"
```

### --searchable
Fields that can be searched.

**Examples:**
```bash
--searchable="name,title,email"
```

### --filterable
Fields that can be filtered. Supports various field types and relationships.

**Supported Types:**
- `select` - Boolean fields (Active/Inactive)
- `radiobutton` - Custom options with index values
- `checkboxgroup` - Multiple selection with index values  
- `multiselect` - Multiple selection with option values
- `rating` - Star ratings (1-5)
- `switch` - Boolean toggle fields
- `relationships` - BelongsTo relationships with dependent dropdowns

**Examples:**
```bash
--filterable="is_active,status,publish"                    # Basic fields
--filterable="category,subcategory,status"                # Multi-level relationships
--filterable="brand,supplier,condition,tags,features"     # Mixed field types
```

**Multi-Level Relationship Filtering:**
When relationships have parent-child structure, filtering automatically creates dependent dropdowns:

```bash
# This creates Category → Subcategory dependent filtering
--relationships="category:belongsTo:Category:category_id,subcategory:belongsTo:Subcategory:subcategory_id"
--filterable="category,subcategory"
```

**Features:**
- Automatic dependent dropdown detection
- Dynamic data loading when parent changes
- Proper state management with useEffect
- Filter counter badges
- URL state persistence

### --table-fields
Specify which fields to display in table and grid views.

**Format:** `field1,field2,relation.field`

**Examples:**
```bash
--table-fields="name,status,created_at"           # Regular fields only
--table-fields="title,status,category.name"       # With relationship field
--table-fields="name,is_active,tags,user.email"   # Mixed fields
```

**Behavior:**
- **Not specified**: Shows all fields (default)
- **Specified**: Shows only selected fields in table/grid
- **Relationship fields**: Must be defined in `--table-relationships`
- **Invalid fields**: Ignored silently

### --icon
Lucide React icon for the CRUD.

**Examples:**
```bash
--icon="FolderOpen" --icon="Users" --icon="FileText"
```

### --package
Generate CRUD in specified package instead of core application.

**Format:** `PackageName`

**Examples:**
```bash
--package="Blog"     # Generate in Blog package
--package="Test"     # Generate in Test package
--package="Events"   # Generate in Events package
```

### --view
View functionality for CRUD records.

**Options:**
- `modal` - Opens view in modal dialog
- `page` - Navigates to separate view page
- (empty) - No view functionality

**Examples:**
```bash
--view="modal"  # Modal with "Hello World" content
--view="page"   # Separate page with "Hello World" content
```

## Field Types

### 1. textbox
Text input field.

**Configuration:**
- Migration: `string`
- Validation: `required|string|max:255`
- Component: `Input`
- Type: `text`

**Example:**
```bash
name:textbox:required|max:100
```

### 2. email
Email input field with email validation.

**Configuration:**
- Migration: `string`
- Validation: `required|email|unique:table,email`
- Component: `Input`
- Type: `email`

**Example:**
```bash
email:email:required|email|unique:users
```

### 3. textarea
Multi-line text field.

**Configuration:**
- Migration: `longText`
- Validation: `required|string`
- Component: `Textarea`

**Example:**
```bash
description:textarea:nullable|min:10|max:500
```

### 4. select
Dropdown with Active/Inactive options or dynamic model data.

**Configuration:**
- Migration: `boolean` (static) or `integer` (dynamic)
- Validation: `boolean` (static) or `integer` (dynamic)
- Component: `Select`
- Renders: Status badge in tables
- Cast: `boolean` (static) or `integer` (dynamic)

**Static Options Example:**
```bash
is_active:select:required
```

**Dynamic Model Options:**
Use `@Model.field` syntax to populate dropdown with dynamic model data.

**Format:** `fieldname:select:validation:@Model.field`

**Examples:**
```bash
priority:select:required:@Priority.name
status:select:required:@Status.name
category_id:select:required:@Category.name
brand_id:select:nullable:@Brand.name
user_id:select:required:@User.name
```

**Features:**
- Automatically creates integer migration column
- Generates proper model relationships in controller
- Displays model names in table/grid views instead of IDs
- Includes dynamic model data in create/edit forms
- Works with filtering system
- Supports both core and package contexts

### 5. radiobutton
Radio buttons with custom options or dynamic model data.

**Configuration:**
- Migration: `string` (static) or `integer` (dynamic)
- Validation: `required|string` (static) or `required|integer` (dynamic)
- Component: `RadioGroup`
- Options: Static via command or dynamic from models
- Cast: None (static) or `integer` (dynamic)

**Static Options Format:** `fieldname:radiobutton:validation:option1|option2|option3`

**Static Examples:**
```bash
status:radiobutton:required:Active|Inactive
priority:radiobutton:required:Low|Medium|High
publish:radiobutton:required:Yes|No|Not Publish
```

**Dynamic Model Options:**
Use `@Model.field` syntax to populate radio buttons with dynamic model data.

**Format:** `fieldname:radiobutton:validation:@Model.field`

**Dynamic Examples:**
```bash
status:radiobutton:required:@Status.name
priority:radiobutton:required:@Priority.name
category_id:radiobutton:required:@Category.name
user_id:radiobutton:nullable:@User.name
brand_id:radiobutton:required:@Brand.name
```

**Features:**
- Static: Uses string storage with index-based values (0,1,2)
- Dynamic: Uses integer storage with model IDs
- Displays model names in table/grid views instead of IDs
- Includes dynamic model data in create/edit forms
- Works with filtering system
- Supports both core and package contexts

### 6. checkbox
Single checkbox field.

**Configuration:**
- Migration: `boolean`
- Validation: `boolean`
- Component: `Checkbox`
- Renders: Yes/No badge in tables

**Example:**
```bash
is_featured:checkbox:required
accept_terms:checkbox:required
```

### 7. checkboxgroup
Multiple checkboxes with custom options or dynamic model data.

**Configuration:**
- Migration: `json`
- Validation: `nullable|array`
- Component: `CheckboxGroup`
- Options: Static via command or dynamic from models
- Renders: Comma-separated list in tables
- Cast: `array`

**Static Options Format:** `fieldname:checkboxgroup:validation:option1|option2|option3`

**Static Examples:**
```bash
skills:checkboxgroup:nullable:PHP|JavaScript|Python|Java|React
features:checkboxgroup:nullable:WiFi|Parking|Pool|Gym|Restaurant
tags:checkboxgroup:nullable:Technology|Business|Health|Education
```

**Dynamic Model Options:**
Use `@Model.field` syntax to populate checkboxes with dynamic model data.

**Format:** `fieldname:checkboxgroup:validation:@Model.field`

**Dynamic Examples:**
```bash
tags:checkboxgroup:nullable:@Tag.name
features:checkboxgroup:nullable:@Feature.name
categories:checkboxgroup:nullable:@Category.name
users:checkboxgroup:nullable:@User.name
roles:checkboxgroup:nullable:@Role.name
```

**Features:**
- Static: Uses index-based values (0,1,2) stored as JSON array
- Dynamic: Uses model IDs stored as JSON array
- Displays model names in table/grid views instead of IDs
- Includes dynamic model data in create/edit forms
- Works with filtering system
- Supports both core and package contexts

### 8. datepicker
Date picker field.

**Configuration:**
- Migration: `date`
- Validation: `nullable|date`
- Component: `DatePicker`
- Renders: Formatted date in tables

**Example:**
```bash
start_date:datepicker:nullable|date
end_date:datepicker:required|date
birth_date:datepicker:nullable|date|before:today
```

### 9. timepicker
Time picker field.

**Configuration:**
- Migration: `time`
- Validation: `nullable|date_format:H:i`
- Component: `TimePicker` (uses Input with type="time")
- Renders: Formatted time in tables

**Example:**
```bash
start_time:timepicker:nullable|date_format:H:i
end_time:timepicker:required|date_format:H:i
meeting_time:timepicker:nullable|date_format:H:i
```

### 10. daterangepicker
Date range picker field.

**Configuration:**
- Migration: `string`
- Validation: `nullable|string`
- Component: `DateRangePicker`
- Renders: Date range string in tables

**Example:**
```bash
event_period:daterangepicker:nullable|string
booking_dates:daterangepicker:required|string
project_duration:daterangepicker:nullable|string
```

### 11. number
Number input field.

**Configuration:**
- Migration: `integer`
- Validation: `nullable|integer|min:0`
- Component: `NumberInput` (uses Input with type="number")
- Renders: Number in tables

**Example:**
```bash
quantity:number:nullable|integer|min:0
age:number:required|integer|min:0|max:120
stock:number:nullable|integer|min:0
```

### 12. currency
Currency input field with dynamic currency symbol.

**Configuration:**
- Migration: `decimal(10, 2)`
- Validation: `nullable|numeric|min:0`
- Component: `CurrencyInput`
- Renders: Formatted currency in tables with symbol
- Cast: `decimal:2`

**Features:**
- Dynamic currency symbol from settings
- Proper decimal formatting
- Currency formatting in tables and grid views
- Works with existing currency settings system

**Example:**
```bash
price:currency:required|numeric|min:0
cost:currency:nullable|numeric|min:0
budget:currency:required|numeric|min:0|max:999999
discount:currency:nullable|numeric|min:0|max:1000
```

### 13. richtext
Rich text editor with formatting toolbar.

**Configuration:**
- Migration: `longText`
- Validation: `nullable|string`
- Component: `RichTextEditor`
- Renders: Truncated plain text in tables, formatted HTML in grid
- Cast: None

**Features:**
- Full WYSIWYG editor with TipTap
- Formatting: Bold, Italic, Underline, Strike, Highlight
- Alignment: Left, Center, Right, Justify
- Lists: Bullet, Numbered, Blockquote
- Links and text color
- Undo/Redo functionality
- HTML content storage

**Example:**
```bash
content:richtext:required
description:richtext:nullable
notes:richtext:nullable
body:richtext:required
summary:richtext:nullable
```

### 14. phone
Phone number input with international format support.

**Configuration:**
- Migration: `string(20)`
- Validation: `nullable|string|max:20`
- Component: `PhoneInputComponent`
- Renders: Phone number as-is in tables and grid
- Cast: None

**Features:**
- Tel input type with pattern validation
- International format support (+[country code][phone number])
- Format hint for users
- Proper validation pattern
- Clean display in tables

**Example:**
```bash
phone:phone:nullable|string|max:20
mobile:phone:required|string|max:20
primary_phone:phone:required|string|max:20
secondary_phone:phone:nullable|string|max:20
contact_number:phone:nullable|string|max:20
```

### 15. slider
Slider input for percentage/priority values with visual progress bar.

**Configuration:**
- Migration: `integer` (default 50)
- Validation: `nullable|array` with `field.0` as `integer|min:0|max:100`
- Component: `Slider` (Radix UI)
- Renders: Progress bar with percentage in tables and grid
- Cast: `integer`

**Features:**
- Interactive slider with real-time value display
- Progress bar visualization in tables
- Percentage display (e.g., "74%")
- Range: 0-100 with step of 1
- Array format handling for Radix UI compatibility
- Default value: 50

**Example:**
```bash
priority:slider:nullable|integer|min:0|max:100
progress:slider:nullable|integer|min:0|max:100
completion:slider:required|integer|min:0|max:100
difficulty:slider:nullable|integer|min:0|max:100
rating_percentage:slider:nullable|integer|min:0|max:100
```

### 16. switch
Toggle switch for boolean values with modern UI.

**Configuration:**
- Migration: `boolean` (default false)
- Validation: `boolean`
- Component: `Switch` (Radix UI)
- Renders: On/Off badges in tables and grid
- Cast: `boolean`

**Features:**
- Modern toggle switch interface
- Horizontal layout with label on right
- On/Off badge display in blue/gray colors
- Automatic boolean handling with `$request->boolean()`
- Default value: false
- Proper validation for untouched switches

**Example:**
```bash
is_enabled:switch:boolean
is_active:switch:boolean
is_public:switch:boolean
is_premium:switch:boolean
auto_sync:switch:boolean
```

### 17. rating
Interactive star rating system for user feedback and reviews.

### 18. multiselect
Multiple selection dropdown with searchable options and badge display.

**Configuration:**
- Migration: `json`
- Validation: `nullable|array`
- Component: `MultiSelectEnhanced`
- Renders: Option badges in tables and grid
- Cast: `array`

**Features:**
- Multiple option selection with checkboxes
- Optional search functionality
- Badge display in tables and grid views
- Proper option mapping for display
- Filterable with dropdown options
- JSON storage for selected values

**Parameters:**
- `searchable` - Enables search functionality in dropdown
- Options defined after validation rules separated by `|`

**Static Options Format:** `fieldname:multiselect:validation|array:option1|option2|option3`

**Static Examples:**
```bash
# Basic multiselect
categories:multiselect:nullable|array:Technology|Business|Design|Marketing|Finance
tags:multiselect:nullable|array:New|Featured|Popular|Limited|Sale

# Searchable multiselect
skills:multiselect:nullable|array|searchable:PHP|JavaScript|Python|Java|React|Vue
features:multiselect:nullable|array|searchable:WiFi|Parking|Pool|Gym|Restaurant

# Service categories
service_categories:multiselect:nullable|array|searchable:Consulting|Development|Design|Marketing|Support|Training

# Product features
product_features:multiselect:nullable|array:24/7Support|CloudHosting|SSL|Backup|Analytics
```

**Dynamic Model Options:**
Use `@Model.field` syntax to populate multiselect with dynamic model data.

**Format:** `fieldname:multiselect:validation|array:@Model.field`

**Dynamic Examples:**
```bash
# Basic dynamic multiselect
tags:multiselect:nullable|array:@Tag.name
features:multiselect:nullable|array:@Feature.name
categories:multiselect:nullable|array:@Category.name

# Searchable dynamic multiselect
skills:multiselect:nullable|array|searchable:@Skill.name
technologies:multiselect:nullable|array|searchable:@Technology.name
users:multiselect:nullable|array|searchable:@User.name
roles:multiselect:nullable|array|searchable:@Role.name
```

**Features:**
- Static: Uses option values stored as JSON array
- Dynamic: Uses model IDs stored as JSON array
- Displays model names in table/grid views instead of IDs
- Includes dynamic model data in create/edit forms
- Works with filtering system
- Supports both core and package contexts

**Configuration:**
- Migration: `integer` nullable (default 0)
- Validation: `nullable|integer|min:0|max:5`
- Component: `Rating` (Custom with Radix UI)
- Renders: Yellow/gray stars in tables and grid
- Cast: `integer`

**Features:**
- Interactive 5-star rating with hover effects
- Click to select rating (1-5 stars)
- Visual star display (★) matching demo-items style
- Filterable with star options in dropdown
- Range: 0-5 stars with 0 as unrated
- Default value: 0 (no rating)

**Example:**
```bash
rating:rating:nullable|integer|min:0|max:5
quality_rating:rating:nullable|integer|min:0|max:5
service_rating:rating:required|integer|min:0|max:5
overall_rating:rating:nullable|integer|min:0|max:5
satisfaction_rating:rating:nullable|integer|min:0|max:5
```

### 19. datetime
Single date and time picker with timezone support.

**Configuration:**
- Migration: `timestamp`
- Validation: `nullable|date`
- Component: `DateTimeRangePicker` with `mode="single"`
- Renders: Formatted datetime in tables using `formatDateTime()`
- Cast: `datetime`

**Features:**
- Interactive date and time selection
- Time intervals of 15 minutes
- Timezone conversion support
- Proper datetime formatting in tables
- Modal scroll compatibility
- Works in all CRUD contexts

**Example:**
```bash
meeting_time:datetime:required
appointment:datetime:nullable
deadline:datetime:required
event_start:datetime:nullable
scheduled_at:datetime:required
```

### 20. datetimerange
Date and time range picker for selecting start and end datetime.

**Configuration:**
- Migration: `string`
- Validation: `nullable|string`
- Component: `DateTimeRangePicker` with `mode="range"`
- Renders: Formatted datetime range in tables using `formatDateTime()`
- Cast: None

**Features:**
- Dual datetime picker (start and end)
- Time intervals of 15 minutes
- Range validation (end after start)
- Proper datetime range formatting in tables
- Modal scroll compatibility
- Works in all CRUD contexts

**Example:**
```bash
event_period:datetimerange:required
meeting_duration:datetimerange:nullable
project_timeline:datetimerange:required
workshop_schedule:datetimerange:nullable
booking_period:datetimerange:required
```

### 21. tagsinput
Multi-tag input with autocomplete and badge display.

**Configuration:**
- Migration: `json`
- Validation: `nullable|array`
- Component: `TagsInput`
- Renders: Badge list in tables (shows first 3 + counter)
- Cast: `array`

**Features:**
- Interactive tag input with Enter key support
- Badge display for selected tags
- Autocomplete dropdown (when options provided)
- Custom tag creation support
- Keyboard navigation (Enter, Escape, Backspace)
- Click outside to close dropdown
- Proper array handling and validation

**Example:**
```bash
tags:tagsinput:nullable
keywords:tagsinput:nullable
skills:tagsinput:nullable
categories:tagsinput:nullable
features:tagsinput:nullable
```

**Complete Command Examples:**
```bash
# Core CRUD with tags
php artisan make:crudly "Article" --fields="title:textbox:required,tags:tagsinput:nullable" --searchable="title" --icon="FileText"

# Package CRUD with tags
php artisan make:crudly "Post" --package="Blog" --fields="title:textbox:required,tags:tagsinput:nullable" --searchable="title" --icon="Edit"

# System Setup with tags
php artisan make:crudly "Category" --package="Test" --system-setup --system-setup-icon="Tag" --fields="name:textbox:required,tags:tagsinput:nullable"

# Advanced example with multiple tag fields
php artisan make:crudly "Product" --fields="name:textbox:required,description:textarea:nullable,tags:tagsinput:nullable,keywords:tagsinput:nullable,price:currency:required" --searchable="name,description" --icon="Package"
```

### 22. color
Color picker input with hex color validation and visual display.

**Configuration:**
- Migration: `string(7)` with default `#FF6B6B`
- Validation: `required|string|regex:/^#[0-9A-Fa-f]{6}$/`
- Component: `ColorInput` (Input with type="color")
- Renders: Color swatch with hex code in tables and grid
- Cast: None

**Features:**
- HTML color picker input with `type="color"`
- Hex color format validation (#RRGGBB)
- Visual color swatch display in tables and grid views
- Default color: `#FF6B6B` (red)
- Compact display with color preview and hex code
- Works in all CRUD contexts (regular and system setup)

**Example:**
```bash
color:color:required
theme_color:color:nullable
brand_color:color:required
background_color:color:nullable
highlight_color:color:required
```

### 23. media
Media file picker with support for single and multiple file selection, preview functionality, and MediaLibrary integration.

**Configuration:**
- Migration: `string` (single) or `json` (multiple)
- Validation: `nullable|string` (single) or `nullable|array` (multiple)
- Component: `MediaPicker`
- Renders: Image thumbnails or download icons in tables and grid
- Cast: `string` (single) or `array` (multiple)

**Features:**
- Single or multiple file selection
- Optional image preview functionality
- MediaLibrary integration for file management
- Support for images, documents, videos, and other file types
- Thumbnail display for images
- Download functionality for non-image files
- Dynamic configuration based on parameters

**Parameters:**
- `showPreview` - Enables image preview functionality
- `multiple` - Enables multiple file selection (changes to JSON storage)

**Examples:**
```bash
# Single image with preview
image:media:nullable|string|showPreview
logo:media:nullable|string|showPreview
avatar:media:nullable|string|showPreview

# Single file without preview
document:media:nullable|string
attachment:media:nullable|string
resume:media:nullable|string

# Multiple images with preview
gallery:media:nullable|array|multiple|showPreview
product_images:media:nullable|array|multiple|showPreview
portfolio:media:nullable|array|multiple|showPreview

# Multiple files without preview
attachments:media:nullable|array|multiple
documents:media:nullable|array|multiple
files:media:nullable|array|multiple
```

## Relationships

### belongsTo
Creates a dropdown to select related model.

**Format:** `relation_name:belongsTo:Model:foreign_key`

**Examples:**
```bash
category:belongsTo:Category:category_id
user:belongsTo:User:user_id
```

### Dependent Dropdowns
Automatically created when relationships have parent-child structure.

**Example:**
```bash
--relationships="category:belongsTo:Category:category_id,subcategory:belongsTo:Subcategory:subcategory_id"
```

This creates:
- Category dropdown (independent)
- Subcategory dropdown (depends on category selection)
- API route: `categories/{category}/subcategories`
- Dynamic loading with useEffect
- **Filter Integration**: Both dropdowns available in filter section
- **Dependent Filtering**: Subcategory filter updates when category filter changes
- **State Management**: Proper clearing of dependent filters when parent changes

## Filtering Examples

### Basic Field Filtering
```bash
# Simple boolean and radiobutton filtering
php artisan make:crudly Product --fields="name:textbox:required,status:radiobutton:required:Active|Inactive|Pending,is_featured:select:required" --filterable="status,is_featured" --searchable="name" --icon="Package"

# Multiple field types filtering
php artisan make:crudly Task --fields="title:textbox:required,priority:radiobutton:required:Low|Medium|High,tags:checkboxgroup:nullable:Urgent|Important|Review,rating:rating:nullable,is_completed:switch:boolean" --filterable="priority,tags,rating,is_completed" --searchable="title" --icon="CheckSquare"
```

### Multi-Level Relationship Filtering
```bash
# Two-level dependent filtering (Category → Subcategory)
php artisan make:crudly Post --fields="title:textbox:required,content:textarea:required,status:select:required" --relationships="category:belongsTo:Category:category_id,subcategory:belongsTo:Subcategory:subcategory_id" --filterable="category,subcategory,status" --searchable="title,content" --icon="FileText"

# Three-level dependent filtering (Brand → Category → Product)
php artisan make:crudly Item --fields="name:textbox:required,description:textarea:nullable,is_active:select:required" --relationships="brand:belongsTo:Brand:brand_id,category:belongsTo:Category:category_id,product:belongsTo:Product:product_id" --filterable="brand,category,product,is_active" --searchable="name" --icon="Package2"
```

### Package-Based Multi-Level Filtering
```bash
# Asset management with dependent filtering in Test package
php artisan make:crudly Asset --package="Test" --fields="name:textbox:required,asset_code:textbox:required,status:radiobutton:required:Active|Maintenance|Retired,categories:multiselect:nullable|array:Electronics|Furniture|Equipment,properties:checkboxgroup:nullable:Fragile|Hazardous|Bulk" --relationships="brand:belongsTo:Brand:brand_id,supplier:belongsTo:Supplier:supplier_id" --filterable="brand,supplier,status,categories,properties" --searchable="name,asset_code" --icon="Package2" --view="page"
```

### Advanced Filtering Features
- **Index-based Values**: Radiobutton and checkboxgroup use index values (0,1,2) for filtering
- **Option Values**: Multiselect uses actual option values for filtering  
- **Dependent Clearing**: Child filters clear when parent filter changes
- **Filter Counter**: Badge shows active filter count
- **URL Persistence**: Filter state maintained in URL parameters
- **useEffect Import**: Automatically imported when dependent dropdowns exist

## Dynamic Model Options

### Overview
Dynamic model options allow you to populate select, radiobutton, checkboxgroup, and multiselect fields with data from existing models instead of static options.

### Syntax
Use `@Model.field` format where:
- `Model` = The model name (e.g., Priority, Status, Category)
- `field` = The field to display (usually `name`)

### Supported Field Types

#### 1. Select with Dynamic Options
```bash
# Single selection dropdown populated from Priority model
priority:select:required:@Priority.name
status:select:required:@Status.name
category_id:select:nullable:@Category.name
```

**Complete Command Example:**
```bash
php artisan make:crudly Task --fields="title:textbox:required,priority:select:required:@Priority.name,status:select:nullable:@Status.name" --searchable="title" --filterable="priority,status" --icon="CheckSquare"
```

#### 2. Radiobutton with Dynamic Options
```bash
# Radio buttons populated from Status model
status:radiobutton:required:@Status.name
priority:radiobutton:required:@Priority.name
user_id:radiobutton:nullable:@User.name
```

**Complete Command Example:**
```bash
php artisan make:crudly Project --fields="name:textbox:required,status:radiobutton:required:@Status.name,priority:radiobutton:required:@Priority.name" --searchable="name" --filterable="status,priority" --icon="FolderOpen"
```

#### 3. Checkboxgroup with Dynamic Options
```bash
# Multiple checkboxes populated from Tag model
tags:checkboxgroup:nullable:@Tag.name
features:checkboxgroup:nullable:@Feature.name
categories:checkboxgroup:nullable:@Category.name
```

**Complete Command Example:**
```bash
php artisan make:crudly Article --fields="title:textbox:required,content:textarea:required,tags:checkboxgroup:nullable:@Tag.name,features:checkboxgroup:nullable:@Feature.name" --searchable="title,content" --filterable="tags,features" --icon="FileText"
```

#### 4. Multiselect with Dynamic Options
```bash
# Multiple selection dropdown populated from models
tags:multiselect:nullable|array:@Tag.name
features:multiselect:nullable|array|searchable:@Feature.name
users:multiselect:nullable|array|searchable:@User.name
```

**Complete Command Example:**
```bash
php artisan make:crudly Product --fields="name:textbox:required,description:textarea:nullable,tags:multiselect:nullable|array:@Tag.name,features:multiselect:nullable|array|searchable:@Feature.name" --searchable="name,description" --filterable="tags,features" --icon="Package"
```

### Generated Features

#### Database & Models
- **Migration**: Creates appropriate column type (integer for single, json for multiple)
- **Model Cast**: Automatically casts fields (integer for single, array for multiple)
- **Validation**: Uses correct rules (integer for single, array for multiple)

#### Frontend
- **Forms**: Populates dropdowns/options with model data
- **Tables**: Displays model names instead of IDs
- **Grid Views**: Shows model names instead of IDs
- **Filtering**: Works with filter system

#### Backend
- **Controller**: Includes model data in index/create/edit methods
- **Seeder**: Uses model IDs with proper fallbacks
- **Imports**: Automatically includes required use statements

### Static vs Dynamic Options Comparison

#### Static Options Examples
```bash
# Static radiobutton options
php artisan make:crudly Task --fields="title:textbox:required,priority:radiobutton:required:Low|Medium|High,status:radiobutton:required:Pending|InProgress|Completed" --filterable="priority,status" --icon="CheckSquare"

# Static checkboxgroup options
php artisan make:crudly Developer --fields="name:textbox:required,skills:checkboxgroup:nullable:PHP|JavaScript|Python|Java|React|Vue,experience:radiobutton:required:Junior|Mid|Senior" --filterable="skills,experience" --icon="Code"

# Static multiselect options
php artisan make:crudly Product --fields="name:textbox:required,categories:multiselect:nullable|array:Electronics|Clothing|Books|Sports,features:multiselect:nullable|array|searchable:New|Featured|Sale|Limited" --filterable="categories,features" --icon="Package"
```

#### Dynamic Options Examples (Same CRUDs)
```bash
# Dynamic radiobutton options
php artisan make:crudly Task --fields="title:textbox:required,priority:radiobutton:required:@Priority.name,status:radiobutton:required:@Status.name" --filterable="priority,status" --icon="CheckSquare"

# Dynamic checkboxgroup options
php artisan make:crudly Developer --fields="name:textbox:required,skills:checkboxgroup:nullable:@Skill.name,experience:radiobutton:required:@Experience.name" --filterable="skills,experience" --icon="Code"

# Dynamic multiselect options
php artisan make:crudly Product --fields="name:textbox:required,categories:multiselect:nullable|array:@Category.name,features:multiselect:nullable|array|searchable:@Feature.name" --filterable="categories,features" --icon="Package"
```

#### Mixed Static and Dynamic
```bash
# Some fields static, some dynamic
php artisan make:crudly Project --fields="name:textbox:required,priority:select:required:@Priority.name,status:radiobutton:required:Active|Inactive|Pending,type:radiobutton:required:Web|Mobile|Desktop,tags:checkboxgroup:nullable:@Tag.name,skills:checkboxgroup:nullable:PHP|JS|Python" --filterable="priority,status,type,tags,skills" --icon="FolderOpen"
```

### Examples with Dynamic Models

#### 1. Simple CRUD with Dynamic Select
```bash
# Basic task management with dynamic priority
php artisan make:crudly Task --fields="title:textbox:required,description:textarea:nullable,priority:select:required:@Priority.name,is_completed:checkbox" --searchable="title" --filterable="priority,is_completed" --icon="CheckSquare"
```

#### 2. CRUD with Dynamic Radiobuttons
```bash
# Project management with dynamic status
php artisan make:crudly Project --fields="name:textbox:required,description:textarea:nullable,status:radiobutton:required:@Status.name,priority:radiobutton:required:@Priority.name" --searchable="name" --filterable="status,priority" --icon="FolderOpen"
```

#### 3. CRUD with Dynamic Checkboxgroup
```bash
# Article with dynamic tags and features
php artisan make:crudly Article --fields="title:textbox:required,content:textarea:required,tags:checkboxgroup:nullable:@Tag.name,features:checkboxgroup:nullable:@Feature.name,is_published:select" --searchable="title,content" --filterable="tags,features,is_published" --icon="FileText"
```

#### 4. CRUD with Dynamic Multiselect
```bash
# Product with searchable dynamic multiselect
php artisan make:crudly Product --fields="name:textbox:required,description:textarea:nullable,categories:multiselect:nullable|array:@Category.name,tags:multiselect:nullable|array|searchable:@Tag.name,price:currency:required" --searchable="name,description" --filterable="categories,tags" --icon="Package"
```

#### 5. Mixed Static and Dynamic Options
```bash
# Task with both static and dynamic options
php artisan make:crudly Task --fields="title:textbox:required,description:textarea:nullable,priority:select:required:@Priority.name,status:radiobutton:required:Active|Pending|Completed,assigned_to:select:nullable:@User.name,tags:multiselect:nullable|array|searchable:@Tag.name,is_urgent:checkbox" --searchable="title,description" --filterable="priority,status,tags,is_urgent" --icon="CheckSquare" --view="modal"
```

#### 6. Complete Product CRUD with All Dynamic Types
```bash
# Advanced product management
php artisan make:crudly Product --fields="name:textbox:required|max:100,description:textarea:nullable,priority:select:required:@Priority.name,status:radiobutton:required:@Status.name,tags:checkboxgroup:nullable:@Tag.name,features:multiselect:nullable|array:@Feature.name,price:currency:required|numeric|min:0,is_active:select:required" --table-fields="name,priority,status,tags,features,price" --searchable="name,description" --filterable="priority,status,tags,features,is_active" --icon="Package" --view="modal"
```

#### 7. Package CRUD with Dynamic Options
```bash
# Asset management in Test package
php artisan make:crudly Asset --package="Test" --fields="name:textbox:required|max:100,asset_code:textbox:required,priority:select:required:@Priority.name,status:radiobutton:required:@Status.name,tags:checkboxgroup:nullable:@Tag.name,features:multiselect:nullable|array:@Feature.name,assigned_to:select:nullable:@User.name,is_active:select:required" --table-fields="name,asset_code,priority,status,assigned_to" --searchable="name,asset_code" --filterable="priority,status,tags,features,is_active" --icon="Package2" --view="page"
```

#### 8. Blog Package with Dynamic Models
```bash
# Blog post in Blog package
php artisan make:crudly Post --package="Blog" --fields="title:textbox:required,content:richtext:required,priority:select:required:@Priority.name,status:radiobutton:required:@Status.name,tags:multiselect:nullable|array|searchable:@Tag.name,is_featured:checkbox" --searchable="title,content" --filterable="priority,status,tags,is_featured" --icon="Edit" --view="page"
```

### Core vs Package Context

#### Core Application
- Models referenced: `App\Models\Priority`, `App\Models\Status`
- Controller data: `Priority::where('created_by', creatorId())->get()`
- Seeder imports: `use App\Models\Priority;`

#### Package Context
- Models referenced: `App\Models\Priority`, `App\Models\Status` (always core models)
- Controller data: `\App\Models\Priority::where('created_by', creatorId())->get()`
- Seeder imports: `use App\Models\Priority;`

### Best Practices

1. **Model Names**: Use existing model names (Priority, Status, Tag, Feature, User, etc.)
2. **Field Names**: Usually use `name` field, but can be any field (e.g., `@User.email`)
3. **Validation**: Use appropriate validation for single (integer) vs multiple (array) selection
4. **Filtering**: Dynamic model fields work automatically with filtering system
5. **Relationships**: Can be combined with regular relationships for complex forms

### Quick Reference Commands

#### Static Options Commands
```bash
# Select with static Active/Inactive options
php artisan make:crudly Task --fields="title:textbox:required,is_active:select:required" --filterable="is_active" --icon="CheckSquare"

# Radiobutton with static priority options
php artisan make:crudly Project --fields="name:textbox:required,priority:radiobutton:required:Low|Medium|High" --filterable="priority" --icon="FolderOpen"

# Checkboxgroup with static skill options
php artisan make:crudly Developer --fields="name:textbox:required,skills:checkboxgroup:nullable:PHP|JavaScript|Python|React" --filterable="skills" --icon="Code"

# Multiselect with static category options
php artisan make:crudly Product --fields="name:textbox:required,categories:multiselect:nullable|array:Technology|Business|Design" --filterable="categories" --icon="Package"

# Mixed static options
php artisan make:crudly Task --fields="title:textbox:required,priority:radiobutton:required:Low|Medium|High,status:radiobutton:required:Pending|Progress|Done,skills:checkboxgroup:nullable:PHP|JS|Python,is_active:select:required" --filterable="priority,status,skills,is_active" --icon="CheckSquare"
```

#### Dynamic Options Commands
```bash
# Simple select with dynamic priority
php artisan make:crudly Task --fields="title:textbox:required,priority:select:required:@Priority.name" --filterable="priority" --icon="CheckSquare"

# Radiobutton with dynamic status
php artisan make:crudly Project --fields="name:textbox:required,status:radiobutton:required:@Status.name" --filterable="status" --icon="FolderOpen"

# Checkboxgroup with dynamic tags
php artisan make:crudly Article --fields="title:textbox:required,tags:checkboxgroup:nullable:@Tag.name" --filterable="tags" --icon="FileText"

# Multiselect with dynamic features
php artisan make:crudly Product --fields="name:textbox:required,features:multiselect:nullable|array:@Feature.name" --filterable="features" --icon="Package"

# Mixed dynamic options
php artisan make:crudly Product --fields="name:textbox:required,priority:select:required:@Priority.name,status:radiobutton:required:@Status.name,tags:checkboxgroup:nullable:@Tag.name,features:multiselect:nullable|array:@Feature.name" --filterable="priority,status,tags,features" --icon="Package"
```

#### Package Commands (Static)
```bash
# Test package with static options
php artisan make:crudly Asset --package="Test" --fields="name:textbox:required,priority:radiobutton:required:Low|Medium|High,status:radiobutton:required:Active|Inactive,categories:checkboxgroup:nullable:Hardware|Software|Furniture" --filterable="priority,status,categories" --icon="Package2"

# Blog package with static tags
php artisan make:crudly Post --package="Blog" --fields="title:textbox:required,status:radiobutton:required:Draft|Published|Archived,tags:multiselect:nullable|array:Tech|Business|Health" --filterable="status,tags" --icon="Edit"
```

#### Package Commands (Dynamic)
```bash
# Test package with dynamic options
php artisan make:crudly Asset --package="Test" --fields="name:textbox:required,priority:select:required:@Priority.name,status:radiobutton:required:@Status.name" --filterable="priority,status" --icon="Package2"

# Blog package with dynamic tags
php artisan make:crudly Post --package="Blog" --fields="title:textbox:required,tags:multiselect:nullable|array:@Tag.name" --filterable="tags" --icon="Edit"
```

### Migration from Static to Dynamic

To convert existing static options to dynamic models:

1. **Create the model** (if it doesn't exist):
   ```bash
   php artisan make:model Priority -m
   ```

2. **Seed the model** with your static options:
   ```php
   Priority::create(['name' => 'Low', 'created_by' => 1]);
   Priority::create(['name' => 'Medium', 'created_by' => 1]);
   Priority::create(['name' => 'High', 'created_by' => 1]);
   ```

3. **Regenerate CRUD** with dynamic syntax:
   ```bash
   # Old: priority:radiobutton:required:Low|Medium|High
   # New: priority:radiobutton:required:@Priority.name
   ```

## Complete Examples

### 1. Simple CRUD
```bash
php artisan make:crudly Product --fields="name:textbox:required|max:100,price:textbox:required,is_active:select:required" --table-fields="name,price,is_active" --searchable="name" --filterable="is_active" --icon="Package"
```

### 2. CRUD with Relationships
```bash
php artisan make:crudly Order --fields="order_number:textbox:required,total:textbox:required" --relationships="customer:belongsTo:Customer:customer_id,product:belongsTo:Product:product_id" --table-relationships="customer.name,product.name" --table-fields="order_number,total,customer.name,product.name" --searchable="order_number" --icon="ShoppingCart"
```

### 3. CRUD with Dependent Dropdowns
```bash
php artisan make:crudly Post --fields="title:textbox:required|max:100,content:textarea:required" --relationships="category:belongsTo:Category:category_id,subcategory:belongsTo:Subcategory:subcategory_id" --table-relationships="category.name,subcategory.name" --table-fields="title,category.name,subcategory.name" --searchable="title" --icon="FileText"
```

### 4. CRUD with Radiobuttons
```bash
php artisan make:crudly Task --fields="title:textbox:required,priority:radiobutton:required:Low|Medium|High,status:radiobutton:required:Pending|In Progress|Completed" --table-fields="title,priority,status" --searchable="title" --filterable="priority,status" --icon="CheckSquare"
```

### 5. CRUD with Multiselect
```bash
php artisan make:crudly Product --fields="name:textbox:required|max:100,description:textarea:nullable,categories:multiselect:nullable|array:Technology|Business|Design|Marketing|Finance,tags:multiselect:nullable|array|searchable:New|Featured|Popular|Limited|Sale,price:currency:required|numeric|min:0,status:select:required" --table-fields="name,categories,tags,price,status" --searchable="name,description" --filterable="categories,tags,status" --icon="Package" --view="modal"
```

### 6. Package-based CRUD Examples

#### Simple Package CRUD
```bash
php artisan make:crudly Product --package=Test --fields="name:textbox:required|max:100,description:textarea:nullable,is_active:select:required,is_featured:checkbox" --table-fields="name,is_active,is_featured" --searchable="name" --filterable="is_active" --icon="Package" --view="modal"
```

#### Package CRUD with All Field Types
```bash
php artisan make:crudly Category --package=Blog --fields="name:textbox:required|max:100,description:textarea:nullable,is_active:select,is_featured:checkbox,created_date:datepicker:nullable|date,created_time:timepicker:nullable|date_format:H:i,active_period:daterangepicker:nullable|string,sort_order:number:nullable|integer|min:0" --table-fields="name,is_active,is_featured,created_date,sort_order" --searchable="name" --filterable="is_active" --icon="Folder" --view="modal"
```

#### Package CRUD with Relationships
```bash
# Category in package
php artisan make:crudly Category --package=Blog --fields="name:textbox:required|max:100,description:textarea:nullable,is_active:select" --table-fields="name,is_active" --searchable="name" --filterable="is_active" --icon="Folder"

# Subcategory with relationship in same package
php artisan make:crudly Subcategory --package=Blog --fields="name:textbox:required|max:100,description:textarea:nullable,is_active:select" --relationships="category:belongsTo:Category:category_id" --table-fields="name,is_active" --searchable="name" --filterable="is_active" --icon="FolderOpen"

# Post with multiple relationships in same package
php artisan make:crudly Post --package=Blog --fields="title:textbox:required|max:100,content:textarea:required,status:radiobutton:required:Draft|Published|Archived,tags:checkboxgroup:nullable:Technology|Business|Health|Education|Entertainment" --relationships="category:belongsTo:Category:category_id,subcategory:belongsTo:Subcategory:subcategory_id" --table-relationships="category.name,subcategory.name" --table-fields="title,status,tags,category.name,subcategory.name" --searchable="title,content" --filterable="status,tags" --icon="FileText" --view="page"
```

## Generated Files

### Core Application Mode

#### Backend
- **Migration:** `database/migrations/{timestamp}_create_{table}_table.php`
- **Model:** `app/Models/{Model}.php`
- **Controller:** `app/Http/Controllers/{Model}Controller.php`
- **Requests:** `app/Http/Requests/Store{Model}Request.php`, `Update{Model}Request.php`
- **Seeder:** `database/seeders/{Model}Seeder.php`

#### Frontend
- **Index:** `resources/js/pages/{model}/index.tsx`
- **Create:** `resources/js/pages/{model}/create.tsx`
- **Edit:** `resources/js/pages/{model}/edit.tsx`
- **Types:** `resources/js/pages/{model}/types.ts`
- **View Modal:** `resources/js/pages/{model}/View.tsx` (if --view=modal)
- **View Page:** `resources/js/pages/{model}/Show.tsx` (if --view=page)

#### Configuration
- **Routes:** Added to `routes/web.php`
- **Permissions:** Added to `database/seeders/PermissionRoleSeeder.php`
- **Menu:** Added to `resources/js/utils/menus/company-menu.ts`
- **Seeder:** Added to `database/seeders/DatabaseSeeder.php`

### Package Mode (--package=PackageName)

#### Backend
- **Migration:** `packages/tenantstack/{Package}/src/Database/Migrations/{timestamp}_create_{table}_table.php`
- **Model:** `packages/tenantstack/{Package}/src/Models/{Model}.php`
- **Controller:** `packages/tenantstack/{Package}/src/Http/Controllers/{Model}Controller.php`
- **Seeder:** `packages/tenantstack/{Package}/src/Database/Seeders/Demo{Model}Seeder.php`

#### Frontend
- **Index:** `packages/tenantstack/{Package}/src/Resources/js/Pages/{Models}/Index.tsx`
- **Create:** `packages/tenantstack/{Package}/src/Resources/js/Pages/{Models}/Create.tsx`
- **Edit:** `packages/tenantstack/{Package}/src/Resources/js/Pages/{Models}/Edit.tsx`
- **Types:** `packages/tenantstack/{Package}/src/Resources/js/Pages/{Models}/types.ts`
- **View Modal:** `packages/tenantstack/{Package}/src/Resources/js/Pages/{Models}/View.tsx` (if --view=modal)
- **View Page:** `packages/tenantstack/{Package}/src/Resources/js/Pages/{Models}/Show.tsx` (if --view=page)

#### Configuration
- **Routes:** Added to `packages/tenantstack/{Package}/src/Routes/web.php`
- **Permissions:** Added to `packages/tenantstack/{Package}/src/Database/Seeders/PermissionTableSeeder.php`
- **Menu:** Added to `packages/tenantstack/{Package}/src/Resources/js/menus/company-menu.ts`
- **Seeder:** Added to `packages/tenantstack/{Package}/src/Database/Seeders/{Package}DatabaseSeeder.php`

## Features

### ✅ Dynamic Forms
- Form fields generated based on field types
- Validation rules applied automatically
- Custom validation supported

### ✅ Smart Tables
- Sortable columns
- Status badges for boolean fields
- Relationship data display
- Custom rendering for radiobuttons

### ✅ Advanced Filtering
- Search functionality
- Filter dropdowns for select/radiobutton/checkboxgroup/multiselect/rating/switch fields
- Multi-level relationship filtering with dependent dropdowns
- Dynamic filter options with proper index/value mapping
- URL state management
- Filter counter badges

### ✅ Dependent Dropdowns & Multi-Level Filtering
- Automatic parent-child relationship detection
- Dynamic API routes generation for dependent data
- Real-time data loading with useEffect
- Proper state management for both forms and filters
- Multi-level relationship filtering (e.g., Category → Subcategory)
- Conditional useEffect imports in generated code
- Independent and dependent relationship handling

### ✅ Grid/List Views
- Toggle between table and card views
- Consistent data display
- Dynamic icons
- Responsive design

### ✅ View Functionality
- Modal view with dialog component
- Page view with separate route
- "Hello World" placeholder content
- Permission-based access control

### ✅ Permissions
- Role-based access control
- CRUD permissions auto-generated
- Permission checks in UI

## Validation Rules

### Field-Specific Validation Examples

#### Text Fields (textbox)
```bash
# Basic text field
name:textbox:required|string|max:255

# Name fields
first_name:textbox:required|string|max:50
last_name:textbox:required|string|max:50
full_name:textbox:required|string|max:100

# Unique fields
email:textbox:required|email|unique:users,email
username:textbox:required|string|min:3|max:20|unique:users,username
slug:textbox:required|string|max:100|unique:posts,slug

# Numeric text fields
phone:textbox:nullable|string|max:20
zip_code:textbox:nullable|string|max:10
order_number:textbox:required|string|max:50|unique:orders,order_number

# URL/Link fields
website:textbox:nullable|url|max:255
linkedin:textbox:nullable|url|max:255

# Code/ID fields
sku:textbox:required|string|max:50|unique:products,sku
product_code:textbox:required|string|max:20|unique:products,product_code
```

#### Textarea Fields
```bash
# Short descriptions
description:textarea:nullable|string|min:10|max:500
summary:textarea:nullable|string|max:300

# Long content
content:textarea:required|string|min:50
bio:textarea:nullable|string|max:1000
address:textarea:nullable|string|max:500

# Instructions/Notes
instructions:textarea:nullable|string|max:2000
notes:textarea:nullable|string|max:1000
comments:textarea:nullable|string|max:500
```

#### Select Fields (Boolean)
```bash
# Status fields
is_active:select:required
is_published:select:required
is_featured:select:required
is_verified:select:required

# Permission fields
can_edit:select:required
can_delete:select:required
has_access:select:required

# Settings
email_notifications:select:required
sms_notifications:select:required
```

#### Checkbox Fields (Single Boolean)
```bash
# Feature flags
is_featured:checkbox:required
is_premium:checkbox:required
is_highlighted:checkbox:required

# Agreements
accept_terms:checkbox:required
accept_privacy:checkbox:required
subscribe_newsletter:checkbox:nullable

# Settings
enable_notifications:checkbox:required
show_profile:checkbox:required
allow_comments:checkbox:required
```

#### Checkboxgroup Fields (Multiple Selection)
```bash
# Skills/Technologies
skills:checkboxgroup:nullable:PHP|JavaScript|Python|Java|React|Vue|Angular
technologies:checkboxgroup:nullable:Laravel|Django|Express|Spring|Rails

# Features/Amenities
features:checkboxgroup:nullable:WiFi|Parking|Pool|Gym|Restaurant|Spa
amenities:checkboxgroup:nullable:AC|Heating|Kitchen|Balcony|Garden

# Categories/Tags
tags:checkboxgroup:nullable:Technology|Business|Health|Education|Entertainment
categories:checkboxgroup:nullable:News|Sports|Politics|Science|Arts

# Interests/Hobbies
interests:checkboxgroup:nullable:Reading|Sports|Music|Travel|Cooking|Gaming
hobbies:checkboxgroup:nullable:Photography|Painting|Dancing|Hiking|Cycling

# Services/Products
services:checkboxgroup:nullable:Consulting|Development|Design|Marketing|Support
products:checkboxgroup:nullable:Software|Hardware|Books|Courses|Templates
```

#### Multiselect Fields (Dropdown Multiple Selection)
```bash
# Basic categories
categories:multiselect:nullable|array:Technology|Business|Design|Marketing|Finance
tags:multiselect:nullable|array:New|Featured|Popular|Limited|Sale
regions:multiselect:nullable|array:North|South|East|West|Central

# Searchable options
skills:multiselect:nullable|array|searchable:PHP|JavaScript|Python|Java|React|Vue
technologies:multiselect:nullable|array|searchable:Laravel|Django|Express|Spring
languages:multiselect:nullable|array|searchable:English|Spanish|French|German

# Service/Product features
features:multiselect:nullable|array|searchable:WiFi|Parking|Pool|Gym|Restaurant
amenities:multiselect:nullable|array:AC|Heating|Kitchen|Balcony|Garden
services:multiselect:nullable|array|searchable:Consulting|Development|Design

# Interest areas
interests:multiselect:nullable|array|searchable:Reading|Sports|Music|Travel
hobbies:multiselect:nullable|array:Photography|Painting|Dancing|Hiking
```

#### DatePicker Fields (Date Selection)
```bash
# Event dates
start_date:datepicker:nullable|date
end_date:datepicker:nullable|date|after:start_date
event_date:datepicker:required|date|after:today

# Personal dates
birth_date:datepicker:nullable|date|before:today
hire_date:datepicker:nullable|date
retirement_date:datepicker:nullable|date|after:hire_date

# Project dates
project_start:datepicker:nullable|date
project_end:datepicker:nullable|date|after:project_start
deadline:datepicker:required|date|after:today

# Business dates
contract_start:datepicker:nullable|date
contract_end:datepicker:nullable|date|after:contract_start
expiry_date:datepicker:nullable|date|after:today

# Booking dates
checkin_date:datepicker:required|date|after_or_equal:today
checkout_date:datepicker:required|date|after:checkin_date
booking_date:datepicker:nullable|date
```

#### TimePicker Fields (Time Selection)
```bash
# Event times
start_time:timepicker:nullable|date_format:H:i
end_time:timepicker:nullable|date_format:H:i
event_time:timepicker:required|date_format:H:i

# Business hours
open_time:timepicker:nullable|date_format:H:i
close_time:timepicker:nullable|date_format:H:i
break_start:timepicker:nullable|date_format:H:i
break_end:timepicker:nullable|date_format:H:i

# Meeting times
meeting_time:timepicker:required|date_format:H:i
reminder_time:timepicker:nullable|date_format:H:i
notification_time:timepicker:nullable|date_format:H:i

# Schedule times
shift_start:timepicker:nullable|date_format:H:i
shift_end:timepicker:nullable|date_format:H:i
lunch_time:timepicker:nullable|date_format:H:i

# Appointment times
appointment_time:timepicker:required|date_format:H:i
follow_up_time:timepicker:nullable|date_format:H:i
created_time:timepicker:nullable|date_format:H:i
```

#### DateRangePicker Fields (Date Range Selection)
```bash
# Event periods
event_period:daterangepicker:nullable|string
conference_dates:daterangepicker:required|string
workshop_duration:daterangepicker:nullable|string

# Booking periods
booking_dates:daterangepicker:required|string
stay_period:daterangepicker:nullable|string
reservation_dates:daterangepicker:required|string

# Project timelines
project_duration:daterangepicker:nullable|string
development_phase:daterangepicker:nullable|string
testing_period:daterangepicker:nullable|string

# Business periods
promotion_period:daterangepicker:nullable|string
sale_duration:daterangepicker:nullable|string
campaign_dates:daterangepicker:required|string

# Leave periods
vacation_dates:daterangepicker:required|string
sick_leave:daterangepicker:nullable|string
holiday_period:daterangepicker:nullable|string
```

#### Number Fields (Numeric Input)
```bash
# Quantities
quantity:number:nullable|integer|min:0
stock:number:nullable|integer|min:0
inventory:number:required|integer|min:0

# Counts
views:number:nullable|integer|min:0
likes:number:nullable|integer|min:0
downloads:number:nullable|integer|min:0

# Ages/Years
age:number:required|integer|min:0|max:120
experience_years:number:nullable|integer|min:0|max:50
established_year:number:nullable|integer|min:1900

# Scores/Ratings
score:number:nullable|integer|min:0|max:100
rating_count:number:nullable|integer|min:0
votes:number:nullable|integer|min:0

# Limits/Capacities
max_capacity:number:nullable|integer|min:1
min_order:number:nullable|integer|min:1
limit_per_user:number:nullable|integer|min:1
```

#### Currency Fields (Money/Price Input)
```bash
# Product Pricing
price:currency:required|numeric|min:0
cost:currency:nullable|numeric|min:0
base_price:currency:required|numeric|min:0
sale_price:currency:nullable|numeric|min:0

# Financial Amounts
budget:currency:required|numeric|min:0|max:999999
total_amount:currency:required|numeric|min:0
tax_amount:currency:nullable|numeric|min:0
discount_amount:currency:nullable|numeric|min:0|max:1000

# Service Pricing
hourly_rate:currency:nullable|numeric|min:0
setup_fee:currency:nullable|numeric|min:0
monthly_fee:currency:required|numeric|min:0

# Transaction Amounts
deposit:currency:nullable|numeric|min:0
refund_amount:currency:nullable|numeric|min:0
penalty_fee:currency:nullable|numeric|min:0

# Salary/Compensation
salary:currency:nullable|numeric|min:0
bonus:currency:nullable|numeric|min:0
commission:currency:nullable|numeric|min:0
```

#### Rich Text Fields (HTML Content)
```bash
# Content Fields
content:richtext:required
body:richtext:required
description:richtext:nullable
summary:richtext:nullable

# Documentation
notes:richtext:nullable
instructions:richtext:nullable
comments:richtext:nullable
remarks:richtext:nullable

# Marketing Content
features:richtext:nullable
benefits:richtext:nullable
specifications:richtext:nullable
terms:richtext:nullable

# Blog/Article Content
introduction:richtext:nullable
conclusion:richtext:nullable
excerpt:richtext:nullable
abstract:richtext:nullable

# Product Information
details:richtext:nullable
warranty:richtext:nullable
usage_guide:richtext:nullable
faq:richtext:nullable
```

#### Phone Fields (International Format)
```bash
# Contact Information
phone:phone:nullable|string|max:20
mobile:phone:required|string|max:20
landline:phone:nullable|string|max:20
fax:phone:nullable|string|max:20

# Business Contacts
office_phone:phone:nullable|string|max:20
home_phone:phone:nullable|string|max:20
work_phone:phone:required|string|max:20
emergency_contact:phone:nullable|string|max:20

# Multiple Phone Numbers
primary_phone:phone:required|string|max:20
secondary_phone:phone:nullable|string|max:20
alternate_phone:phone:nullable|string|max:20
backup_phone:phone:nullable|string|max:20

# Service Numbers
support_phone:phone:nullable|string|max:20
sales_phone:phone:nullable|string|max:20
customer_service:phone:nullable|string|max:20
technical_support:phone:nullable|string|max:20

# Personal Contacts
contact_number:phone:required|string|max:20
whatsapp_number:phone:nullable|string|max:20
telegram_number:phone:nullable|string|max:20
viber_number:phone:nullable|string|max:20
```

#### Slider Fields (Percentage/Priority)
```bash
# Priority Levels
priority:slider:nullable|integer|min:0|max:100
importance:slider:required|integer|min:0|max:100
urgency:slider:nullable|integer|min:0|max:100
criticality:slider:nullable|integer|min:0|max:100

# Progress Tracking
progress:slider:nullable|integer|min:0|max:100
completion:slider:required|integer|min:0|max:100
status_percentage:slider:nullable|integer|min:0|max:100
advancement:slider:nullable|integer|min:0|max:100

# Performance Metrics
performance:slider:nullable|integer|min:0|max:100
efficiency:slider:nullable|integer|min:0|max:100
productivity:slider:required|integer|min:0|max:100
quality_score:slider:nullable|integer|min:0|max:100

# Difficulty/Complexity
difficulty:slider:nullable|integer|min:0|max:100
complexity:slider:nullable|integer|min:0|max:100
challenge_level:slider:required|integer|min:0|max:100
skill_requirement:slider:nullable|integer|min:0|max:100

# Rating Systems
rating_percentage:slider:nullable|integer|min:0|max:100
satisfaction:slider:nullable|integer|min:0|max:100
confidence:slider:required|integer|min:0|max:100
recommendation:slider:nullable|integer|min:0|max:100
```

#### Switch Fields (Boolean Toggle)
```bash
# Status Controls
is_enabled:switch:boolean
is_active:switch:boolean
is_available:switch:boolean
is_visible:switch:boolean

# Feature Flags
is_featured:switch:boolean
is_premium:switch:boolean
is_public:switch:boolean
is_private:switch:boolean

# Automation Settings
auto_sync:switch:boolean
auto_backup:switch:boolean
auto_update:switch:boolean
auto_publish:switch:boolean

# Notification Preferences
email_notifications:switch:boolean
sms_notifications:switch:boolean
push_notifications:switch:boolean
marketing_emails:switch:boolean

# Security Options
two_factor_enabled:switch:boolean
password_required:switch:boolean
encryption_enabled:switch:boolean
logging_enabled:switch:boolean

# User Preferences
dark_mode:switch:boolean
show_tutorials:switch:boolean
compact_view:switch:boolean
advanced_mode:switch:boolean
```

#### Rating Fields (Star Rating System)
```bash
# Product/Service Ratings
rating:rating:nullable|integer|min:0|max:5
quality_rating:rating:nullable|integer|min:0|max:5
service_rating:rating:required|integer|min:0|max:5
value_rating:rating:nullable|integer|min:0|max:5

# User Experience Ratings
overall_rating:rating:nullable|integer|min:0|max:5
usability_rating:rating:nullable|integer|min:0|max:5
design_rating:rating:nullable|integer|min:0|max:5
performance_rating:rating:nullable|integer|min:0|max:5

# Content Ratings
content_rating:rating:nullable|integer|min:0|max:5
accuracy_rating:rating:nullable|integer|min:0|max:5
helpfulness_rating:rating:nullable|integer|min:0|max:5
relevance_rating:rating:nullable|integer|min:0|max:5

# Satisfaction Ratings
satisfaction_rating:rating:nullable|integer|min:0|max:5
recommendation_rating:rating:nullable|integer|min:0|max:5
support_rating:rating:nullable|integer|min:0|max:5
communication_rating:rating:nullable|integer|min:0|max:5

# Skill/Performance Ratings
skill_rating:rating:nullable|integer|min:0|max:5
competency_rating:rating:nullable|integer|min:0|max:5
efficiency_rating:rating:nullable|integer|min:0|max:5
professionalism_rating:rating:nullable|integer|min:0|max:5
```

#### Radiobutton Fields
```bash
# Status with custom options
status:radiobutton:required:Draft|Published|Archived
publish_status:radiobutton:required:Yes|No|Not Publish

# Priority levels
priority:radiobutton:required:Low|Medium|High|Critical
importance:radiobutton:required:Low|Normal|High

# Types/Categories
type:radiobutton:required:Physical|Digital|Service
delivery_method:radiobutton:required:Pickup|Delivery|Shipping

# User roles/levels
role:radiobutton:required:Admin|Manager|Employee|Guest
level:radiobutton:required:Beginner|Intermediate|Advanced|Expert

# Yes/No/Maybe options
attendance:radiobutton:required:Yes|No|Maybe
approval:radiobutton:required:Approved|Rejected|Pending

# Size options
size:radiobutton:required:Small|Medium|Large|Extra Large

# Gender options
gender:radiobutton:nullable:Male|Female|Other|Prefer not to say
```

### Common Validation Patterns

#### Required vs Optional
```bash
# Required fields
name:textbox:required|string|max:100
email:textbox:required|email|unique:users,email

# Optional fields
description:textarea:nullable|string|max:500
phone:textbox:nullable|string|max:20
```

#### String Length Validation
```bash
# Short fields (names, titles)
title:textbox:required|string|max:100
name:textbox:required|string|max:50

# Medium fields (descriptions)
description:textarea:nullable|string|min:10|max:500

# Long fields (content)
content:textarea:required|string|min:50
```

#### Unique Validation
```bash
# Simple unique
email:textbox:required|email|unique:users,email
username:textbox:required|string|unique:users,username

# Unique with conditions (for updates)
email:textbox:required|email|unique:users,email,{id}
```

#### Email Validation
```bash
# Primary email (using email field type)
email:email:required|email|unique:users,email
user_email:email:required|email|unique:users,email

# Secondary email (using email field type)
secondary_email:email:nullable|email
contact_email:email:nullable|email
work_email:email:nullable|email

# Email fields (using textbox for backward compatibility)
email:textbox:required|email|unique:users,email
secondary_email:textbox:nullable|email
contact_email:textbox:nullable|email
```

#### Numeric Validation (as string)
```bash
# Phone numbers
phone:textbox:nullable|string|max:20
mobile:textbox:nullable|string|max:15

# Codes
zip_code:textbox:nullable|string|max:10
postal_code:textbox:nullable|string|max:10
```

### Complete Validation Rules Reference

#### Basic Rules
- `required` - Field must be present and not empty
- `nullable` - Field can be null/empty
- `filled` - Field must not be empty when present
- `present` - Field must be present but can be empty

#### Data Type Rules
- `string` - Must be a string
- `integer` - Must be an integer
- `numeric` - Must be numeric (int, float, string numbers)
- `boolean` - Must be true, false, 1, 0, "1", "0"
- `array` - Must be an array
- `json` - Must be valid JSON string

#### String Length Rules
- `min:value` - Minimum length/value
- `max:value` - Maximum length/value
- `between:min,max` - Between min and max length/value
- `size:value` - Exact length/value

#### String Format Rules
- `alpha` - Only alphabetic characters
- `alpha_num` - Only alphanumeric characters
- `alpha_dash` - Only alphanumeric, dashes, underscores
- `regex:pattern` - Must match regular expression

#### Numeric Rules
- `digits:value` - Must be exactly X digits
- `digits_between:min,max` - Must be between min and max digits
- `decimal:min,max` - Must be decimal with min,max decimal places
- `gt:field` - Must be greater than another field
- `gte:field` - Must be greater than or equal to another field
- `lt:field` - Must be less than another field
- `lte:field` - Must be less than or equal to another field

#### Date Rules
- `date` - Must be a valid date
- `date_format:format` - Must match specific date format
- `before:date` - Must be before given date
- `after:date` - Must be after given date
- `before_or_equal:date` - Must be before or equal to date
- `after_or_equal:date` - Must be after or equal to date

#### Email & URL Rules
- `email` - Must be valid email format
- `url` - Must be valid URL format
- `active_url` - Must be active URL (DNS check)
- `ip` - Must be valid IP address
- `ipv4` - Must be valid IPv4 address
- `ipv6` - Must be valid IPv6 address

#### Database Rules
- `unique:table,column` - Must be unique in database table
- `unique:table,column,except,idColumn` - Unique except for specific ID
- `exists:table,column` - Must exist in database table

#### Array Rules
- `in:value1,value2,value3` - Must be one of the given values
- `not_in:value1,value2,value3` - Must not be one of the given values
- `distinct` - Array values must be unique

#### File Rules
- `file` - Must be uploaded file
- `image` - Must be image file
- `mimes:jpg,png,pdf` - Must be one of specified MIME types
- `mimetypes:image/jpeg,image/png` - Must be one of specified MIME types
- `dimensions:min_width=100,min_height=200` - Image dimensions

#### Conditional Rules
- `required_if:field,value` - Required if another field equals value
- `required_unless:field,value` - Required unless another field equals value
- `required_with:field1,field2` - Required if any of the fields are present
- `required_with_all:field1,field2` - Required if all fields are present
- `required_without:field1,field2` - Required if any of the fields are missing
- `required_without_all:field1,field2` - Required if all fields are missing

#### Confirmation Rules
- `confirmed` - Must have matching confirmation field (field_confirmation)
- `same:field` - Must be same as another field
- `different:field` - Must be different from another field

## Best Practices

### 1. Naming Conventions
- Use PascalCase for model names: `Category`, `BlogPost`
- Use snake_case for field names: `is_active`, `created_at`
- Use descriptive relationship names: `category`, `author`

### 2. Field Organization
- Put required fields first
- Group related fields together
- Use consistent validation patterns

### 3. Relationships
- Define parent relationships before child relationships
- Use meaningful foreign key names
- Include relationship data in tables when needed

### 4. Icons
- Use appropriate Lucide React icons
- Keep icons consistent with functionality
- Common icons: `Users`, `Settings`, `FileText`, `Package`

## Troubleshooting

### Common Issues

**1. Validation errors with colons**
```bash
# Wrong: max will be truncated
name:textbox:required|max

# Correct: use proper format
name:textbox:required|max:100
```

**2. Missing dependent dropdown data**
```bash
# Ensure parent relationship comes first
--relationships="category:belongsTo:Category:category_id,subcategory:belongsTo:Subcategory:subcategory_id"
```

**3. Filter button not showing**
```bash
# Only select and radiobutton fields can be filtered
--filterable="is_active,status"  # ✅ Works
--filterable="name,description"  # ❌ Won't show filter button
```

## Adding New Field Types

To add a new field type, update:

1. **Field Configuration:** `stubs/crudly/config/field-types.php`
2. **Form Generation:** `stubs/crudly/generators/CrudlyGenerator.php` → `generateFormField()`
3. **Table Rendering:** Add render type if needed
4. **Update this documentation**

## Example Commands for Reference

### Core Application Examples
```bash
# Category CRUD (with all field types)
php artisan make:crudly Category --fields="name:textbox:required|max:100,description:textarea:nullable,is_active:select,is_featured:checkbox,created_date:datepicker:nullable|date,created_time:timepicker:nullable|date_format:H:i" --table-fields="name,is_active,is_featured,created_date" --searchable="name" --filterable="is_active" --icon="Folder"

# Product CRUD (with currency fields)
php artisan make:crudly Product --fields="name:textbox:required|max:100,description:textarea:nullable,price:currency:required|numeric|min:0,cost:currency:nullable|numeric|min:0,status:select:required,is_featured:checkbox" --table-fields="name,price,cost,status" --searchable="name,description,price" --filterable="status,is_featured" --icon="Package" --view="modal"

# Article CRUD (with richtext fields)
php artisan make:crudly Article --fields="title:textbox:required|max:100,excerpt:textarea:nullable,content:richtext:required,status:select:required,is_featured:checkbox" --table-fields="title,status,is_featured" --searchable="title,excerpt,content" --filterable="status,is_featured" --icon="FileText" --view="page"

# Contact CRUD (with phone fields)
php artisan make:crudly Contact --fields="name:textbox:required|max:100,email:textbox:nullable|email,phone:phone:nullable|string|max:20,mobile:phone:nullable|string|max:20,status:select:required,is_verified:checkbox" --table-fields="name,email,phone,status" --searchable="name,email,phone" --filterable="status,is_verified" --icon="Phone" --view="modal"

# Task CRUD (with slider fields)
php artisan make:crudly Task --fields="title:textbox:required|max:100,description:textarea:nullable,priority:slider:nullable|integer|min:0|max:100,progress:slider:nullable|integer|min:0|max:100,status:select:required,is_urgent:checkbox" --table-fields="title,priority,progress,status" --searchable="title,description" --filterable="status,is_urgent" --icon="CheckSquare" --view="modal"

# Preference CRUD (with switch fields)
php artisan make:crudly Preference --fields="name:textbox:required|max:100,description:textarea:nullable,is_enabled:switch:boolean,is_public:switch:boolean,auto_sync:switch:boolean,status:select:required" --table-fields="name,is_enabled,is_public,auto_sync" --searchable="name,description" --filterable="status" --icon="Settings" --view="modal"

# Review CRUD (with rating fields)
php artisan make:crudly Review --fields="title:textbox:required|max:100,comment:textarea:nullable,rating:rating:nullable|integer|min:0|max:5,quality_rating:rating:nullable|integer|min:0|max:5,service_rating:rating:nullable|integer|min:0|max:5,status:select:required,is_verified:checkbox" --table-fields="title,rating,quality_rating,service_rating" --searchable="title,comment" --filterable="status,is_verified,rating,quality_rating" --icon="Star" --view="modal"

# Product CRUD (with media fields)
php artisan make:crudly Product --fields="name:textbox:required|max:100,description:textarea:nullable,image:media:nullable|string|showPreview,thumbnail:media:nullable|string|showPreview,brochure:media:nullable|string,price:currency:required|numeric|min:0,status:select:required,is_featured:checkbox" --table-fields="name,image,thumbnail,brochure,price" --searchable="name,description" --filterable="status,is_featured" --icon="Package" --view="modal"

# Gallery CRUD (with multiple media fields)
php artisan make:crudly Gallery --fields="title:textbox:required|max:100,description:textarea:nullable,images:media:nullable|array|multiple|showPreview,attachments:media:nullable|array|multiple,category:radiobutton:required:Photo|Video|Document,is_public:switch:boolean" --table-fields="title,images,attachments,category" --searchable="title,description" --filterable="category,is_public" --icon="Image" --view="page"

# Post CRUD (with relationships and advanced fields)
php artisan make:crudly Post --fields="title:textbox:required|max:100,content:textarea:required,status:radiobutton:required:Draft|Published|Archived,tags:checkboxgroup:nullable:Technology|Business|Health|Education|Entertainment" --relationships="category:belongsTo:Category:category_id,subcategory:belongsTo:Subcategory:subcategory_id" --table-relationships="category.name,subcategory.name" --table-fields="title,status,tags,category.name,subcategory.name" --searchable="title,content" --filterable="status" --icon="FileText"
```

### Package-based Examples
```bash
# Service CRUD with currency fields in Test package
php artisan make:crudly Service --package=Test --fields="title:textbox:required|max:100,description:textarea:nullable,base_price:currency:required|numeric|min:0,discount_amount:currency:nullable|numeric|min:0,service_type:radiobutton:required:Basic|Premium|Enterprise,is_active:select:required" --table-fields="title,base_price,discount_amount,service_type" --searchable="title,description,base_price" --filterable="service_type,is_active" --icon="Wrench" --view="page"

# BlogPost CRUD with richtext fields in Test package
php artisan make:crudly BlogPost --package=Test --fields="title:textbox:required|max:100,summary:textarea:nullable,body:richtext:required,publish_status:radiobutton:required:Draft|Published|Archived,is_active:select:required" --table-fields="title,publish_status,is_active" --searchable="title,summary,body" --filterable="publish_status,is_active" --icon="Edit" --view="modal"

# Customer CRUD with phone fields in Test package
php artisan make:crudly Customer --package=Test --fields="name:textbox:required|max:100,email:textbox:nullable|email,primary_phone:phone:required|string|max:20,secondary_phone:phone:nullable|string|max:20,customer_type:radiobutton:required:Individual|Business|Corporate,is_active:select:required" --table-fields="name,email,primary_phone,customer_type" --searchable="name,email,primary_phone" --filterable="customer_type,is_active" --icon="Users" --view="page"

# Project CRUD with slider fields in Test package
php artisan make:crudly Project --package=Test --fields="name:textbox:required|max:100,description:textarea:nullable,completion:slider:nullable|integer|min:0|max:100,difficulty:slider:required|integer|min:0|max:100,project_type:radiobutton:required:Simple|Medium|Complex,is_active:select:required" --table-fields="name,completion,difficulty,project_type" --searchable="name,description" --filterable="project_type,is_active" --icon="FolderOpen" --view="page"

# Feature CRUD with switch fields in Test package
php artisan make:crudly Feature --package=Test --fields="name:textbox:required|max:100,description:textarea:nullable,is_active:switch:boolean,is_premium:switch:boolean,auto_enable:switch:boolean,feature_type:radiobutton:required:Basic|Advanced|Premium" --table-fields="name,is_active,is_premium,feature_type" --searchable="name,description" --filterable="feature_type" --icon="Zap" --view="page"

# Feedback CRUD with rating fields in Test package
php artisan make:crudly Feedback --package=Test --fields="subject:textbox:required|max:100,message:textarea:nullable,overall_rating:rating:required|integer|min:0|max:5,usability_rating:rating:nullable|integer|min:0|max:5,support_rating:rating:nullable|integer|min:0|max:5,feedback_type:radiobutton:required:Bug|Feature|General,is_public:switch:boolean" --table-fields="subject,overall_rating,usability_rating,feedback_type" --searchable="subject,message" --filterable="feedback_type,is_public,overall_rating,usability_rating" --icon="MessageSquare" --view="page"

# Product CRUD with media fields in Test package
php artisan make:crudly Product --package=Test --fields="name:textbox:required|max:100,description:textarea:nullable,image:media:nullable|string|showPreview,thumbnail:media:nullable|string|showPreview,documents:media:nullable|array|multiple,price:currency:required|numeric|min:0,status:select:required" --table-fields="name,image,thumbnail,documents,price" --searchable="name,description" --filterable="status" --icon="Package" --view="modal"

# Gallery CRUD with multiple media fields in Test package
php artisan make:crudly Gallery --package=Test --fields="title:textbox:required|max:100,description:textarea:nullable,featured_image:media:nullable|string|showPreview,gallery_photos:media:nullable|array|multiple|showPreview,attachments:media:nullable|array|multiple,category:radiobutton:required:Photo|Video|Document,is_public:switch:boolean" --table-fields="title,featured_image,gallery_photos,category" --searchable="title,description" --filterable="category,is_public" --icon="Image" --view="page"

# Category CRUD in Blog package
php artisan make:crudly Category --package=Blog --fields="name:textbox:required|max:100,description:textarea:nullable,is_active:select,is_featured:checkbox,created_date:datepicker:nullable|date,created_time:timepicker:nullable|date_format:H:i,active_period:daterangepicker:nullable|string,sort_order:number:nullable|integer|min:0" --table-fields="name,is_active,is_featured,created_date,sort_order" --searchable="name" --filterable="is_active" --icon="Folder" --view="modal"

# Post CRUD with relationships in Blog package
php artisan make:crudly Post --package=Blog --fields="title:textbox:required|max:100,content:textarea:required,status:radiobutton:required:Draft|Published|Archived,tags:checkboxgroup:nullable:Technology|Business|Health|Education|Entertainment" --relationships="category:belongsTo:Category:category_id,subcategory:belongsTo:Subcategory:subcategory_id" --table-relationships="category.name,subcategory.name" --table-fields="title,status,tags,category.name,subcategory.name" --searchable="title,content" --filterable="status,tags" --icon="FileText" --view="page"
```

---

## Color Field Example Command

```bash
# TestCategory with color picker
php artisan make:crudly TestCategory --package="Test" --system-setup --system-setup-icon="Tag" --fields="name:textbox:required,color:color:required"

# Product with brand colors
php artisan make:crudly Product --fields="name:textbox:required,brand_color:color:required,theme_color:color:nullable" --searchable="name" --icon="Package"

# Category with color coding
php artisan make:crudly Category --fields="name:textbox:required,description:textarea:nullable,color:color:required" --searchable="name" --icon="Folder"
```

---

## Recent Updates

### Version 1.4.0 (January 2025)
- ✅ **TagsInput Field Type**: Added `tagsinput` field type with multi-tag support
- ✅ **Interactive Tag Input**: Enter key support, autocomplete dropdown, custom tags
- ✅ **Badge Display**: Shows tags as badges in tables/grid (first 3 + counter)
- ✅ **Keyboard Navigation**: Enter, Escape, Backspace key support
- ✅ **All Context Support**: Works in Core, Package, and System Setup CRUDs
- ✅ **Import Fixes**: Fixed duplicate imports and missing Badge component

### Version 1.3.0 (January 2025)
- ✅ **DateTime Field Types**: Added `datetime` and `datetimerange` field types
- ✅ **DateTimeRangePicker Component**: Interactive datetime picker with single/range modes
- ✅ **Timezone Support**: Proper timezone conversion and display
- ✅ **Modal Scroll Fix**: Fixed mouse wheel scrolling in modals with datetime pickers
- ✅ **Table Formatting**: Uses `formatDateTime()` helper for proper display
- ✅ **Time Intervals**: 15-minute time selection intervals
- ✅ **All Context Support**: Works in Core, Package, and System Setup CRUDs

### Version 1.2.0 (January 2025)
- ✅ **Color Field Type**: Added dedicated `color` field type with HTML color picker
- ✅ **Visual Color Display**: Color swatch with hex code in tables and grid views
- ✅ **Hex Validation**: Proper regex validation for hex color format
- ✅ **System Setup Support**: Color picker works in system setup modals
- ✅ **Default Colors**: Sensible default color values

### Version 1.1.0 (January 2025)
- ✅ **Dynamic Model Options**: Added support for `@Model.field` syntax in select, radiobutton, checkboxgroup, and multiselect fields
- ✅ **Smart Field Casting**: Automatic integer/array casting based on field type and options
- ✅ **Enhanced Table Display**: Dynamic model names shown instead of IDs in tables and grid views
- ✅ **Improved Validation**: Correct validation rules for dynamic model fields
- ✅ **Package Support**: Dynamic model options work in both core and package contexts
- ✅ **Seeder Integration**: Proper model ID usage in seeders with fallbacks
- ✅ **Filter Compatibility**: Dynamic model fields work seamlessly with filtering system

---

**Last Updated:** January 2025
**Version:** 1.4.0