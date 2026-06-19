# Nebula // Task Planner - Modern Glassmorphism To-Do List Web App

Welcome to **Nebula // Task Planner**, a high-fidelity, futuristic task management web application engineered with a clean, dark glassmorphic design system. 

This project was built as a solution for **SkillCraft Technology Web Development Internship Task 4**:
> *"Develop a basic to-do app that enables a user to add and maintain tasks. Allow users to add/organize items in lists, mark them completed, edit them, and set date & time of tasks."*

---

## 🌟 Key Features

### 1. Advanced Task Operations (CRUD)
*   **Deploy (Add)**: Create new tasks with optional details like title, due dates, due times, and priority levels.
*   **Re-engineer (Edit)**: Edit active tasks using a smooth, overlay glassmorphism modal to alter task descriptions, priorities, dates, or times.
*   **Archive (Toggle)**: Check off tasks to move them automatically to the completed logs with a strike-through checked visual state, or uncheck them to return them to the active pipeline.
*   **Purge (Delete)**: Instantly delete any task with smooth slide-out and scale transitions.

### 2. Temporal Metadata & Scheduling
*   **Due Dates & Times**: Schedule exact completion targets for every item.
*   **Dynamic Date Formatting**: Automatically detects and prints user-friendly relative targets like "Today", "Tomorrow", or "Yesterday" instead of plain timestamps.
*   **Urgency Radar**: Highlights tasks due today with a neon pink glowing alert pulsing badge.

### 3. Smart Task Organization & Stats
*   **Efficiency Stats**: A custom SVG circular loader tracking task completion percentage and displaying appropriate operational states (e.g. *Optimal Pipeline Flow*).
*   **Contextual Counters**: Real-time status tags for Total, Active, Completed, and Today's pending tasks.
*   **Sorting Modes**: Sort your queue dynamically by:
    *   Due Date (Earliest First / Latest First)
    *   Priority (High to Low / Low to High)
    *   Date Created (Newest First)

### 4. Interactive Search & Filtering
*   **Fuzzy Search**: Real-time text search that queries titles on keystroke.
*   **Filter Triggers**: Toggle task list sections seamlessly:
    *   `All`: Displays the entire pipeline.
    *   `Pending`: Only shows tasks that require attention.
    *   `Completed`: Accesses archives of completed logs.

### 5. Persistent Memory
*   **LocalStorage Sync**: Automatically backups all actions in the user's browser, preventing data losses upon refreshes or page closings.

### 6. Immersive Visual Design
*   **Glassmorphic Layout**: Semi-transparent boxes with glowing boundaries and rich backdrop blurs.
*   **Futuristic Accent Accents**: Beautiful neon indicators highlighting high (rose), medium (amber), and low (cyan) priorities.
*   **Responsive Fluidity**: Scalable grid layouts adjusting to Desktop, Tablet, and Mobile displays down to 320px width.

---

## 🛠️ Technologies Used
*   **Core Structure**: HTML5 (Semantic elements)
*   **Styling**: Custom CSS3 variables, Flexbox, Grid, Backdrop-filters, and keyframe animations
*   **Logic**: Vanilla JavaScript ES6 (Object-oriented state management, LocalStorage APIs, SVG styling controls)
*   **Typography**: *Outfit* & *Inter* via Google Fonts API
*   **Icons**: FontAwesome Icons CDN

---

## 📂 File Architecture
The project is built cleanly with no extraneous tools or framework overhead:
```
intership4/
│
├── index.html     # Page architecture, metadata elements, and layout containers.
├── style.css      # Custom design tokens, glass panels, animations, and media queries.
├── script.js      # App state handlers, CRUD execution, filtering, and stats calculators.
└── README.md      # Project overview and run guides (this document).
```

---

## 🚀 How to Run Locally

You do not need to install complex dependencies or configure compilers. Just follow these quick instructions:

1.  **Clone or navigate** to the `intership4/` directory.
2.  **Open** the `index.html` file directly in any modern browser (Chrome, Firefox, Safari, Edge, etc.):
    *   *Mac*: Right-click `index.html` and select **Open With** -> **Google Chrome** (or your browser of choice).
    *   *Alternative*: Double-click on `index.html` in your finder workspace.
3.  **Optional Dev Server**: If you want to run it via a local development server:
    *   Run `npx serve` or use VS Code's **Live Server** extension to launch a hot-reloaded instance.
