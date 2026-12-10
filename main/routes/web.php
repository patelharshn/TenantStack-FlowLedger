<?php



use App\Http\Controllers\ContactController;
use App\Http\Controllers\NewsletterController;
use App\Http\Controllers\PlanController;
use App\Http\Controllers\StripeController;
use App\Http\Controllers\StripeSettingsController;
use App\Http\Controllers\PaypalController;
use App\Http\Controllers\PaypalSettingsController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\CouponController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\ItemController;
use App\Http\Controllers\TaxController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\QuoteController;
use App\Http\Controllers\RecurringInvoiceController;
use App\Http\Controllers\PublicInvoiceController;
use App\Http\Controllers\BankTransferPaymentController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\TaskListController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\LabelController;
use App\Http\Controllers\TaskCommentController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\SettingController;
use App\Http\Controllers\EmailTemplateController;
use App\Http\Controllers\TranslationController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\HomeController;
use Inertia\Inertia;


Route::middleware(['auth', 'verified', 'account.enabled', 'plan.active'])->group(function () {
    // Route::get('/dashboard', function () {
    //     return Inertia::render('dashboard');
    // })->name('dashboard');

    Route::get('dashboard', [HomeController::class, 'Dashboard'])->name('dashboard');

    // Profile management routes
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::post('/user/theme-mode', [ProfileController::class, 'updateThemeMode'])->name('user.theme-mode');
    Route::post('/user/language', [ProfileController::class, 'updateLang'])->name('languages.change');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Resource management routes
    Route::resource('users', UserController::class);
    Route::patch('users/{user}/change-password', [UserController::class, 'changePassword'])->name('users.change-password');
    Route::patch('users/{user}/toggle-status', [UserController::class, 'toggleStatus'])->name('users.toggle-status');
    Route::post('users/{user}/impersonate', [UserController::class, 'impersonate'])->name('users.impersonate');
    Route::post('users/leave-impersonation', [UserController::class, 'leaveImpersonation'])->name('users.leave-impersonation');
    Route::get('users/login/history', [UserController::class, 'loginHistory'])->name('users.login-history');



    Route::resource('roles', RoleController::class);

    // Task manager routes (projects, task lists, tasks, labels, comments)
    Route::resource('projects', ProjectController::class)->except(['create', 'edit']);
    Route::patch('projects/{project}/archive', [ProjectController::class, 'archive'])->name('projects.archive');
    Route::post('projects/{project}/members', [ProjectController::class, 'members'])->name('projects.members');

    Route::post('task-lists/reorder', [TaskListController::class, 'reorder'])->name('task-lists.reorder');
    Route::resource('task-lists', TaskListController::class)->only(['store', 'update', 'destroy']);

    Route::post('tasks/reorder', [TaskController::class, 'reorder'])->name('tasks.reorder');
    Route::resource('tasks', TaskController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::post('tasks/{task}/move', [TaskController::class, 'move'])->name('tasks.move');
    Route::patch('tasks/{task}/toggle-complete', [TaskController::class, 'toggleComplete'])->name('tasks.toggle-complete');
    Route::patch('tasks/{task}/assign', [TaskController::class, 'assign'])->name('tasks.assign');
    Route::post('tasks/{task}/attachments', [TaskController::class, 'storeAttachment'])->name('tasks.attachments.store');
    Route::delete('task-attachments/{attachment}', [TaskController::class, 'destroyAttachment'])->name('tasks.attachments.destroy');

    Route::resource('labels', LabelController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::resource('task-comments', TaskCommentController::class)->only(['store', 'update', 'destroy']);





    // Subscription routes (plans, coupons, orders, bank transfer)
    Route::resource('plans', PlanController::class);
    Route::get('plans/{plan}/subscribe', [PlanController::class, 'subscribe'])->name('plans.subscribe');
    Route::post('plans/{plan}/start-trial', [PlanController::class, 'startTrial'])->name('plans.start-trial');
    Route::post('plans/apply-coupon', [PlanController::class, 'applyCoupon'])->name('plans.apply-coupon');
    Route::post('plans/{plan}/assign-free', [PlanController::class, 'assignFreePlan'])->name('plans.assign-free');
    Route::resource('coupons', CouponController::class);
    Route::resource('orders', OrderController::class)->only(['index', 'show']);
    Route::get('orders/{order}/receipt', [OrderController::class, 'receipt'])->name('orders.receipt');

    Route::post('settings/bank-transfer', [SettingController::class, 'updateBankTransferSettings'])->name('settings.bank-transfer.update');

    // Bank Transfer Payment routes
    Route::post('bank-transfer', [BankTransferPaymentController::class, 'store'])->name('payment.bank-transfer.store');
    Route::get('bank-transfer', [BankTransferPaymentController::class, 'index'])->name('bank-transfer.index');
    Route::post('bank-transfer/update/{id}', [BankTransferPaymentController::class, 'update'])->name('bank-transfer.update');
    Route::post('bank-transfer/{payment}/reject', [BankTransferPaymentController::class, 'reject'])->name('bank-transfer.reject');
    Route::delete('bank-transfer/{payment}', [BankTransferPaymentController::class, 'destroy'])->name('bank-transfer.destroy');

    // Settings management routes
    Route::get('settings', [SettingController::class, 'index'])->name('settings.index');
    Route::post('settings/brand', [SettingController::class, 'updateBrandSettings'])->name('settings.brand.update');
    Route::post('settings/system', [SettingController::class, 'updateSystemSettings'])->name('settings.system.update');
    Route::post('settings/currency', [SettingController::class, 'updateCurrencySettings'])->name('settings.currency.update');
    Route::post('settings/invoice', [SettingController::class, 'updateInvoiceSettings'])->name('settings.invoice.update');
    Route::post('settings/seo', [SettingController::class, 'updateSeoSettings'])->name('settings.seo.update');
    Route::post('settings/storage', [SettingController::class, 'updateStorageSettings'])->name('settings.storage.update');
    Route::post('settings/email', [SettingController::class, 'updateEmailSettings'])->name('settings.email.update');
    Route::post('settings/email/test', [SettingController::class, 'testEmail'])->name('settings.email.test');
    Route::post('email-notification-settings-save', [SettingController::class, 'mailNotificationStore'])->name('email.notification.setting.store');

    // Email template routes
    Route::get('email-templates', [EmailTemplateController::class, 'index'])->name('email-templates.index');
    Route::get('email-templates/{emailTemplate}/edit', [EmailTemplateController::class, 'edit'])->name('email-templates.edit');
    Route::get('email-templates/{emailTemplate}/language/{lang}', [EmailTemplateController::class, 'getLanguageContent'])->name('email-templates.language-content');
    Route::put('email-templates/{emailTemplate}', [EmailTemplateController::class, 'update'])->name('email-templates.update');
    Route::put('email-templates/{emailTemplate}/update-meta', [EmailTemplateController::class, 'updateMeta'])->name('email-templates.update-meta');
    Route::post('settings/cache/clear', [SettingController::class, 'clearCache'])->name('settings.cache.clear');
    Route::post('settings/optimize', [SettingController::class, 'optimizeSite'])->name('settings.optimize');
    Route::post('settings/cookie', [SettingController::class, 'updateCookieSettings'])->name('settings.cookie.update');
    Route::get('settings/cookie/download', [SettingController::class, 'downloadCookieData'])->name('settings.cookie.download');
    Route::get('landing-page-settings', [SettingController::class, 'landingPageSettings'])->name('landing-page.settings');
    Route::post('settings/landing-page', [SettingController::class, 'updateLandingPageSettings'])->name('settings.landing-page.update');
    Route::get('newsletters', [NewsletterController::class, 'index'])->name('newsletters.index');
    Route::delete('newsletters/{newsletter}', [NewsletterController::class, 'destroy'])->name('newsletters.destroy');
    Route::get('contacts', [ContactController::class, 'index'])->name('contacts.index');
    Route::delete('contacts/{contact}', [ContactController::class, 'destroy'])->name('contacts.destroy');

    // Language management routes
    Route::get('/languages/manage', [TranslationController::class, 'manage'])->name('languages.manage');
    Route::post('/languages/{locale}/update', [TranslationController::class, 'updateTranslations'])->name('languages.update');
    Route::get('/languages/{locale}/package/{packageName}', [TranslationController::class, 'getPackageTranslations'])->name('languages.package.translations');
    Route::post('/languages/{locale}/package/{packageName}/update', [TranslationController::class, 'updatePackageTranslations'])->name('languages.package.update');
    Route::post('/languages/create', [TranslationController::class, 'createLanguage'])->name('languages.create');
    Route::delete('/languages/{languageCode}', [TranslationController::class, 'deleteLanguage'])->name('languages.delete');
    Route::patch('/languages/{languageCode}/toggle', [TranslationController::class, 'toggleLanguageStatus'])->name('languages.toggle');


    // Media Library API routes
    Route::get('media-library', [MediaController::class, 'page'])->name('media-library');
    Route::get('media', [MediaController::class, 'index'])->name('media.index');
    Route::post('media/batch', [MediaController::class, 'batchStore'])->name('media.batch');
    Route::get('media/{id}/download', [MediaController::class, 'download'])->name('media.download');
    Route::delete('media/{id}', [MediaController::class, 'destroy'])->name('media.destroy');
    Route::post('media/directories', [MediaController::class, 'createDirectory'])->name('media.directories.create');
    Route::patch('media/{id}/directory', [MediaController::class, 'updateMediaDirectory'])->name('media.directory.update');

    // Invoicing routes (clients, items, taxes, invoices, quotes, recurring invoices)
    Route::resource('clients', ClientController::class)->except(['create', 'show', 'edit']);
    Route::resource('items', ItemController::class)->except(['create', 'show', 'edit']);
    Route::resource('taxes', TaxController::class)->except(['create', 'show', 'edit']);

    Route::resource('invoices', InvoiceController::class);
    Route::post('invoices/{invoice}/send', [InvoiceController::class, 'send'])->name('invoices.send');
    Route::post('invoices/{invoice}/mark-sent', [InvoiceController::class, 'markSent'])->name('invoices.mark-sent');
    Route::post('invoices/{invoice}/duplicate', [InvoiceController::class, 'duplicate'])->name('invoices.duplicate');
    Route::get('invoices/{invoice}/download', [InvoiceController::class, 'download'])->name('invoices.download');
    Route::post('invoices/{invoice}/record-payment', [InvoiceController::class, 'recordPayment'])->name('invoices.record-payment');
    Route::post('invoices/{invoice}/cancel', [InvoiceController::class, 'cancel'])->name('invoices.cancel');

    Route::resource('quotes', QuoteController::class)->parameters(['quotes' => 'invoice']);
    Route::post('quotes/{invoice}/send', [QuoteController::class, 'send'])->name('quotes.send');
    Route::post('quotes/{invoice}/mark-sent', [QuoteController::class, 'markSent'])->name('quotes.mark-sent');
    Route::post('quotes/{invoice}/duplicate', [QuoteController::class, 'duplicate'])->name('quotes.duplicate');
    Route::get('quotes/{invoice}/download', [QuoteController::class, 'download'])->name('quotes.download');
    Route::post('quotes/{invoice}/convert', [QuoteController::class, 'convert'])->name('quotes.convert');
    Route::patch('quotes/{invoice}/status', [QuoteController::class, 'updateStatus'])->name('quotes.status');

    Route::resource('recurring-invoices', RecurringInvoiceController::class)->except(['create', 'show', 'edit']);
    Route::patch('recurring-invoices/{recurring_invoice}/toggle-status', [RecurringInvoiceController::class, 'toggleStatus'])->name('recurring-invoices.toggle-status');

    // Stripe routes
    Route::prefix('stripe')->group(function () {
        Route::post('settings', [StripeSettingsController::class, 'update'])->name('stripe.settings.update');
        Route::post('/plan/company/payment', [StripeController::class, 'planPayWithStripe'])->name('payment.stripe.store');
        Route::get('/plan/company/status', [StripeController::class, 'planGetStripeStatus'])->name('payment.stripe.status');
    });

    // PayPal routes
    Route::prefix('paypal')->name('paypal.')->group(function () {
        Route::post('settings', [PaypalSettingsController::class, 'update'])->name('settings.update');
        Route::post('plan/payment', [PaypalController::class, 'planPayWithPaypal'])->name('plan.store');
        Route::get('plan/status/{plan_id}', [PaypalController::class, 'planGetPaypalStatus'])->name('plan.status');
    });
});

// Public SaaS landing page
Route::get('/', [HomeController::class, 'landing'])->name('home');

Route::get('/translations/{locale}', [TranslationController::class, 'getTranslations'])->name('languages.translations');
Route::post('/cookie-consent-log', [SettingController::class, 'logCookieConsent'])->name('cookie.consent.log');
Route::post('/newsletter', [NewsletterController::class, 'store'])->name('newsletter.store');
Route::post('/contact', [ContactController::class, 'store'])->name('contact.store');

// Public invoice share and payment links (token based, throttled)
Route::middleware('throttle:60,1')->group(function () {
    Route::get('/invoice/{token}', [PublicInvoiceController::class, 'show'])->name('invoice.public');
    Route::post('/invoice/{token}/accept', [PublicInvoiceController::class, 'accept'])->name('invoice.public.accept');
    Route::post('/invoice/{token}/decline', [PublicInvoiceController::class, 'decline'])->name('invoice.public.decline');
    Route::get('/pay/{token}', [PublicInvoiceController::class, 'pay'])->name('pay.show');
    Route::post('/pay/{token}/stripe', [PublicInvoiceController::class, 'stripe'])->name('pay.stripe');
    Route::post('/pay/{token}/paypal', [PublicInvoiceController::class, 'paypal'])->name('pay.paypal');
    Route::get('/pay/{token}/status', [PublicInvoiceController::class, 'status'])->name('pay.status');
});

require __DIR__.'/installer.php';
require __DIR__.'/updater.php';
require __DIR__.'/auth.php';
