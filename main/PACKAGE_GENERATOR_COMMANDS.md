# New Package Generator Command
```bash
php artisan package:make Test
```

# Package Seeder Run Command

```bash
# for all packages seeder run
php artisan package:seed
# for single package seeder run
php artisan package:Test
```

# Package Generator Commands

This document contains all available commands for the `make:package` artisan command.

## Syntax
```bash
php artisan make:package {type} {name} {package} {--m}
```

- `{type}` - Component type to create
- `{name}` - Name of the component
- `{package}` - Package name
- `{--m}` - Optional flag to create migration (only for models)

## Available Commands

### Controllers
```bash
php artisan make:package controller UserController Test
php artisan make:package controller ProductController Ecommerce
php artisan make:package controller OrderController Sales
```

### Models
```bash
# Model with migration
php artisan make:package model User Test --m
php artisan make:package model Product Ecommerce --m

# Model without migration
php artisan make:package model User Test
php artisan make:package model Category Ecommerce
```

### Migrations
```bash
php artisan make:package migration create_users_table Test
php artisan make:package migration create_products_table Ecommerce
php artisan make:package migration add_status_to_orders_table Sales
```

### Middleware
```bash
php artisan make:package middleware AuthMiddleware Test
php artisan make:package middleware RoleMiddleware UserManagement
php artisan make:package middleware ApiKeyMiddleware ApiModule
```

### Events & Listeners
```bash
# Events
php artisan make:package event UserRegistered Test
php artisan make:package event OrderPlaced Ecommerce
php artisan make:package event PaymentProcessed Sales

# Listeners
php artisan make:package listener SendWelcomeEmail Test
php artisan make:package listener UpdateInventory Ecommerce
php artisan make:package listener GenerateInvoice Sales
```

### Service Providers
```bash
php artisan make:package provider TestServiceProvider Test
php artisan make:package provider EcommerceServiceProvider Ecommerce
php artisan make:package provider PaymentServiceProvider Payment
```

### Database Seeders
```bash
php artisan make:package seeder User Test
php artisan make:package seeder Product Ecommerce
php artisan make:package seeder Permission UserManagement
```

### HTTP Requests
```bash
php artisan make:package request StoreUserRequest Test
php artisan make:package request UpdateProductRequest Ecommerce
php artisan make:package request ProcessPaymentRequest Payment
```

### Traits
```bash
php artisan make:package trait Searchable Test
php artisan make:package trait Sluggable Ecommerce
php artisan make:package trait Auditable Admin
```

### Helper Classes
```bash
php artisan make:package helper PaymentHelper Test
php artisan make:package helper ImageHelper Media
php artisan make:package helper CurrencyHelper Ecommerce
```

## Complete CRUD Example
```bash
# Create a complete product management system
php artisan make:package model Product Ecommerce --m
php artisan make:package controller ProductController Ecommerce
php artisan make:package request StoreProductRequest Ecommerce
php artisan make:package request UpdateProductRequest Ecommerce
php artisan make:package trait Searchable Ecommerce
php artisan make:package helper ProductHelper Ecommerce
```

## Notes
- Ensure stub files exist in `stubs/react-package-stubs/` directory
- Package names are automatically converted to kebab-case for directory structure
- Model names are automatically pluralized for migration names
- All components are created with proper namespacing
- Controllers include Inertia.js support for React frontend