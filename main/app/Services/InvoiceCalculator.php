<?php

namespace App\Services;

class InvoiceCalculator
{
    /**
     * Calculate line totals, discount, tax and grand total for a document.
     *
     * Each item needs: qty, price and (optional) tax_rate.
     * The discount is taken from the subtotal and shared across lines in proportion,
     * so tax is charged on the discounted amount of every line.
     */
    public static function calculate(array $items, string $discountType = 'fixed', $discountValue = 0): array
    {
        $lines = [];
        $subtotal = 0;

        foreach ($items as $item) {
            $qty = max(0, (float) ($item['qty'] ?? 0));
            $price = max(0, (float) ($item['price'] ?? 0));
            $lineTotal = round($qty * $price, 2);
            $subtotal += $lineTotal;

            $lines[] = array_merge($item, [
                'qty' => $qty,
                'price' => $price,
                'tax_rate' => max(0, (float) ($item['tax_rate'] ?? 0)),
                'line_total' => $lineTotal,
            ]);
        }

        $subtotal = round($subtotal, 2);
        $discountValue = max(0, (float) $discountValue);

        if ($discountType === 'percent') {
            $discount = round($subtotal * min($discountValue, 100) / 100, 2);
        } else {
            $discount = round(min($discountValue, $subtotal), 2);
        }

        $taxTotal = 0;
        foreach ($lines as $key => $line) {
            $share = $subtotal > 0 ? $discount * ($line['line_total'] / $subtotal) : 0;
            $taxable = max(0, $line['line_total'] - $share);
            $tax = round($taxable * $line['tax_rate'] / 100, 2);
            $lines[$key]['tax_amount'] = $tax;
            $taxTotal += $tax;
        }

        $taxTotal = round($taxTotal, 2);
        $total = round($subtotal - $discount + $taxTotal, 2);

        return [
            'items' => $lines,
            'subtotal' => $subtotal,
            'discount' => $discount,
            'tax_total' => $taxTotal,
            'total' => max(0.0, $total),
        ];
    }
}
