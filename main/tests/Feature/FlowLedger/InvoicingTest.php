<?php

namespace Tests\Feature\FlowLedger;

use App\Models\Client;
use App\Models\Invoice;
use App\Models\Item;
use App\Models\Plan;
use App\Models\Tax;
use App\Models\User;
use App\Services\InvoiceCalculator;
use App\Services\InvoiceService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class InvoicingTest extends TestCase
{
    use RefreshDatabase;

    private User $company;
    private User $otherCompany;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(DatabaseSeeder::class);

        $plan = Plan::create([
            'name' => 'Test Plan',
            'number_of_users' => -1,
            'storage_limit' => 0,
            'status' => true,
            'free_plan' => true,
            'package_price_yearly' => 0,
            'package_price_monthly' => 0,
        ]);

        $this->company = User::where('email', 'company@example.com')->first();
        $this->company->active_plan = $plan->id;
        $this->company->save();

        $this->otherCompany = $this->makeCompany('other@example.com', $plan);
    }

    private function makeCompany(string $email, Plan $plan): User
    {
        $superAdmin = User::where('type', 'superadmin')->first();
        $user = User::create([
            'name' => 'Other',
            'email' => $email,
            'email_verified_at' => now(),
            'password' => Hash::make('1234'),
            'type' => 'company',
            'lang' => 'en',
            'creator_id' => $superAdmin->id,
            'created_by' => $superAdmin->id,
            'active_plan' => $plan->id,
        ]);
        User::CompanySetting($user->id);
        User::MakeRole($user->id);
        $user->assignRole(Role::findByName('company'));

        return $user->refresh();
    }

    private function makeClient(User $owner, string $name = 'Acme'): Client
    {
        return Client::create([
            'name' => $name,
            'email' => 'client@example.com',
            'status' => true,
            'creator_id' => $owner->id,
            'created_by' => $owner->id,
        ]);
    }

    private function payload(Client $client, array $overrides = []): array
    {
        return array_merge([
            'client_id' => $client->id,
            'issue_date' => '2026-12-06',
            'due_date' => '2026-12-20',
            'discount_type' => 'fixed',
            'discount_value' => 0,
            'items' => [
                ['description' => 'Design', 'qty' => 2, 'price' => 100, 'tax_id' => null],
            ],
        ], $overrides);
    }

    private function makeInvoice(User $owner, Client $client, array $data = [], ?array $items = null): Invoice
    {
        return InvoiceService::save(null, array_merge([
            'type' => 'invoice',
            'client_id' => $client->id,
            'issue_date' => '2026-12-06',
            'due_date' => '2026-12-20',
        ], $data), $items ?? [['description' => 'Work', 'qty' => 1, 'price' => 100]], $owner->id, $owner->id);
    }

    public function test_calculator_handles_tax_discount_and_rounding(): void
    {
        $result = InvoiceCalculator::calculate([
            ['qty' => 3, 'price' => 33.33, 'tax_rate' => 10],
            ['qty' => 1, 'price' => 50, 'tax_rate' => 0],
        ], 'percent', 10);

        $this->assertSame(149.99, $result['subtotal']);
        $this->assertSame(15.0, $result['discount']);
        $this->assertSame(9.0, $result['tax_total']);
        $this->assertSame(143.99, $result['total']);

        $fixed = InvoiceCalculator::calculate([['qty' => 1, 'price' => 20, 'tax_rate' => 0]], 'fixed', 500);
        $this->assertSame(20.0, $fixed['discount']);
        $this->assertSame(0.0, $fixed['total']);
    }

    public function test_invoice_is_created_with_server_side_totals_and_unique_numbers(): void
    {
        $client = $this->makeClient($this->company);
        $tax = Tax::create(['name' => 'VAT', 'rate' => 10, 'type' => 'percent', 'created_by' => $this->company->id]);

        $payload = $this->payload($client);
        $payload['items'][0]['tax_id'] = $tax->id;

        $this->actingAs($this->company)->post(route('invoices.store'), $payload)->assertRedirect();
        $this->actingAs($this->company)->post(route('invoices.store'), $payload)->assertRedirect();

        $invoices = Invoice::where('created_by', $this->company->id)->orderBy('id')->get();
        $this->assertCount(2, $invoices);
        $this->assertSame('INV-0001', $invoices[0]->number);
        $this->assertSame('INV-0002', $invoices[1]->number);
        $this->assertEquals(200.00, (float) $invoices[0]->subtotal);
        $this->assertEquals(20.00, (float) $invoices[0]->tax_total);
        $this->assertEquals(220.00, (float) $invoices[0]->total);
        $this->assertSame('draft', $invoices[0]->status);
    }

    public function test_due_date_must_not_be_before_issue_date(): void
    {
        $client = $this->makeClient($this->company);

        $this->actingAs($this->company)
            ->post(route('invoices.store'), $this->payload($client, ['due_date' => '2026-12-01']))
            ->assertSessionHasErrors('due_date');

        $this->assertSame(0, Invoice::count());
    }

    public function test_tenant_isolation_between_companies(): void
    {
        $client = $this->makeClient($this->company);
        $invoice = $this->makeInvoice($this->company, $client);

        $this->actingAs($this->otherCompany)->get(route('invoices.show', $invoice->id))
            ->assertRedirect(route('invoices.index'));
        $this->actingAs($this->otherCompany)->delete(route('invoices.destroy', $invoice->id))
            ->assertRedirect(route('invoices.index'));
        $this->assertNotNull(Invoice::find($invoice->id));

        $this->actingAs($this->otherCompany)->delete(route('clients.destroy', $client->id));
        $this->assertNotNull(Client::find($client->id));

        $this->actingAs($this->otherCompany)->post(route('invoices.store'), $this->payload($client))
            ->assertSessionHasErrors('client_id');
    }

    public function test_staff_without_permission_is_denied(): void
    {
        $staff = User::create([
            'name' => 'Staff',
            'email' => 'staff@example.com',
            'email_verified_at' => now(),
            'password' => Hash::make('1234'),
            'type' => 'staff',
            'lang' => 'en',
            'creator_id' => $this->company->id,
            'created_by' => $this->company->id,
        ]);
        $staff->assignRole(Role::where('name', 'staff')->where('created_by', $this->company->id)->first());
        $staff->refresh();

        $client = $this->makeClient($this->company);

        $this->actingAs($staff)->post(route('clients.store'), ['name' => 'Nope'])
            ->assertRedirect(route('clients.index'));
        $this->assertSame(1, Client::count());

        $this->actingAs($staff)->post(route('invoices.store'), $this->payload($client));
        $this->assertSame(0, Invoice::count());
    }

    public function test_sent_invoices_are_locked_and_payments_are_capped(): void
    {
        $client = $this->makeClient($this->company);
        $invoice = $this->makeInvoice($this->company, $client);

        $this->actingAs($this->company)->post(route('invoices.mark-sent', $invoice->id));
        $invoice->refresh();
        $this->assertSame('sent', $invoice->status);

        // Locked: edit is refused
        $this->actingAs($this->company)
            ->put(route('invoices.update', $invoice->id), $this->payload($client, ['items' => [['description' => 'Changed', 'qty' => 1, 'price' => 999]]]))
            ->assertRedirect(route('invoices.show', $invoice->id));
        $this->assertEquals(100.00, (float) $invoice->fresh()->total);

        // Partial payment
        $this->actingAs($this->company)->post(route('invoices.record-payment', $invoice->id), ['method' => 'cash', 'amount' => 40]);
        $invoice->refresh();
        $this->assertSame('partial', $invoice->status);
        $this->assertEquals(40.00, (float) $invoice->paid_total);

        // Overpayment is rejected
        $this->actingAs($this->company)->post(route('invoices.record-payment', $invoice->id), ['method' => 'cash', 'amount' => 61]);
        $this->assertEquals(40.00, (float) $invoice->fresh()->paid_total);

        // Cancel is refused once payments exist
        $this->actingAs($this->company)->post(route('invoices.cancel', $invoice->id));
        $this->assertSame('partial', $invoice->fresh()->status);

        // Final payment closes it and a second payment is rejected
        $this->actingAs($this->company)->post(route('invoices.record-payment', $invoice->id), ['method' => 'bank', 'amount' => 60]);
        $this->assertSame('paid', $invoice->fresh()->status);

        $this->actingAs($this->company)->post(route('invoices.record-payment', $invoice->id), ['method' => 'cash', 'amount' => 1]);
        $this->assertEquals(100.00, (float) $invoice->fresh()->paid_total);
        $this->assertSame(2, $invoice->payments()->count());
    }

    public function test_draft_invoice_cannot_receive_payments(): void
    {
        $client = $this->makeClient($this->company);
        $invoice = $this->makeInvoice($this->company, $client);

        $this->actingAs($this->company)->post(route('invoices.record-payment', $invoice->id), ['method' => 'cash', 'amount' => 10]);

        $this->assertSame(0, $invoice->payments()->count());
    }

    public function test_quote_can_only_convert_after_acceptance_and_only_once(): void
    {
        $client = $this->makeClient($this->company);
        $quote = InvoiceService::save(null, [
            'type' => 'quote',
            'client_id' => $client->id,
            'issue_date' => '2026-12-06',
            'due_date' => '2026-12-30',
        ], [['description' => 'Quote work', 'qty' => 1, 'price' => 300]], $this->company->id, $this->company->id);

        $this->assertSame('QUO-0001', $quote->number);

        $this->actingAs($this->company)->post(route('quotes.convert', $quote->id));
        $this->assertSame(0, Invoice::where('type', 'invoice')->count());

        $this->actingAs($this->company)->post(route('quotes.mark-sent', $quote->id));
        $this->actingAs($this->company)->patch(route('quotes.status', $quote->id), ['status' => 'accepted']);
        $this->assertSame('accepted', $quote->fresh()->status);

        $this->actingAs($this->company)->post(route('quotes.convert', $quote->id));
        $invoice = Invoice::where('type', 'invoice')->first();
        $this->assertNotNull($invoice);
        $this->assertEquals($quote->id, $invoice->converted_from);
        $this->assertEquals(300.00, (float) $invoice->total);

        $this->actingAs($this->company)->post(route('quotes.convert', $quote->id));
        $this->assertSame(1, Invoice::where('type', 'invoice')->count());
    }

    public function test_client_tax_and_item_in_use_cannot_be_deleted(): void
    {
        $tax = Tax::create(['name' => 'VAT', 'rate' => 5, 'type' => 'percent', 'created_by' => $this->company->id]);
        $item = Item::create(['name' => 'Widget', 'unit_price' => 10, 'tax_id' => $tax->id, 'created_by' => $this->company->id]);
        $client = $this->makeClient($this->company);

        $this->makeInvoice($this->company, $client, [], [['item_id' => $item->id, 'description' => 'Widget', 'qty' => 1, 'price' => 10, 'tax_id' => $tax->id]]);

        $this->actingAs($this->company)->delete(route('clients.destroy', $client->id));
        $this->actingAs($this->company)->delete(route('taxes.destroy', $tax->id));
        $this->actingAs($this->company)->delete(route('items.destroy', $item->id));

        $this->assertNotNull(Client::find($client->id));
        $this->assertNotNull(Tax::find($tax->id));
        $this->assertNotNull(Item::find($item->id));
    }

    public function test_recurring_generation_creates_invoice_and_advances_schedule(): void
    {
        $client = $this->makeClient($this->company);

        $schedule = \App\Models\RecurringInvoice::create([
            'client_id' => $client->id,
            'template_data' => [
                'due_days' => 10,
                'items' => [['description' => 'Retainer', 'qty' => 1, 'price' => 500]],
            ],
            'frequency' => 'monthly',
            'next_run_date' => now()->toDateString(),
            'end_date' => now()->addMonths(1)->addDay()->toDateString(),
            'auto_send' => false,
            'status' => 'active',
            'creator_id' => $this->company->id,
            'created_by' => $this->company->id,
        ]);

        $this->artisan('invoices:generate-recurring')->assertExitCode(0);

        $invoice = Invoice::where('recurring_id', $schedule->id)->first();
        $this->assertNotNull($invoice);
        $this->assertEquals(500.00, (float) $invoice->total);
        $this->assertSame('draft', $invoice->status);

        $schedule->refresh();
        $this->assertSame(now()->addMonthNoOverflow()->toDateString(), $schedule->next_run_date->toDateString());
        $this->assertSame('active', $schedule->status);
    }

    public function test_recurring_generation_skips_when_invoice_limit_is_reached(): void
    {
        $client = $this->makeClient($this->company);
        $plan = Plan::find($this->company->active_plan);
        $plan->max_invoices = 1;
        $plan->save();

        $this->makeInvoice($this->company, $client);

        $schedule = \App\Models\RecurringInvoice::create([
            'client_id' => $client->id,
            'template_data' => ['due_days' => 5, 'items' => [['description' => 'Retainer', 'qty' => 1, 'price' => 50]]],
            'frequency' => 'weekly',
            'next_run_date' => now()->toDateString(),
            'auto_send' => false,
            'status' => 'active',
            'creator_id' => $this->company->id,
            'created_by' => $this->company->id,
        ]);

        $this->artisan('invoices:generate-recurring')->assertExitCode(0);

        $this->assertSame(1, Invoice::where('type', 'invoice')->count());
        $this->assertSame(now()->toDateString(), $schedule->fresh()->next_run_date->toDateString());
    }

    public function test_mark_overdue_command_updates_status(): void
    {
        $client = $this->makeClient($this->company);
        $invoice = $this->makeInvoice($this->company, $client, ['due_date' => now()->subDays(3)->toDateString(), 'issue_date' => now()->subDays(10)->toDateString()]);
        $invoice->status = 'sent';
        $invoice->save();

        $this->artisan('invoices:mark-overdue')->assertExitCode(0);

        $this->assertSame('overdue', $invoice->fresh()->status);
    }

    public function test_public_link_hides_drafts_and_shows_sent_invoices(): void
    {
        $client = $this->makeClient($this->company);
        $invoice = $this->makeInvoice($this->company, $client);

        $this->get(route('invoice.public', $invoice->payment_token))->assertNotFound();

        $invoice->status = 'sent';
        $invoice->save();

        $this->get(route('invoice.public', $invoice->payment_token))->assertOk();
        $this->get(route('pay.show', $invoice->payment_token))->assertOk();
        $this->get(route('invoice.public', 'not-a-token'))->assertNotFound();
    }

    public function test_download_falls_back_to_printable_html_without_dompdf(): void
    {
        $client = $this->makeClient($this->company);
        $invoice = $this->makeInvoice($this->company, $client);

        $response = $this->actingAs($this->company)->get(route('invoices.download', $invoice->id));
        $response->assertOk();
        $this->assertStringContainsString($invoice->number, $response->getContent());
    }
}
