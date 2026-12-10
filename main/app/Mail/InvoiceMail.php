<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Queue\SerializesModels;

class InvoiceMail extends Mailable
{
    use Queueable, SerializesModels;
    public $template;
    public $user_id;
    public $pdf;
    public $pdfName;

    /**
     * Create a new message instance.
     *
     * @return void
     */
    public function __construct($template, $user_id, $pdf = null, $pdfName = 'invoice.pdf')
    {
        $this->template = $template;
        $this->user_id = $user_id;
        $this->pdf = $pdf;
        $this->pdfName = $pdfName;
    }

    /**
     * Build the message.
     *
     * @return $this
     */
    public function build()
    {
        $mail = $this->from(company_setting('email_fromAddress', $this->user_id), $this->template->from)
            ->markdown('emails.common_email_template')
            ->subject($this->template->subject)
            ->with('content', $this->template->content);

        if (!empty($this->pdf)) {
            $mail->attachData($this->pdf, $this->pdfName, ['mime' => 'application/pdf']);
        }

        return $mail;
    }
}
