# Permissions and authorisation

Connecting an AI assistant to a system that holds your project economy is a decision about
trust, and it should be made on specifics. This document is the specifics.

Every claim here is checkable against [TOOLS.md](TOOLS.md), which is generated from the server's
own tool definitions and from the permission gate each handler runs before it acts.

## The short version

| | |
| --- | --- |
| Tools | 106 |
| Read-only | 33 |
| Can write | 73 |
| Read or change project money | 22 (7 read, 15 change) |
| Behind a `finance` permission | 1 |
| Delete, recoverable for 30 days | 5 |
| Delete, permanent | 13 |
| Require a human-supplied confirmation phrase | 13 |
| Restricted to workspace admins | 13 |
| Rate limit | 120 writes per minute per user |

## 1. Every call runs as you

There is no service account and no shared key.

When you connect a client, you complete an OAuth sign-in against the same identity provider the
Matrix application uses. The client receives a token for **your** account. Every tool call
carries that token, the server verifies it against the issuer's published keys, and then uses it
to talk to the database, so every query runs under row-level security **as you**.

The consequences are worth stating plainly:

- An assistant connected as you can reach exactly the workspace you belong to, and no other.
- It cannot do anything your own account cannot already do in the Matrix interface. There is no
  administrative path through the server that bypasses your permissions. That is not the same as
  saying it can do nothing privileged: an assistant connected as a workspace admin can do what an
  admin can, including changing a role and with it administrator rights, which is covered under
  section 3.
- Revoking your Matrix access revokes the assistant's, because they are the same access.
- Clearing the client's stored credentials ends the connection immediately.

The token's audience is checked as a token-acceptance policy, not as an authorisation decision.
Authorisation is entirely the row-level security and the permission checks described below.

## 2. Your existing permissions still apply

Matrix has two kinds of permission that an admin manages in Settings > Roles and permissions.
Every tool checks the same ones the Matrix interface checks, before it does anything.

The first kind is the feature permission: `crm.view`, `tasks.edit` and so on. If you do not hold
it, the tool refuses with a message naming exactly what is missing:

```
You don't have access to CRM in Matrix (missing 'crm.view' permission). Ask an admin to grant it.
```

That message is designed to be relayed to you verbatim, so a refusal tells you what to ask for
rather than looking like a broken integration.

| Area | To read | To write |
| --- | --- | --- |
| Contracts | `contracts.view` | `contracts.create`, `contracts.edit` |
| CRM | `crm.view` | `crm.create`, `crm.edit` |
| Finance | none | `finance.edit` (one tool) |
| HR | `hr.view` | none |
| Projects | `projects.view` | the Projects right of your role, below |
| Proposals | `offers.view` | read-only through MCP |
| Reports | `reports.view` (and `crm.view` for the pipeline report) | read-only through MCP |
| Resource planning | `resources.view` | `resources.create`, `resources.edit`, `resources.delete` |
| Risks | `risks.view` | `risks.create`, `risks.edit`, `risks.delete` |
| Tasks | `tasks.view` | `tasks.create`, `tasks.edit` |

The second kind is the Projects right of your role, set under Project management. Most project
tools check it instead of a feature permission: `projects_create` needs Create and manage
projects, and the tools that change one part of a project need that part at Edit, for example Team
or Documents. 31 tools check it, and [TOOLS.md](TOOLS.md) lists the requirement next to each one.
A workspace admin passes all of them, as in the app.

Notes are checked against whatever they hang off: a note on a deal needs the CRM permission, a
note on a task needs the task permission.

Some tools list no feature permission and no project right. The handler checks nothing of its own
for them: the database applies row-level security and the app's own rules as you, so a tool
reaches what you can reach in Matrix. This covers time and expenses, `whoami`, `approvals_get`,
`timeoff_get`, your own notifications, HR add and update, and the deletes and restores that are
admin only.

## 3. Project money: read is not write

Money in a project is a right of your role, not a feature permission. It is the Money option in
Settings > Roles and permissions > Project management, and reading it is a different level from
changing it. 22 of the 106 tools read or change project money: 7 read, 15 change. Money at View
or more reads. Changing needs Money, or Create and manage projects, as the Needs column shows.

### The 7 that read

| Tool | What it returns | Needs |
| --- | --- | --- |
| `projects_get_billing_plan` | Lists the billing milestones (instalment plan) of a fixed-price project. | Money at View or more and `projects.view` |
| `projects_get_external_services` | Lists a project's external and subcontractor service lines with budgeted and adjusted cost and markup. | Money at View or more and `projects.view` |
| `projects_get_finance` | Lists stored project finance snapshots, newest first. | Money at View or more |
| `projects_get_financials` | Returns one project's finances: budget, spent to date, expected cost at completion, revenue, profit and forecast margin. | Money at View or more |
| `projects_get_invoicing` | Returns a project's invoicing settings, or null when the project has none yet. | Money at View or more and `projects.view` |
| `projects_get_materials` | Lists a project's material lines with markup and billable flags. | Money at View or more and `projects.view` |
| `projects_get_pricing_groups` | Lists a project's price groups with their hourly rates and the employees in each. | Money at View or more and `projects.view` |

### The 15 that change

| Tool | What it changes | Needs |
| --- | --- | --- |
| `projects_assign_pricing_group` | Puts a project employee in a price group. | (Create and manage projects or Team at Edit) and Money at View or more |
| `projects_create_billing_milestone` | Adds a milestone to a fixed-price project's billing plan: trigger_type sets when it is invoiced, amount_type and amount_value how much. | Money at View or more and `projects.view` |
| `projects_create_external_service` | Adds an external or subcontractor service line to a project. | (Create and manage projects or Money at Edit) and Money at View or more |
| `projects_create_material` | Adds a material line to a project. | (Create and manage projects or Money at Edit) and Money at View or more |
| `projects_create_pricing_group` | Adds a price group to a project, for example 'Senior consultant' at 1450 an hour. | (Create and manage projects or Money at Edit) and Money at View or more |
| `projects_delete_billing_milestone` | Permanently deletes a billing milestone on a fixed-price project. | Money at View or more and `finance.edit` |
| `projects_delete_external_service` | Permanently deletes an external or subcontractor service line from a project, lowering its external cost. | Create and manage projects or Money at Edit |
| `projects_delete_material` | Permanently deletes a material line from a project, lowering its material cost. | Create and manage projects or Money at Edit |
| `projects_delete_pricing_group` | Permanently deletes a price group from a project. | (Create and manage projects or Money at Edit) and Money at View or more |
| `projects_unassign_pricing_group` | Takes a project employee out of their price group, keeping them on the project. | (Create and manage projects or Team at Edit) and Money at View or more |
| `projects_update_billing_milestone` | Overwrites the trigger, date or amount of a pending billing milestone. | Money at View or more and `projects.view` |
| `projects_update_external_service` | Overwrites the fields passed on an external or subcontractor service line. | (Create and manage projects or Money at Edit) and Money at View or more |
| `projects_update_invoicing` | Creates or overwrites a project's invoicing settings. | Money at View or more and `projects.view` |
| `projects_update_material` | Overwrites the fields passed on a material line. | (Create and manage projects or Money at Edit) and Money at View or more |
| `projects_update_pricing_group` | Overwrites a price group's name or hourly rate. | (Create and manage projects or Money at Edit) and Money at View or more |

One of them also needs a finance permission: `projects_delete_billing_milestone` needs
`finance.edit` as well as Money.

### What no tool on the server can do

- **Issue an invoice, send one, or record a payment against one.** There is no such tool. The
  finance writes above change a project's billing milestones and its invoicing settings, and stop
  there.
- **Read or write a salary.** No tool on the server touches `annual_gross_salary`,
  `hourly_gross_rate` or the national ID columns in either direction. `hr_get_employees` selects a
  fixed column list, and none of them are on it, whatever permissions the caller holds. The cost
  per hour derived from salary is a different matter, and is set out below rather than left to be
  discovered.
- **Touch bank details, card details, or anything else that could move money out of the
  business.** No such data is exposed and no such tool exists.
- **Assign a role your workspace has not defined.** Roles are validated against the roles your
  workspace actually has, read at the moment of the call rather than from a copy, because which
  roles exist is a per-workspace question and a guard against privilege escalation must not depend
  on a snapshot being current. Anything outside that list is refused, with the valid options
  named. `hr_get_roles` returns the same list, so an assistant can look before it writes.
- **Create or edit a proposal.** Proposals are readable and deliberately not writable here.
- **Delete a contract, or delete an employee.** Neither tool exists.

### The widest thing on this page

`hr_update_employee` changes a role, and a role marked as admin gives administrator rights.
Administrator rights are what control deletion and the recycle bin. Role, email, first name and
last name are admin-only fields: for anyone who is not a workspace admin the tool refuses them. So
an assistant connected as a workspace admin can grant or remove administrator rights, and an
assistant connected as anyone else cannot. This is the same authority that person already has in
the Matrix interface, not a new one. If it is more than you want an assistant able to do, connect
it with an account that is not a workspace admin.

### Where a cost per hour shows up

Salary itself is never exposed. The cost per hour derived from it appears in two places:

| Tool | Who can call it | What it returns |
| --- | --- | --- |
| `reports_get` with `kind: employee_utilization` | `reports.view` | A cost per hour per named employee, and the monetary value of any utilisation shortfall. Both are null for employees whose cost price your role may not see in Matrix. |
| `timelog_recalculate_cost` | Workspace admins only | The cost prices it would apply, per named employee, with how many entries each would touch. |

### One write that looks larger than it is

`timelog_recalculate_cost` fills in the cost price on time entries where it is 0 or empty, using
the employee's cost price on the entry's date. Four things bound it: it never changes an entry
that already carries a rate, it leaves entries that are invoiced or in a pay period sent to
payroll as they are, it is admin only, and it runs as a preview unless it is explicitly passed
`dry_run: false`.

## 4. Deletion works two different ways

This is the part most often assumed to be uniform. It is not, and the difference follows what is
being deleted.

### Recoverable, and admin only (5 tools)

`crm_delete_lead`, `crm_delete_contact`, `crm_delete_deal`, `projects_delete`, `tasks_delete`

These soft-delete. The record moves to the recycle bin for 30 days and can be restored with the
matching `_restore` tool, and deleting a project takes its tasks with it. Only a workspace admin
can call any of them, regardless of what other permissions they hold. The same is true of the
five restore tools and of `list_trash`. Together with `crm_delete_followup` and
`timelog_recalculate_cost`, which are also admin only, that makes thirteen tools in all that are
admin-gated rather than the five listed here.

### Permanent (13 tools)

`crm_delete_followup`, `notes_delete`, `notifications_delete`,
`projects_delete_billing_milestone`, `projects_delete_document`,
`projects_delete_external_service`, `projects_delete_material`, `projects_delete_pricing_group`,
`projects_delete_risk`, `resources_delete_allocation`, `tasks_remove_dependency`,
`timelog_delete_entry`, `timelog_delete_expense`

These are line items on a project, follow-ups, bookings, task dependencies, time entries and
expenses, and your own notes and notifications. They do not go to the recycle bin. All thirteen
refuse to run until a human supplies an exact confirmation phrase:

```
Destructive action requires explicit user confirmation.

To delete <resource>, ask the human running this agent to confirm,
then call this tool again with:
  - confirm: true
  - confirmation_phrase: "<the exact phrase>"

Never fill these in on your own - the human must supply them.
```

One of the thirteen is conditional rather than absolute: `notifications_delete` asks for a phrase
when several notifications are being deleted at once, and not when a single one is deleted by its
id.

`notes_delete` and `notifications_delete` only reach your own records.

### Overwrites, which are not deletes

23 more tools are flagged destructive: the update tools, which overwrite the fields they are
given, and tools such as `projects_remove_team_member`, `projects_assign_pricing_group` and
`projects_unassign_pricing_group`, which unlink something. The flag lets a client ask before
running them. Nothing is deleted by them.

## 5. Everything is recorded

Every write leaves a row in an audit trail carrying the tool name, the caller, and the arguments
**as the server resolved them**. That last part matters: because tools accept names in place of
ids, the trail records the record the call actually hit rather than the word the agent typed.

The trail is written by the wrapper that all 106 tools run through, not by each tool
individually, so a tool cannot be added without being covered by it.

The same trail is the rate limiter. Writes are capped at 120 per minute per user, measured on the
audit rows themselves rather than in a separate table. The ceiling is far above deliberate use;
hitting it generally means an agent is looping. Reads are not rate limited, because limiting them
would tax the ordinary call to guard against the rare one.

## 6. What holds these claims true

Annotations like `readOnlyHint` are a promise to the client, and nothing in the protocol enforces
them at runtime. They are enforced here by contract tests that run on every push, over every tool
the server exposes:

- Every tool has a title, annotations, and a description long enough to say both what it does and
  when to reach for it.
- A tool that advertises itself as read-only does not write.
- Every destructive tool says in its own description whether it is reversible or permanent, so
  an agent cannot present one as the other.
- No destructive tool is also marked read-only.
- The data behind [TOOLS.md](TOOLS.md) and the public
  [AI project management page](https://sunago-matrix.com/ai-project-management) is regenerated from the live definitions and compared
  against the committed copy, so a permission gate that disappears from a handler fails the build
  rather than quietly making a published claim false.

Several of these tests have been verified by mutation: a falsified `readOnlyHint` is named by the
suite, a removed permission check fails the page-data comparison, and making a required argument
optional again fails its own test.

## Questions

Anything about this document, the tool surface, or a case it does not cover:
[sunago@sunago-group.com](mailto:sunago@sunago-group.com). For a suspected security issue, email
rather than opening a public issue.
