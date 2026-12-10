<?php

namespace App\Http\Controllers;

class QuoteController extends InvoiceController
{
    protected string $type = 'quote';

    protected string $plural = 'quotes';
}
