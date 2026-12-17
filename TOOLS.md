# Tool reference

All 106 tools the server publishes, exactly as a connected client receives them. This file is generated from the server's own definitions; see [CONTRIBUTING](#keeping-this-file-honest) below.

| | |
| --- | --- |
| Tools | 106 |
| Read-only | 33 |
| Can write | 73 |
| Can delete, recoverable for 30 days | 5 |
| Can delete, permanent | 13 |
| Overwrite or unlink existing data | 23 |
| Require a confirmation phrase | 13 |
| Restricted to workspace admins | 13 |
| Behind a finance permission | 1 |
| Behind a project right | 31 |
| Read or change project money | 22 (7 read, 15 change) |

The **Permission** column is the feature permission the handler checks before it does anything, the same permission the SUNAGO Matrix interface checks. The **Project right** column is the Projects right of your role, set in Settings > Roles and permissions > Project management. When it lists several requirements, all of them must hold, and "or" inside one requirement means any one is enough. A workspace admin passes all of them, as in the app. Where the Permission column says `none` and the Project right column is empty, the handler checks no feature permission itself: the database applies row-level security and the app's own rules as you, so the tool reaches what you can reach in Matrix. Tools marked admin only refuse everyone who is not a workspace admin.

## Contents

- [Identity](#identity) (1)
- [CRM](#crm) (21)
- [Projects](#projects) (39)
- [Tasks](#tasks) (8)
- [Time and expenses](#time-and-expenses) (13)
- [Approvals](#approvals) (1)
- [Time off](#time-off) (1)
- [Resource planning](#resource-planning) (4)
- [HR](#hr) (4)
- [Proposals](#proposals) (1)
- [Contracts](#contracts) (3)
- [Notes](#notes) (4)
- [Notifications](#notifications) (4)
- [Reports](#reports) (1)
- [Recycle bin](#recycle-bin) (1)

## Identity

Who the signed-in person is, and what they are allowed to see.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `whoami` | read | none |  |  |

- **`whoami`** Returns the signed-in Matrix user: auth id, email, employee id, workspace, role and feature permissions.

## CRM

Leads, contacts, deals and follow-ups.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `crm_create_contact` | write | `crm.create` |  |  |
| `crm_create_deal` | write | `crm.create` |  |  |
| `crm_create_followup` | write | `crm.create` |  |  |
| `crm_create_lead` | write | `crm.create` |  |  |
| `crm_delete_contact` | write | none |  | deletes, recoverable for 30 days, admin only |
| `crm_delete_deal` | write | none |  | deletes, recoverable for 30 days, admin only |
| `crm_delete_followup` | write | none |  | deletes permanently, admin only, confirmation required |
| `crm_delete_lead` | write | none |  | deletes, recoverable for 30 days, admin only |
| `crm_get_contacts` | read | `crm.view` |  |  |
| `crm_get_deals` | read | `crm.view` |  |  |
| `crm_get_followups` | read | `crm.view` |  |  |
| `crm_get_leads` | read | `crm.view` |  |  |
| `crm_get_pipelines` | read | `crm.view` |  |  |
| `crm_log_activity` | write | `crm.edit` |  |  |
| `crm_restore_contact` | write | none |  | admin only |
| `crm_restore_deal` | write | none |  | admin only |
| `crm_restore_lead` | write | none |  | admin only |
| `crm_update_contact` | write | `crm.edit` |  | overwrites or unlinks |
| `crm_update_deal` | write | `crm.edit` |  | overwrites or unlinks |
| `crm_update_followup` | write | `crm.edit` |  | overwrites or unlinks |
| `crm_update_lead` | write | `crm.edit` |  | overwrites or unlinks |

- **`crm_create_contact`** Adds a CRM contact: a person with address, phone numbers and VAT number.
- **`crm_create_deal`** Adds a CRM deal with a value, a pipeline (default: the workspace's default deal pipeline), a stage (status, a stage name in that pipeline; default: its first stage that does not archive) and an expected close date (close_date, required).
- **`crm_create_followup`** Adds a follow-up to a lead, deal or contact.
- **`crm_create_lead`** Adds a CRM lead to pipeline (default: the workspace's default lead pipeline) at stage status (default: that pipeline's first open stage).
- **`crm_delete_contact`** Moves a CRM contact to the recycle bin for 30 days, where it can be restored.
- **`crm_delete_deal`** Moves a CRM deal to the recycle bin for 30 days, where it can be restored.
- **`crm_delete_followup`** Permanently deletes a follow-up.
- **`crm_delete_lead`** Moves a CRM lead to the recycle bin for 30 days, where it can be restored.
- **`crm_get_contacts`** Lists CRM contacts.
- **`crm_get_deals`** Lists CRM deals.
- **`crm_get_followups`** Lists follow-ups with the name of their lead, deal or contact and of the person assigned.
- **`crm_get_leads`** Lists CRM leads.
- **`crm_get_pipelines`** Lists the workspace's lead pipelines and deal pipelines in order, each with its stages in order.
- **`crm_log_activity`** Adds an activity (note, call, meeting or email) to a deal's timeline.
- **`crm_restore_contact`** Restores a contact from the recycle bin.
- **`crm_restore_deal`** Restores a deal from the recycle bin.
- **`crm_restore_lead`** Restores a lead from the recycle bin.
- **`crm_update_contact`** Overwrites the fields passed on a contact, including address, extra phone numbers, VAT number, collaborator mark and contact list; fields left out keep their value.
- **`crm_update_deal`** Overwrites the fields passed on a deal; fields left out keep their value.
- **`crm_update_followup`** Overwrites the fields passed on a follow-up.
- **`crm_update_lead`** Overwrites the fields passed on a lead; fields left out keep their value.

## Projects

Projects and everything hanging off them: team, materials, risks, billing.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `projects_add_document` | write | none | Create and manage projects or Documents at Edit |  |
| `projects_add_team_member` | write | none | Create and manage projects or Team at Edit |  |
| `projects_assign_pricing_group` | write | none | (Create and manage projects or Team at Edit) and Money at View or more | overwrites or unlinks |
| `projects_confirm_completion` | write | none | Create and manage projects or Status at Edit |  |
| `projects_create` | write | none | Create and manage projects |  |
| `projects_create_billing_milestone` | write | `projects.view` | Money at View or more |  |
| `projects_create_external_service` | write | none | (Create and manage projects or Money at Edit) and Money at View or more |  |
| `projects_create_material` | write | none | (Create and manage projects or Money at Edit) and Money at View or more |  |
| `projects_create_pricing_group` | write | none | (Create and manage projects or Money at Edit) and Money at View or more |  |
| `projects_create_risk` | write | `risks.create` |  |  |
| `projects_delete` | write | none |  | deletes, recoverable for 30 days, admin only |
| `projects_delete_billing_milestone` | write | `finance.edit` | Money at View or more | deletes permanently, confirmation required |
| `projects_delete_document` | write | none | Create and manage projects or Documents at Edit | deletes permanently, confirmation required |
| `projects_delete_external_service` | write | none | Create and manage projects or Money at Edit | deletes permanently, confirmation required |
| `projects_delete_material` | write | none | Create and manage projects or Money at Edit | deletes permanently, confirmation required |
| `projects_delete_pricing_group` | write | none | (Create and manage projects or Money at Edit) and Money at View or more | deletes permanently, confirmation required |
| `projects_delete_risk` | write | `risks.delete` |  | deletes permanently, confirmation required |
| `projects_get` | read | `projects.view` |  |  |
| `projects_get_billing_plan` | read | `projects.view` | Money at View or more |  |
| `projects_get_external_services` | read | `projects.view` | Money at View or more |  |
| `projects_get_finance` | read | none | Money at View or more |  |
| `projects_get_financials` | read | none | Money at View or more |  |
| `projects_get_invoicing` | read | `projects.view` | Money at View or more |  |
| `projects_get_materials` | read | `projects.view` | Money at View or more |  |
| `projects_get_pricing_groups` | read | `projects.view` | Money at View or more |  |
| `projects_get_risks` | read | `risks.view` |  |  |
| `projects_get_team_allocation` | read | `projects.view` |  |  |
| `projects_reactivate` | write | none | Create and manage projects or Status at Edit | overwrites or unlinks |
| `projects_remove_team_member` | write | none | Create and manage projects or Team at Edit | overwrites or unlinks |
| `projects_restore` | write | none |  | admin only |
| `projects_unassign_pricing_group` | write | none | (Create and manage projects or Team at Edit) and Money at View or more | overwrites or unlinks |
| `projects_update` | write | none | Create and manage projects or Status at Edit or Customer access at Edit or Plan at Edit or Money at Edit | overwrites or unlinks |
| `projects_update_billing_milestone` | write | `projects.view` | Money at View or more | overwrites or unlinks |
| `projects_update_external_service` | write | none | (Create and manage projects or Money at Edit) and Money at View or more | overwrites or unlinks |
| `projects_update_invoicing` | write | `projects.view` | Money at View or more | overwrites or unlinks |
| `projects_update_material` | write | none | (Create and manage projects or Money at Edit) and Money at View or more | overwrites or unlinks |
| `projects_update_pricing_group` | write | none | (Create and manage projects or Money at Edit) and Money at View or more | overwrites or unlinks |
| `projects_update_risk` | write | `risks.edit` |  | overwrites or unlinks |
| `projects_update_team_member` | write | none | Create and manage projects or Team at Edit | overwrites or unlinks |

- **`projects_add_document`** Adds a reference to a file already uploaded to storage (file_path, file_name) to a project.
- **`projects_add_team_member`** Adds an employee to a project team.
- **`projects_assign_pricing_group`** Puts a project employee in a price group.
- **`projects_confirm_completion`** Confirms that a project closed automatically after its end date is finished.
- **`projects_create`** Creates a project.
- **`projects_create_billing_milestone`** Adds a milestone to a fixed-price project's billing plan: trigger_type sets when it is invoiced, amount_type and amount_value how much.
- **`projects_create_external_service`** Adds an external or subcontractor service line to a project.
- **`projects_create_material`** Adds a material line to a project.
- **`projects_create_pricing_group`** Adds a price group to a project, for example 'Senior consultant' at 1450 an hour.
- **`projects_create_risk`** Adds a risk to a project.
- **`projects_delete`** Moves a project and its tasks to the recycle bin for 30 days, where they can be restored.
- **`projects_delete_billing_milestone`** Permanently deletes a billing milestone on a fixed-price project.
- **`projects_delete_document`** Permanently deletes a project's document reference.
- **`projects_delete_external_service`** Permanently deletes an external or subcontractor service line from a project, lowering its external cost.
- **`projects_delete_material`** Permanently deletes a material line from a project, lowering its material cost.
- **`projects_delete_pricing_group`** Permanently deletes a price group from a project.
- **`projects_delete_risk`** Permanently deletes a project risk and its history.
- **`projects_get`** Lists the projects the signed-in user can see in project management.
- **`projects_get_billing_plan`** Lists the billing milestones (instalment plan) of a fixed-price project.
- **`projects_get_external_services`** Lists a project's external and subcontractor service lines with budgeted and adjusted cost and markup.
- **`projects_get_finance`** Lists stored project finance snapshots, newest first.
- **`projects_get_financials`** Returns one project's finances: budget, spent to date, expected cost at completion, revenue, profit and forecast margin.
- **`projects_get_invoicing`** Returns a project's invoicing settings, or null when the project has none yet.
- **`projects_get_materials`** Lists a project's material lines with markup and billable flags.
- **`projects_get_pricing_groups`** Lists a project's price groups with their hourly rates and the employees in each.
- **`projects_get_risks`** Lists risks with the project's title and the owner's name.
- **`projects_get_team_allocation`** Lists a project's employees with their bookings.
- **`projects_reactivate`** Reopens a completed or archived project and overwrites its end date with new_end_date (after today).
- **`projects_remove_team_member`** Removes an employee from a project team, with their price group on the project.
- **`projects_restore`** Restores a project from the recycle bin.
- **`projects_unassign_pricing_group`** Takes a project employee out of their price group, keeping them on the project.
- **`projects_update`** Overwrites the fields passed on a project, including budgets.
- **`projects_update_billing_milestone`** Overwrites the trigger, date or amount of a pending billing milestone.
- **`projects_update_external_service`** Overwrites the fields passed on an external or subcontractor service line.
- **`projects_update_invoicing`** Creates or overwrites a project's invoicing settings.
- **`projects_update_material`** Overwrites the fields passed on a material line.
- **`projects_update_pricing_group`** Overwrites a price group's name or hourly rate.
- **`projects_update_risk`** Overwrites the fields passed on a project risk.
- **`projects_update_team_member`** Overwrites an employee's booking on a project.

## Tasks

Tasks on projects, and the dependencies between them.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `tasks_add_dependency` | write | `tasks.edit` |  |  |
| `tasks_create` | write | `tasks.create` |  |  |
| `tasks_delete` | write | none |  | deletes, recoverable for 30 days, admin only |
| `tasks_get` | read | `tasks.view` |  |  |
| `tasks_get_dependencies` | read | `tasks.view` |  |  |
| `tasks_remove_dependency` | write | `tasks.edit` |  | deletes permanently, confirmation required |
| `tasks_restore` | write | none |  | admin only |
| `tasks_update` | write | `tasks.edit` |  | overwrites or unlinks |

- **`tasks_add_dependency`** Links two tasks: waiting_on (task_id cannot start until depends_on_task_id is Done), blocks, or related.
- **`tasks_create`** Adds a task to a project.
- **`tasks_delete`** Moves a task to the recycle bin for 30 days, where it can be restored.
- **`tasks_get`** Lists tasks.
- **`tasks_get_dependencies`** Lists every link of one task in both directions: what it waits on, what waits on it, and related tasks.
- **`tasks_remove_dependency`** Permanently removes one link between two tasks; both tasks stay.
- **`tasks_restore`** Restores a task from the recycle bin.
- **`tasks_update`** Overwrites the fields passed on a task.

## Time and expenses

Registering hours, approving them, and out-of-pocket expenses.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `timelog_add_expense` | write | none |  |  |
| `timelog_approve_expense` | write | none |  |  |
| `timelog_approve_time` | write | none |  |  |
| `timelog_delete_entry` | write | none |  | deletes permanently, confirmation required |
| `timelog_delete_expense` | write | none |  | deletes permanently, confirmation required |
| `timelog_get_activity_types` | read | none |  |  |
| `timelog_get_entries` | read | none |  |  |
| `timelog_get_expenses` | read | none |  |  |
| `timelog_get_loggable_projects` | read | none |  |  |
| `timelog_log_time` | write | none |  |  |
| `timelog_recalculate_cost` | write | none |  | admin only |
| `timelog_update_entry` | write | none |  | overwrites or unlinks |
| `timelog_update_expense` | write | none |  | overwrites or unlinks |

- **`timelog_add_expense`** Adds an expense for the signed-in user, optionally on a project.
- **`timelog_approve_expense`** Approves a SUBMITTED expense that the signed-in user approves in the app (admin, department manager or the step's approver).
- **`timelog_approve_time`** Approves a SUBMITTED time entry that the signed-in user approves in the app (admin, department manager or the step's approver).
- **`timelog_delete_entry`** Permanently deletes one or more time entries (time_entry_ids for a batch).
- **`timelog_delete_expense`** Permanently deletes one or more expenses (expense_ids for a batch).
- **`timelog_get_activity_types`** Lists the workspace's internal activities (activity types) used for time without a project, expenses and manual bookings.
- **`timelog_get_entries`** Lists the time entries the signed-in user sees in the app: own, departments managed, approval flow, own projects, or all for admins.
- **`timelog_get_expenses`** Lists the expenses the signed-in user sees in the app: own, departments managed, approval flow, own projects, or all for admins.
- **`timelog_get_loggable_projects`** Lists the projects where the signed-in user is on the team and can register project time, each with the tasks time can be registered on (tasks: id, title, status).
- **`timelog_log_time`** Registers a time entry for the signed-in user, or for another employee via employee_id (admins only, as in the app).
- **`timelog_recalculate_cost`** Sets the cost price on time entries whose historical_cost_price_per_hour is 0 or empty, using the employee's cost price on the entry's date.
- **`timelog_update_entry`** Overwrites the fields passed on a DRAFT or REJECTED time entry.
- **`timelog_update_expense`** Overwrites the fields passed on an expense: own, or anyone's for an admin.

## Approvals

What waits for your approval: time, expenses and time off.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `approvals_get` | read | none |  |  |

- **`approvals_get`** Returns what waits for the signed-in user's approval, as on the Approvals page: counts of submitted time (weeks and entries), expenses and time off requests, and the waiting items.

## Time off

Time off requests, balances and types. Read only.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `timeoff_get` | read | none |  |  |

- **`timeoff_get`** Lists one employee's time off requests (default: the signed-in user), newest first, with the time off types of the workspace and the employee's balances today.

## Resource planning

Allocating people across projects over time.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `resources_create_allocation` | write | `resources.create` |  |  |
| `resources_delete_allocation` | write | `resources.delete` |  | deletes permanently, confirmation required |
| `resources_get` | read | `resources.view` |  |  |
| `resources_update_allocation` | write | `resources.edit` |  | overwrites or unlinks |

- **`resources_create_allocation`** Adds a booking on an internal activity (not a project).
- **`resources_delete_allocation`** Permanently deletes a booking on an internal activity.
- **`resources_get`** Lists bookings from two sources: manual bookings on internal activities and project team bookings, with the employee's name and, for projects, title and status.
- **`resources_update_allocation`** Overwrites the fields passed on a booking on an internal activity.

## HR

Employees and the workspace's own roles.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `hr_create_employee` | write | none |  |  |
| `hr_get_employees` | read | `hr.view` |  |  |
| `hr_get_roles` | read | `hr.view` |  |  |
| `hr_update_employee` | write | none |  | overwrites or unlinks |

- **`hr_create_employee`** Adds an employee.
- **`hr_get_employees`** Lists employees with weekly_hours, and the workspace's work week in meta (full-time weekly hours, working days, week start).
- **`hr_get_roles`** Lists the roles defined in the workspace under role management.
- **`hr_update_employee`** Overwrites the fields passed on an employee.

## Proposals

Proposal documents. Read-only through MCP, by choice.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `proposals_get` | read | `offers.view` |  |  |

- **`proposals_get`** Lists proposals with their status and e-signature state.

## Contracts

Contracts attached to deals and projects.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `contracts_create` | write | `contracts.create` |  |  |
| `contracts_get` | read | `contracts.view` |  |  |
| `contracts_update` | write | `contracts.edit` |  | overwrites or unlinks |

- **`contracts_create`** Adds a contract agreed outside the proposal and e-signature flow (marked is_manual).
- **`contracts_get`** Lists contracts.
- **`contracts_update`** Overwrites the fields passed on a contract.

## Notes

Notes with @-mentions on a lead, deal, contact or task.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `notes_create` | write | `<parent>.edit` |  |  |
| `notes_delete` | write | `<parent>.edit` |  | deletes permanently, confirmation required |
| `notes_get` | read | `<parent>.view` |  |  |
| `notes_update` | write | `<parent>.edit` |  | overwrites or unlinks |

- **`notes_create`** Adds a note to a lead, deal, contact or task.
- **`notes_delete`** Permanently deletes the signed-in user's own note and its mentions.
- **`notes_get`** Lists the notes on a lead, deal, contact or task, newest first, with the author's name and tagged colleagues.
- **`notes_update`** Overwrites the text of the signed-in user's own note.

## Notifications

Your own notifications, and messages to colleagues.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `notifications_delete` | write | none |  | deletes permanently, confirmation required |
| `notifications_get` | read | none |  |  |
| `notifications_mark_read` | write | none |  |  |
| `notifications_send` | write | none |  |  |

- **`notifications_delete`** Permanently deletes the signed-in user's own notifications.
- **`notifications_get`** Lists the signed-in user's own notifications, newest first, with unread_count.
- **`notifications_mark_read`** Marks the signed-in user's own notifications as read: notification_ids, or all true for every unread one.
- **`notifications_send`** Sends an in-app notification to colleagues in the workspace (recipient employee ids).

## Reports

Finished reports rather than raw rows.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `reports_get` | read | `reports.view`, `crm.view` |  |  |

- **`reports_get`** Returns server-side reports on time, revenue, pipeline and utilisation.

## Recycle bin

Deleted records, kept for 30 days.

| Tool | Access | Permission | Project right | Notes |
| --- | --- | --- | --- | --- |
| `list_trash` | read | none |  | admin only |

- **`list_trash`** Lists records in the recycle bin (leads, deals, contacts, tasks, projects).

## Keeping this file honest

`data/tools.json` is generated in the product repository from the live tool definitions and the permission gate in each handler, and copied here. `TOOLS.md` is rendered from it by `scripts/build-tools-md.mjs`. Nothing in this file is written by hand, so a tool that changes in the server changes here rather than quietly disagreeing with it.

```bash
node scripts/build-tools-md.mjs --check   # fails if TOOLS.md is stale
```
