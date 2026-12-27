# Database Design: SprintFlow

**Database:** MongoDB Atlas  
**ODM:** Mongoose  

---

## 1. Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ PROJECT : "owns (owner)"
    USER }o--o{ PROJECT : "collaborates (members)"
    USER ||--o{ TASK : "creates (createdBy)"
    USER ||--o{ TASK : "assigned (assignedTo)"
    PROJECT ||--o{ TASK : "contains (project)"
    TASK ||--o{ COMMENT : "has (task)"
    USER ||--o{ COMMENT : "writes (author)"
    PROJECT ||--o{ ACTIVITY : "tracks (project)"
    USER ||--o{ ACTIVITY : "performs (user)"
    TASK ||--o{ ACTIVITY : "referenced by (relatedTask)"

    USER {
        ObjectId _id PK
        String name
        String email UK
        String password
        String jobTitle
        String bio
        String avatar
        Date createdAt
        Date updatedAt
    }

    PROJECT {
        ObjectId _id PK
        String name
        String description
        ObjectId owner FK
        ObjectId[] members FK
        Date deadline
        String status
        Date createdAt
        Date updatedAt
    }

    TASK {
        ObjectId _id PK
        String title
        String description
        ObjectId project FK
        ObjectId assignedTo FK
        ObjectId createdBy FK
        String status
        String priority
        Date dueDate
        Date createdAt
        Date updatedAt
    }

    COMMENT {
        ObjectId _id PK
        ObjectId task FK
        ObjectId author FK
        String content
        Date createdAt
        Date updatedAt
    }

    ACTIVITY {
        ObjectId _id PK
        ObjectId project FK
        ObjectId user FK
        String action
        String description
        ObjectId relatedTask FK
        Date createdAt
        Date updatedAt
    }
```

---

## 2. Collection Specifications

### 2.1 `users` (`User` Model)
| Field | Type | Required | Constraints / Validation | Default |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto | Primary Key | Auto |
| `name` | String | Yes | `trim: true`, `minlength: 2`, `maxlength: 50` | — |
| `email` | String | Yes | `unique: true`, `lowercase: true`, `trim: true`, valid email regex | — |
| `password` | String | Yes | `minlength: 6`, `select: false` (excluded from queries by default), hashed via bcrypt (10 rounds) | — |
| `jobTitle` | String | No | `trim: true`, `maxlength: 60` | `""` |
| `bio` | String | No | `trim: true`, `maxlength: 200` | `""` |
| `avatar` | String | No | `trim: true` | `""` |
| `createdAt` | Date | Auto | Mongoose `timestamps: true` | Auto |
| `updatedAt` | Date | Auto | Mongoose `timestamps: true` | Auto |

- **Indexes:** `{ email: 1 }` (Unique).

---

### 2.2 `projects` (`Project` Model)
| Field | Type | Required | Constraints / Validation | Default |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto | Primary Key | Auto |
| `name` | String | Yes | `trim: true`, `minlength: 2`, `maxlength: 100` | — |
| `description` | String | No | `trim: true`, `maxlength: 1000` | `""` |
| `owner` | ObjectId | Yes | Ref: `'User'` | — |
| `members` | [ObjectId] | No | Array of Ref: `'User'` | `[]` |
| `deadline` | Date | No | Optional project target date | `null` |
| `status` | String | Yes | Enum: `['Active', 'Completed', 'Archived']` | `'Active'` |
| `createdAt` | Date | Auto | Mongoose `timestamps: true` | Auto |
| `updatedAt` | Date | Auto | Mongoose `timestamps: true` | Auto |

- **Indexes:**
  - `{ owner: 1, status: 1 }` (fast lookup of user's owned projects)
  - `{ members: 1 }` (fast lookup of shared projects)

---

### 2.3 `tasks` (`Task` Model)
| Field | Type | Required | Constraints / Validation | Default |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto | Primary Key | Auto |
| `title` | String | Yes | `trim: true`, `minlength: 2`, `maxlength: 150` | — |
| `description` | String | No | `trim: true`, `maxlength: 2000` | `""` |
| `project` | ObjectId | Yes | Ref: `'Project'` | — |
| `assignedTo` | ObjectId | No | Ref: `'User'` (must be project `owner` or in `project.members`) | `null` |
| `createdBy` | ObjectId | Yes | Ref: `'User'` | — |
| `status` | String | Yes | Enum: `['Todo', 'In Progress', 'Done']` | `'Todo'` |
| `priority` | String | Yes | Enum: `['Low', 'Medium', 'High']` | `'Medium'` |
| `dueDate` | Date | No | Optional due date | `null` |
| `createdAt` | Date | Auto | Mongoose `timestamps: true` | Auto |
| `updatedAt` | Date | Auto | Mongoose `timestamps: true` | Auto |

- **Indexes:**
  - `{ project: 1, status: 1 }` (Kanban & project task filtering)
  - `{ project: 1, priority: 1 }` (priority filtering)
  - `{ assignedTo: 1 }` (assignee lookup)
  - `{ dueDate: 1, status: 1 }` (overdue task queries)

---

### 2.4 `comments` (`Comment` Model)
| Field | Type | Required | Constraints / Validation | Default |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto | Primary Key | Auto |
| `task` | ObjectId | Yes | Ref: `'Task'` | — |
| `author` | ObjectId | Yes | Ref: `'User'` | — |
| `content` | String | Yes | `trim: true`, `minlength: 1`, `maxlength: 1000` | — |
| `createdAt` | Date | Auto | Mongoose `timestamps: true` | Auto |
| `updatedAt` | Date | Auto | Mongoose `timestamps: true` | Auto |

- **Indexes:** `{ task: 1, createdAt: 1 }` (chronological comment loading per task).

---

### 2.5 `activities` (`Activity` Model)
| Field | Type | Required | Constraints / Validation | Default |
| :--- | :--- | :--- | :--- | :--- |
| `_id` | ObjectId | Auto | Primary Key | Auto |
| `project` | ObjectId | Yes | Ref: `'Project'` | — |
| `user` | ObjectId | Yes | Ref: `'User'` | — |
| `action` | String | Yes | Enum: `['PROJECT_CREATED', 'PROJECT_UPDATED', 'MEMBER_ADDED', 'MEMBER_REMOVED', 'TASK_CREATED', 'TASK_UPDATED', 'TASK_STATUS_CHANGED', 'TASK_DELETED', 'COMMENT_ADDED']` | — |
| `description` | String | Yes | `trim: true`, `maxlength: 300` | — |
| `relatedTask` | ObjectId | No | Ref: `'Task'` | `null` |
| `createdAt` | Date | Auto | Mongoose `timestamps: true` | Auto |
| `updatedAt` | Date | Auto | Mongoose `timestamps: true` | Auto |

- **Indexes:** `{ project: 1, createdAt: -1 }` (newest-first project activity feed).

---

## 3. Reference Strategy & Data Integrity Rules

1. **Normalized References:** All relationships use `ObjectId` references (`ref`) rather than embedding large arrays of tasks or comments inside `Project` documents, avoiding MongoDB's 16MB document limit and enabling independent pagination/indexing.
2. **Data Ownership & Authorization:**
   - A user has **Project Access** if `project.owner.equals(userId)` OR `project.members.some(m => m.equals(userId))`.
   - **Project Owner Only:** Updating project metadata, deleting the project, adding/removing members.
   - **Project Owner or Member:** Viewing project details, creating/editing/deleting tasks in the project, updating task status, posting comments, viewing project activities.
   - **Comment Deletion:** Allowed for `comment.author` OR `project.owner`.
3. **Cascade Consistency:**
   - Deleting a `Project` deletes all associated `Task`s, `Comment`s (for those tasks), and `Activity` logs.
   - Deleting a `Task` deletes all associated `Comment`s.
   - Removing a member from `project.members` sets `assignedTo: null` on any tasks in that project assigned to the removed user.
