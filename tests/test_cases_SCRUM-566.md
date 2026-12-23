# QA Test Cases & Spec Coverage for SCRUM-566

**Feature / Story**: Build a simple task tracker application  
**Jira Issue**: SCRUM-566  
**Scope**: Full-Stack (FastAPI Backend + React Frontend)

## Test Cases Table

| Test Case ID | Description / Input | Expected Output | Spec Coverage |
| :--- | :--- | :--- | :--- |
| **TC-BE-01** | **Create Task with Valid Title**: Send `POST /api/v1/tasks` with payload `{"title": "Buy groceries", "description": "Milk, eggs, bread"}`. | HTTP 201 Created. Response returns JSON with generated `id` (string), `title`: "Buy groceries", `description`: "Milk, eggs, bread", `is_completed`: `false`, `created_at` and `updated_at` ISO timestamps. | AC Scenario 1: Adding a new task (Backend API) |
| **TC-BE-02** | **Create Task Validation (Empty / Whitespace Title)**: Send `POST /api/v1/tasks` with `{"title": ""}` or missing required `title` field. | HTTP 422 Unprocessable Entity. Task is rejected and not added to database. | AC Scenario 1 Edge Cases: Empty task description/title validation |
| **TC-BE-03** | **List Tasks**: Seed database with multiple tasks, then send `GET /api/v1/tasks` with default pagination parameters. | HTTP 200 OK. Returns paginated response schema `TaskPageResponse` containing `items` (list of tasks), `total`, `skip`, and `limit`. | AC Scenario 1, 2, 3: Task retrieval and listing |
| **TC-BE-04** | **Get Task by ID**: Send `GET /api/v1/tasks/{task_id}` for an existing task ID. | HTTP 200 OK. Returns task object with matching `id`, `title`, and status. | AC Core requirement: Task lookup |
| **TC-BE-05** | **Mark Task as Completed**: Send `PATCH /api/v1/tasks/{task_id}` with payload `{"is_completed": true}` for an active task. | HTTP 200 OK. Returned task has `is_completed: true` and updated `updated_at` timestamp. | AC Scenario 2: Marking a task as completed (Backend API) |
| **TC-BE-06** | **Unmark / Toggle Completed Task**: Send `PATCH /api/v1/tasks/{task_id}` with payload `{"is_completed": false}` for a completed task. | HTTP 200 OK. Returned task has `is_completed: false`. | AC Scenario 2 Edge Cases: Toggle/unmark completed task |
| **TC-BE-07** | **Delete Task**: Send `DELETE /api/v1/tasks/{task_id}` for an existing task ID. | HTTP 204 No Content. Task is permanently removed from database. Subsequent `GET /api/v1/tasks/{task_id}` returns 404 Not Found. | AC Scenario 3: Deleting a task (Backend API) |
| **TC-BE-08** | **Non-Existent Task Error Handling**: Send `GET`, `PATCH`, or `DELETE` to `/api/v1/tasks/00000000-0000-0000-0000-000000000000`. | HTTP 404 Not Found with appropriate error message detail. | Scenario 3 Error Handling & Edge Cases |
| **TC-BE-09** | **Special Characters & Long Title**: Send `POST /api/v1/tasks` with title containing HTML/special chars e.g. `<script>alert('test')</script> & "quotes"`. | HTTP 201 Created. Title is stored cleanly without code execution or crashing. | Boundary & Input Sanitization |
| **TC-BE-10** | **API Health Check**: Send `GET /api/v1/health`. | HTTP 200 OK. Response body `{"status": "ok", "version": "1.0.0", "timestamp": "..."}`. | System Health & Observability |
| **TC-FE-01** | **UI Task Addition**: On the task tracker page (`/`), type `"Buy groceries"` into the input field and click the "Add Task" button. | Input field resets. New task item `"Buy groceries"` appears in the task list without page reload. | AC Scenario 1: UI adding a new task |
| **TC-FE-02** | **UI Empty Task Input Validation**: Leave the task input field empty or enter only spaces and attempt to submit. | Submission is prevented / button is disabled or validation feedback is displayed; no empty item is added to the list. | AC Scenario 1 Edge Cases: UI empty task input prevention |
| **TC-FE-03** | **UI Mark Task as Completed**: Click the checkbox / completion toggle next to the task `"Buy groceries"`. | The checkbox is checked and task title `"Buy groceries"` is visually distinguished with a strikethrough style (`line-through`). | AC Scenario 2: UI marking a task as completed |
| **TC-FE-04** | **UI Unmark Completed Task**: Click the checkbox next to the completed task `"Buy groceries"`. | The checkbox is unchecked and the strikethrough style is removed from the task text. | AC Scenario 2 Edge Cases: UI toggle completed status |
| **TC-FE-05** | **UI Delete Task**: Click the "Delete" button / trash icon next to `"Buy groceries"`. | The task item is removed from the UI list permanently. | AC Scenario 3: UI deleting a task |
| **TC-FE-06** | **UI Filter Views**: Click between 'All', 'Active', and 'Completed' tabs. | Task list filters dynamically: 'Active' shows only incomplete tasks, 'Completed' shows only checked tasks, and 'All' shows all tasks. | UI Design Spec / Component Inventory: TaskFilterTabs |
