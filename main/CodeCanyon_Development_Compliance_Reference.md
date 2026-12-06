# CodeCanyon Development & Compliance Reference

## AI Learning & Examination SaaS

**Purpose:** Use this document as a standing reference before starting
every new development task. The goal is to build an original, secure,
maintainable, commercially useful product that is prepared for Envato
CodeCanyon review.

> Important: Following these guidelines can reduce avoidable rejection
> risks, but cannot guarantee approval. Envato reviewers make the final
> decision, and requirements may change. Re-check the official
> documentation before submission.

------------------------------------------------------------------------

## 1. Official Envato / CodeCanyon References

Read the relevant official guidance before implementation and whenever a
task affects architecture, security, packaging, documentation,
presentation, or marketplace submission.

  --------------------------------------------------------------------------------------------------------------------------------------------------------------
  \#                      Topic                   Official reference
  ----------------------- ----------------------- --------------------------------------------------------------------------------------------------------------
  1                       Code Item Requirements  https://help.author.envato.com/hc/en-us/sections/360000089563-Code-Item-Requirements

  2                       Common Rejection        https://help.author.envato.com/hc/en-us/articles/360000536823-Common-Rejection-Factors-for-Code-Items
                          Factors for Code Items  

  3                       Code Item Preparation / https://help.author.envato.com/hc/en-us/articles/360000471583-Code-Item-Preparation-Technical-Requirements
                          Technical Requirements  

  4                       Envato Item Quality     https://help.author.envato.com/hc/en-us/articles/360000424523-Envato-s-Item-Quality-Expectations
                          Expectations            

  5                       How to Get Items        https://help.author.envato.com/hc/en-us/articles/360000471923-How-to-Get-Your-Items-Through-Review-at-Envato
                          Through Review          

  6                       Item Information and    https://help.author.envato.com/hc/en-us/articles/360000471066-Item-Information-and-Metadata-Requirements
                          Metadata Requirements   

  7                       Item Presentation       https://help.author.envato.com/hc/en-us/articles/360000424863-Item-Presentation-Requirements
                          Requirements            

  8                       Review Process FAQs     https://help.author.envato.com/hc/en-us/articles/360000424806-Review-Process-FAQs
  --------------------------------------------------------------------------------------------------------------------------------------------------------------

**Agent instruction:** Open and verify these links. If a URL has moved,
find the current official Envato Help Center page for the same topic and
update this reference. Do not rely on unofficial summaries when an
official source exists.

------------------------------------------------------------------------

## 2. Mandatory Rules Before Every Task

1.  Read the relevant parts of this document and the applicable official
    Envato requirements before coding.
2.  Inspect the existing project architecture, conventions,
    dependencies, routes, permissions, database relationships, and
    reusable components before making changes.
3.  Keep the implementation focused on the requested task. Do not add
    unrelated features, fields, migrations, routes, permissions,
    controllers, helper functions, or dependencies.
4.  Preserve existing functionality and backward compatibility.
5.  Prefer simple, readable, maintainable code over unnecessary
    abstractions or over-engineering.
6.  Do not duplicate existing functionality. Reuse suitable existing
    services, components, helpers, permissions, and patterns after
    checking that they fit.
7.  Keep every task token-efficient. Inspect only the relevant files,
    reuse existing code, and avoid unnecessary explanations, repeated
    scans, broad refactoring, or unrelated changes.
8.  Do not run full functional testing after every task. After each task,
    do only a brief code-structure and rule-compliance review: confirm
    that the changes follow existing conventions, remain clean and
    maintainable, and introduce no obvious structural or security issue.
    Perform complete functional/regression testing once, together, at
    the final project testing stage.
9. Do not run expensive or unrelated commands (such as a full frontend
    production build) unless the task requires them or the user asks.
10. If requirements conflict with the existing architecture or create a
    security/compliance risk, explain the issue and propose the safest
    approach before making a major change.

------------------------------------------------------------------------

## 3. Code Quality & Architecture

-   Keep the code structure especially clean, consistent, and easy for
    another developer to review, understand, maintain, and modify later.
-   Use clear naming, consistent formatting, appropriate separation of
    concerns, and the project's established coding standards.
-   Prefer the simplest suitable implementation. Avoid unnecessary
    layers, abstractions, helper methods, files, comments, and duplicated
    logic. Keep related code organized and easy to locate.
-   Keep controllers, models, services, events, jobs, requests,
    policies, and frontend components responsible for their intended
    roles.
-   Avoid duplicated business logic and unnecessary code.
-   Remove unused imports and avoid introducing dead code, unused
    routes, permissions, migrations, or dependencies.
-   Use database indexes and relationships appropriately. Avoid
    inefficient queries and N+1 query problems.
-   Validate data on the server. Frontend validation is not a
    replacement for backend validation.
-   Handle exceptions and failure states gracefully; do not expose stack
    traces, secrets, or internal details to end users.
-   Use database transactions when a multi-step operation genuinely
    requires atomicity.
-   Ensure migrations are safe, reversible where practical, correctly
    named, and compatible with existing installations.
-   Never modify existing database fields or data structures without
    checking the impact on existing customers and upgrades.
-   Keep configuration environment-specific. Do not hardcode hostnames,
    credentials, API keys, tokens, or secret values.

------------------------------------------------------------------------

## 4. Security Requirements

Apply security checks to every relevant feature:

-   Enforce authentication and server-side authorization for every
    protected action.
-   Check permissions at the backend, not only by hiding frontend
    buttons or menu items.
-   Validate tenant ownership and record access on every read, update,
    delete, export, download, and background job.
-   Protect against SQL injection, XSS, CSRF, mass assignment, insecure
    direct object references, path traversal, and unsafe file uploads.
-   Validate uploaded file type, size, extension, storage path, and
    access permissions. Do not trust client-provided MIME types or
    filenames.
-   Store secrets in environment/configuration settings and never commit
    real credentials.
-   Use secure password handling, session management, account recovery,
    and verification flows.
-   Rate-limit sensitive or abuse-prone endpoints where appropriate.
-   Log security-relevant events without recording passwords, tokens, or
    unnecessary personal data.
-   Ensure users can access only the data they are authorized to see.

### SaaS / Multi-Tenant Security

The existing TenantStack foundation already includes a Super Admin
and a company setup/base. Treat this as existing functionality: inspect
and understand how it currently works before extending it. Do not rebuild,
replace, or unnecessarily redesign the Super Admin or company foundation.
Check whether the existing implementation satisfies the requirements
below and extend it only when the requested feature genuinely requires it.

This product supports individual learners and company tenants.

-   Every company-owned record must be scoped to the correct tenant
    using the established architecture.
-   Never trust a client-submitted `tenant_id`; derive and verify tenant
    context server-side.
-   Prevent cross-tenant access through IDs, APIs, exports, files,
    search, notifications, queues, reports, and background jobs.
-   Keep student personal imports private unless the student explicitly
    shares them.
-   Company-imported learning material belongs to that company and must
    not be visible to other tenants.
-   Review the existing company/tenant structure and verify that new
    code uses it correctly; do not assume isolation exists just because
    a company setup screen or record is present.
-   Include cross-tenant access checks in the single final testing phase.

------------------------------------------------------------------------

## 5. AI Integration Requirements

-   Keep AI provider integrations modular so providers can be configured
    or replaced without rewriting core learning workflows.
-   Store API keys securely; never expose provider secrets in frontend
    code or logs.
-   Handle provider timeouts, rate limits, invalid responses, quota
    exhaustion, and service outages.
-   Validate and normalize AI-generated output before saving or
    displaying it.
-   Treat imported documents, web pages, and AI responses as untrusted
    input. Do not allow their contents to override system instructions
    or trigger unauthorized actions.
-   Add sensible limits for file size, token usage, generation length,
    retries, and concurrent jobs.
-   Use queues/background jobs for long-running imports and AI
    generation where appropriate.
-   Track AI usage and cost by the correct individual account or tenant.
-   Prevent duplicate charges or duplicate content when jobs are
    retried.
-   Clearly communicate generation progress, errors, and usage limits to
    users.
-   Do not promise that AI output is always correct. Provide
    review/editing options for generated questions, answers, and
    learning material.

------------------------------------------------------------------------

## 6. Functional Completeness & User Experience

For each feature, verify the complete workflow rather than only the
screen:

-   Create, view, edit, delete, search, filter, sort, pagination, and
    export where applicable.
-   Correct role and permission behavior.
-   Form validation, useful error messages, empty states, loading
    states, and success feedback.
-   Responsive behavior on desktop, tablet, and mobile.
-   Correct relationships and cleanup behavior when related records are
    deleted.
-   Correct notifications, email events, and background processing.
-   Correct handling of duplicate submissions, refreshes, expired
    sessions, and network failures.
-   Accessibility basics: labels, keyboard usability, readable contrast,
    and meaningful feedback.

For learning and examination flows, test the full path: **Import
material → Review/edit content → Generate questions or assignments →
Save to library/question bank → Assign or publish → Student attempt →
Evaluation → Result → Reports/analytics.**

------------------------------------------------------------------------

## 7. Database, Upgrade & Compatibility

-   Review existing migrations and schema before proposing a new
    migration.
-   Do not create duplicate tables, columns, or indexes.
-   Preserve existing customer data and supported upgrade paths.
-   Avoid destructive migrations in normal upgrade workflows.
-   Ensure seeders contain realistic demo data and do not overwrite or
    damage customer data.
-   Check foreign keys, nullable fields, cascade behavior, indexes, and
    soft-delete behavior.
-   Test both a fresh installation and an upgrade from the supported
    previous version.
-   Document required PHP, Laravel, database, extension, queue, storage,
    and frontend runtime versions based on the actual project.

------------------------------------------------------------------------

## 8. Third-Party Libraries, Assets & Legal Compliance

-   Use only code, fonts, icons, images, templates, datasets, and other
    assets that the product is legally permitted to redistribute.
-   Check each dependency's license and redistribution requirements.
-   Keep license notices and attribution where required.
-   Do not copy another marketplace item's source code, UI design,
    screenshots, text, branding, or proprietary assets.
-   Product inspiration may inform general functionality, but implement
    original code, user flows, design, architecture, and presentation.
-   Do not bundle paid third-party services or credentials in a way that
    violates their terms.
-   Clearly document services that require the buyer's own API keys or
    paid accounts.
-   Do not include malware, hidden tracking, unauthorized data
    collection, or undisclosed external calls.

------------------------------------------------------------------------

## 9. Documentation & Buyer Experience

Prepare accurate, complete documentation for the actual delivered
product:

-   Server requirements and required PHP extensions.
-   Fresh installation steps and environment configuration.
-   Database setup, migrations, queues, scheduler/cron, storage links,
    and file permissions.
-   Super Admin setup and initial login guidance.
-   Company/tenant setup and tenant administration.
-   Roles and permissions.
-   AI provider setup and API key configuration.
-   Payment gateway setup, webhooks, and subscription configuration.
-   Email, notification, and other external service configuration.
-   Import formats, file limitations, and troubleshooting.
-   Backup, restore, upgrade, and maintenance instructions.
-   Common errors and support information.

Never advertise a feature, integration, compatibility claim, or workflow
that is not included and working in the delivered version.

------------------------------------------------------------------------

## 10. Testing Approach

-   **After each task:** perform only a quick code review against this
    document. Check naming, file placement, existing project patterns,
    readability, duplication, unnecessary code, permissions, and obvious
    security/tenant-scope issues introduced by the change.
-   Do not run the full test suite, complete CRUD workflows, broad
    regression checks, or production builds after every small task.
-   **At the end of the complete development work:** perform one
    consolidated functional, security, tenant-isolation, migration,
    responsive, and regression testing pass across the finished product.
-   Never claim a check or test was performed unless it actually was.
  Record any final-stage tests that remain incomplete.

------------------------------------------------------------------------

------------------------------------------------------------------------

## 11. Required Agent Response for Every New Task

Before implementation, briefly provide:

1.  **Existing code to inspect:** exact files, routes, models,
    components, and reference implementations.
2.  **Implementation plan:** the smallest safe approach that follows the
    existing architecture.
3.  Mention database/security impact only when relevant; do not produce
    lengthy reports for routine tasks.

After implementation, briefly provide:

1.  Files changed and a concise explanation.
2.  Any important database/configuration impact or remaining concern.
3.  A short confirmation that the code-structure/rule-compliance review
    was performed. Do not imply full functional testing was performed.

Do not modify unrelated code. Ask for clarification before making
assumptions that materially change the product architecture or existing
behavior.

------------------------------------------------------------------------

## 12. Important Review Principle

CodeCanyon acceptance depends on the complete item: originality,
commercial usefulness, code quality, security, technical compliance,
legal rights, presentation, documentation, and the reviewer's
assessment.

This document is a development checklist, not an Envato certification or
approval guarantee. Always verify the latest official requirements
before final submission.
