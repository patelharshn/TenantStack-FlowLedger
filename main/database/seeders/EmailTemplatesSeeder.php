<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\EmailTemplate;
use App\Models\EmailTemplateLang;
use App\Models\User;

class EmailTemplatesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $admin = User::where('type', 'superadmin')->first() ?: User::where('type', 'company')->first();

        $emailTemplate = [
            'New User',
            'Invoice Sent',
            'Payment Received',
            'Payment Reminder',
        ];

        $defaultTemplate = [
            'New User' => [
                'subject' => 'Login Detail',
                'variables' => '{
                    "App Name": "app_name",
                    "Company Name": "company_name",
                    "App Url": "app_url",
                    "Name": "name",
                    "Email": "email",
                    "Password": "password"
                  }',
                  'lang' => [
                    'ar' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">مرحبًا بك في {app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    تمت إضافتك إلى {company_name}
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;direction:rtl;text-align:right;">
                                <p style="margin:0 0 15px;font-size:15px;">مرحبًا <strong>{name}</strong>،</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    تمت إضافتك كمستخدم في <strong>{company_name}</strong>. فيما يلي تفاصيل تسجيل الدخول الخاصة بك:
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 رابط التطبيق:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 البريد الإلكتروني:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 كلمة المرور:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    يرجى تسجيل الدخول وتغيير كلمة المرور بعد أول تسجيل دخول.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    تسجيل الدخول إلى النظام
                                </a>
                            </div>
                        </div>
                    </div>',
                    'da' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">Velkommen til {app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    Du er blevet tilføjet til {company_name}
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">Hej <strong>{name}</strong>,</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    Du er blevet tilføjet som bruger i <strong>{company_name}</strong>. Her er dine loginoplysninger:
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 App URL:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 Email:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 Adgangskode:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    Log venligst ind og ændr din adgangskode efter første login.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    Log ind på systemet
                                </a>
                            </div>
                        </div>
                    </div>',
                    'de' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">Willkommen bei {app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    Sie wurden zu {company_name} hinzugefügt
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">Hallo <strong>{name}</strong>,</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    Sie wurden als Benutzer zu <strong>{company_name}</strong> hinzugefügt. Hier sind Ihre Zugangsdaten:
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 App URL:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 E-Mail:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 Passwort:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    Bitte melden Sie sich an und ändern Sie Ihr Passwort nach der ersten Anmeldung.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    Zum System anmelden
                                </a>
                            </div>
                        </div>
                    </div>',
                    'en' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">Welcome to {app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    You have been added to {company_name}
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">Hello <strong>{name}</strong>,</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    You have been added as a user in <strong>{company_name}</strong>. 
                                    Below are your login details to access the system:
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 App URL:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 Email:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 Password:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    Please login using the above credentials and update your password after first login.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    Login to System
                                </a>
                            </div>
                        </div>
                    </div>',

                    'es' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">Bienvenido a {app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    Has sido agregado a {company_name}
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">Hola <strong>{name}</strong>,</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    Has sido agregado como usuario en <strong>{company_name}</strong>. A continuación, tus datos de acceso:
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 URL de la aplicación:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 Correo electrónico:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 Contraseña:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    Por favor, inicia sesión y cambia tu contraseña después del primer acceso.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    Iniciar sesión
                                </a>
                            </div>
                        </div>
                    </div>',
                    'fr' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">Bienvenue sur {app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    Vous avez été ajouté à {company_name}
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">Bonjour <strong>{name}</strong>,</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    Vous avez été ajouté en tant qu\'utilisateur dans <strong>{company_name}</strong>. Voici vos informations de connexion :
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 URL de l\'application :</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 Email :</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 Mot de passe :</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    Veuillez vous connecter et modifier votre mot de passe après la première connexion.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    Se connecter au système
                                </a>
                            </div>
                        </div>
                    </div>',
                    'it' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">Benvenuto su {app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    Sei stato aggiunto a {company_name}
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">Ciao <strong>{name}</strong>,</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    Sei stato aggiunto come utente in <strong>{company_name}</strong>. Di seguito i tuoi dati di accesso:
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 URL dell\'app:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 Email:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 Password:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    Effettua l\'accesso e modifica la password dopo il primo accesso.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    Accedi al sistema
                                </a>
                            </div>
                        </div>
                    </div>',
                    'ja' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">{app_name}へようこそ 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    {company_name} に追加されました
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">こんにちは <strong>{name}</strong>様、</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    あなたは <strong>{company_name}</strong> のユーザーとして追加されました。以下がログイン情報です：
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 アプリURL:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 メールアドレス:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 パスワード:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    初回ログイン後にパスワードを変更してください。
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    システムにログイン
                                </a>
                            </div>
                        </div>
                    </div>',
                    'nl' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">Welkom bij {app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    Je bent toegevoegd aan {company_name}
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">Hallo <strong>{name}</strong>,</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    Je bent toegevoegd als gebruiker in <strong>{company_name}</strong>. Hieronder staan je inloggegevens:
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 App URL:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 E-mail:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 Wachtwoord:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    Log in en wijzig je wachtwoord na de eerste keer inloggen.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    Inloggen op het systeem
                                </a>
                            </div>
                        </div>
                    </div>',
                    'pl' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">Witamy w {app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    Zostałeś dodany do {company_name}
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">Cześć <strong>{name}</strong>,</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    Zostałeś dodany jako użytkownik w <strong>{company_name}</strong>. Poniżej znajdują się Twoje dane logowania:
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 URL aplikacji:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 Email:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 Hasło:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    Zaloguj się i zmień hasło po pierwszym logowaniu.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    Zaloguj się do systemu
                                </a>
                            </div>
                        </div>
                    </div>',
                    'pt' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">Bem-vindo ao {app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    Você foi adicionado à {company_name}
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">Olá <strong>{name}</strong>,</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    Você foi adicionado como usuário em <strong>{company_name}</strong>. Abaixo estão seus dados de acesso:
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 URL do aplicativo:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 Email:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 Senha:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    Faça login e altere sua senha após o primeiro acesso.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    Acessar o sistema
                                </a>
                            </div>
                        </div>
                    </div>',
                    'pt-BR' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">Bem-vindo ao {app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    Você foi adicionado à {company_name}
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">Olá <strong>{name}</strong>,</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    Você foi adicionado como usuário em <strong>{company_name}</strong>. Veja abaixo seus dados de acesso:
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 URL do aplicativo:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 Email:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 Senha:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    Faça login e altere sua senha após o primeiro acesso.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    Acessar o sistema
                                </a>
                            </div>
                        </div>
                    </div>',
                    'ru' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">Добро пожаловать в {app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    Вы были добавлены в {company_name}
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">Здравствуйте, <strong>{name}</strong>,</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    Вы были добавлены как пользователь в <strong>{company_name}</strong>. Ниже приведены ваши данные для входа:
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 URL приложения:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 Электронная почта:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 Пароль:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    Пожалуйста, войдите в систему и измените пароль после первого входа.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    Войти в систему
                                </a>
                            </div>
                        </div>
                    </div>',
                    'he' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">ברוך הבא ל-{app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    נוספת ל-{company_name}
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;direction:rtl;text-align:right;">
                                <p style="margin:0 0 15px;font-size:15px;">שלום <strong>{name}</strong>,</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    נוספת כמשתמש ב-<strong>{company_name}</strong>. להלן פרטי ההתחברות שלך:
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 קישור לאפליקציה:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 אימייל:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 סיסמה:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    אנא התחבר ושנה את הסיסמה לאחר הכניסה הראשונה.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    כניסה למערכת
                                </a>
                            </div>
                        </div>
                    </div>',
                    'tr' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">{app_name}\'e Hoş Geldiniz 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    {company_name}\'e eklendiniz
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">Merhaba <strong>{name}</strong>,</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    <strong>{company_name}</strong> sistemine kullanıcı olarak eklendiniz. Aşağıda giriş bilgileriniz bulunmaktadır:
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 Uygulama URL:</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 E-posta:</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 Şifre:</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    Lütfen giriş yaptıktan sonra şifrenizi değiştirin.
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    Sisteme Giriş Yap
                                </a>
                            </div>
                        </div>
                    </div>',
                    'zh' => '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">
                        <div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 10px 25px rgba(0,0,0,0.08);">
                            
                            <div style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:30px 20px;text-align:center;color:#ffffff;">
                                <h1 style="margin:0;font-size:24px;">欢迎使用 {app_name} 👋</h1>
                                <p style="margin:8px 0 0;font-size:14px;opacity:0.9;">
                                    您已被添加到 {company_name}
                                </p>
                            </div>

                            <div style="padding:30px 25px;color:#374151;line-height:1.6;">
                                <p style="margin:0 0 15px;font-size:15px;">您好，<strong>{name}</strong>，</p>

                                <p style="margin:0 0 20px;font-size:14px;">
                                    您已被添加为 <strong>{company_name}</strong> 的用户。以下是您的登录信息：
                                </p>

                                <div style="background:#f9fafb;border:1px dashed #d1d5db;border-radius:10px;padding:20px;margin:20px 0;">
                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>🌐 应用地址：</strong><br>
                                        <a href="{app_url}" style="color:#4f46e5;text-decoration:none;">{app_url}</a>
                                    </p>

                                    <p style="margin:0 0 10px;font-size:14px;">
                                        <strong>📧 邮箱：</strong><br>
                                        {email}
                                    </p>

                                    <p style="margin:0;font-size:14px;">
                                        <strong>🔐 密码：</strong><br>
                                        {password}
                                    </p>
                                </div>

                                <p style="margin:20px 0 0;font-size:13px;color:#6b7280;">
                                    请登录后尽快修改您的密码。
                                </p>
                            </div>

                            <div style="text-align:center;padding:20px;">
                                <a href="{app_url}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">
                                    登录系统
                                </a>
                            </div>
                        </div>
                    </div>',
                ],
            ],
        ];

        // Invoicing templates (same content is used for every language until translated)
        $invoiceVariables = '{
                    "App Name": "app_name",
                    "Company Name": "company_name",
                    "Client Name": "client_name",
                    "Invoice Number": "invoice_number",
                    "Amount": "amount",
                    "Due Date": "due_date",
                    "Payment Link": "payment_link"
                  }';

        $invoiceTemplates = [
            'Invoice Sent' => [
                'subject' => '{company_name} - Invoice {invoice_number}',
                'message' => 'Please find attached <strong>{invoice_number}</strong> for <strong>{amount}</strong>, due on <strong>{due_date}</strong>.',
                'button' => 'View &amp; Pay Online',
            ],
            'Payment Received' => [
                'subject' => 'Payment received for {invoice_number}',
                'message' => 'We have received your payment of <strong>{amount}</strong> for <strong>{invoice_number}</strong>. Thank you!',
                'button' => 'View Invoice',
            ],
            'Payment Reminder' => [
                'subject' => 'Payment reminder for {invoice_number}',
                'message' => 'This is a friendly reminder that <strong>{invoice_number}</strong> with an outstanding balance of <strong>{amount}</strong> is due on <strong>{due_date}</strong>.',
                'button' => 'Pay Now',
            ],
        ];

        foreach ($invoiceTemplates as $templateName => $templateData) {
            $html = '<div style="font-family:Segoe UI,Arial,Helvetica,sans-serif;background:#f4f6fb;padding:40px 20px;">'
                . '<div style="max-width:700px;margin:auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb;">'
                . '<div style="padding:30px 25px;color:#374151;line-height:1.6;">'
                . '<p style="margin:0 0 15px;font-size:15px;">Hello <strong>{client_name}</strong>,</p>'
                . '<p style="margin:0 0 20px;font-size:14px;">' . $templateData['message'] . '</p>'
                . '<p style="margin:0;font-size:13px;color:#6b7280;">{company_name}</p>'
                . '</div>'
                . '<div style="text-align:center;padding:20px;">'
                . '<a href="{payment_link}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;padding:12px 25px;border-radius:8px;font-size:14px;font-weight:500;">' . $templateData['button'] . '</a>'
                . '</div></div></div>';

            $defaultTemplate[$templateName] = [
                'subject' => $templateData['subject'],
                'variables' => $invoiceVariables,
                'lang' => array_fill_keys(array_keys($defaultTemplate['New User']['lang']), $html),
            ];
        }

        foreach($emailTemplate as $eTemp)
        {
            $table = EmailTemplate::where('name',$eTemp)->where('module_name','general')->exists();
            if(!$table)
            {
                $emailtemplate=  EmailTemplate::create(
                    [
                        'name' => $eTemp,
                        'from' =>  !empty(env('APP_NAME')) ? env('APP_NAME') : 'Quiznexa',
                        'module_name' => 'general',
                        'created_by' => $admin->id,
                        'creator_id' => $admin->id,
                        ]
                    );
                    foreach($defaultTemplate[$eTemp]['lang'] as $lang => $content)
                    {
                        EmailTemplateLang::create(
                            [
                                'parent_id' => $emailtemplate->id,
                                'lang' => $lang,
                                'subject' => $defaultTemplate[$eTemp]['subject'],
                                'variables' => $defaultTemplate[$eTemp]['variables'],
                                'content' => $content,
                            ]
                        );
                    }
            }
        }

    }
}
