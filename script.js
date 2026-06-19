/* ==========================================================================
   NEBULA TODO // CORE LOGIC & STATE ENGINE
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // 1. STATE MANAGEMENT
    // ======================================================================
    let tasks = [];
    let currentFilter = 'all'; // 'all', 'pending', 'completed'
    let currentSort = 'date-asc'; // 'date-asc', 'date-desc', 'priority-desc', 'priority-asc', 'created-desc'
    let searchQuery = '';

    // Circular Progress Constant
    const RING_CIRCUMFERENCE = 201.06; // 2 * PI * r (r=32)

    // Default tasks for premium initial onboarding
    const defaultTasks = [
        {
            id: 'task-def-1',
            text: 'Configure the Nebula quantum dashboard interface',
            priority: 'high',
            dueDate: getLocalDateString(),
            dueTime: '18:00',
            completed: false,
            createdAt: Date.now() - 3600000 * 3 // 3 hours ago
        },
        {
            id: 'task-def-2',
            text: 'Review documentation & test responsive layouts',
            priority: 'medium',
            dueDate: getLocalDateString(1), // Tomorrow
            dueTime: '10:00',
            completed: false,
            createdAt: Date.now() - 3600000 * 2 // 2 hours ago
        },
        {
            id: 'task-def-3',
            text: 'Initialize local storage sync capabilities',
            priority: 'low',
            dueDate: getLocalDateString(),
            dueTime: '12:00',
            completed: true,
            createdAt: Date.now() - 3600000 * 5 // 5 hours ago
        }
    ];

    // 2. DOM ELEMENT SELECTORS
    // ======================================================================
    // Forms & Inputs
    const addTaskForm = document.getElementById('add-task-form');
    const taskInput = document.getElementById('task-input');
    const taskDate = document.getElementById('task-date');
    const taskTime = document.getElementById('task-time');
    const searchInput = document.getElementById('search-input');
    const sortSelect = document.getElementById('sort-select');

    // Display Lists
    const pendingTasksList = document.getElementById('pending-tasks-list');
    const completedTasksList = document.getElementById('completed-tasks-list');
    const emptyState = document.getElementById('empty-state');

    // Count Badges & Counters
    const statTotal = document.getElementById('stat-total');
    const statPending = document.getElementById('stat-pending');
    const statCompleted = document.getElementById('stat-completed');
    const statToday = document.getElementById('stat-today');
    const pendingListCount = document.getElementById('pending-list-count');
    const completedListCount = document.getElementById('completed-list-count');
    const badgeAll = document.getElementById('badge-all');
    const badgePending = document.getElementById('badge-pending');
    const badgeCompleted = document.getElementById('badge-completed');

    // Circular Progress elements
    const progressCircle = document.getElementById('progress-circle');
    const progressPercentage = document.getElementById('progress-percentage');
    const progressStatus = document.getElementById('progress-status');

    // Edit Modal Elements
    const editModal = document.getElementById('edit-modal');
    const editTaskForm = document.getElementById('edit-task-form');
    const editTaskId = document.getElementById('edit-task-id');
    const editTaskInput = document.getElementById('edit-task-input');
    const editTaskDate = document.getElementById('edit-task-date');
    const editTaskTime = document.getElementById('edit-task-time');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const cancelEditBtn = document.getElementById('cancel-edit-btn');

    // Filter Buttons
    const filterBtns = document.querySelectorAll('.filter-btn');

    // 3. DATE HELPER FUNCTIONS
    // ======================================================================
    function getLocalDateString(offsetDays = 0) {
        const date = new Date();
        if (offsetDays !== 0) {
            date.setDate(date.getDate() + offsetDays);
        }
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, '0');
        const dd = String(date.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    function formatDisplayDate(dateStr) {
        if (!dateStr) return '';
        const parts = dateStr.split('-');
        const date = new Date(parts[0], parts[1] - 1, parts[2]);
        
        // Check if date is today, tomorrow, or yesterday
        const todayStr = getLocalDateString();
        const tomorrowStr = getLocalDateString(1);
        const yesterdayStr = getLocalDateString(-1);

        if (dateStr === todayStr) return 'Today';
        if (dateStr === tomorrowStr) return 'Tomorrow';
        if (dateStr === yesterdayStr) return 'Yesterday';

        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    }

    function formatDisplayTime(timeStr) {
        if (!timeStr) return '';
        const [hours, minutes] = timeStr.split(':');
        const hrs = parseInt(hours, 10);
        const ampm = hrs >= 12 ? 'PM' : 'AM';
        const formattedHrs = hrs % 12 || 12;
        return `${formattedHrs}:${minutes} ${ampm}`;
    }

    // 4. STORAGE SYNCHRONIZATION
    // ======================================================================
    function loadTasks() {
        const stored = localStorage.getItem('nebula_tasks');
        if (stored) {
            try {
                tasks = JSON.parse(stored);
            } catch (e) {
                console.error("Error parsing localStorage items", e);
                tasks = [...defaultTasks];
            }
        } else {
            // First time loading, populate with onboarding defaults
            tasks = [...defaultTasks];
            saveTasks();
        }
    }

    function saveTasks() {
        localStorage.setItem('nebula_tasks', JSON.stringify(tasks));
        updateStats();
    }

    // 5. STATS & EFFICIENCY CALCULATOR
    // ======================================================================
    function updateStats() {
        const total = tasks.length;
        const pending = tasks.filter(t => !t.completed).length;
        const completed = tasks.filter(t => t.completed).length;
        
        const todayStr = getLocalDateString();
        const dueToday = tasks.filter(t => t.dueDate === todayStr && !t.completed).length;

        // Update Text Counters
        statTotal.textContent = total;
        statPending.textContent = pending;
        statCompleted.textContent = completed;
        statToday.textContent = dueToday;

        badgeAll.textContent = total;
        badgePending.textContent = pending;
        badgeCompleted.textContent = completed;

        // Efficiency Percentage circular loader
        const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
        progressPercentage.textContent = `${percentage}%`;

        // Radial offset calculation
        const offset = RING_CIRCUMFERENCE - (percentage / 100) * RING_CIRCUMFERENCE;
        progressCircle.style.strokeDashoffset = offset;

        // Status message triggers
        let statusMsg = "System Idle";
        if (total > 0) {
            if (percentage === 0) {
                statusMsg = "System Online";
            } else if (percentage < 40) {
                statusMsg = "Operations Started";
            } else if (percentage < 75) {
                statusMsg = "Optimal Pipeline Flow";
            } else if (percentage < 100) {
                statusMsg = "High Efficiency Achieved";
            } else {
                statusMsg = "System Fully Optimised";
            }
        }
        progressStatus.textContent = statusMsg;

        // Check active counts for lists headers
        pendingListCount.textContent = `${pending} active`;
        completedListCount.textContent = `${completed} archived`;
    }

    // 6. TASK CRUD ENGINE
    // ======================================================================
    function generateTaskId() {
        return 'task-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now();
    }

    function createNewTask(text, date, time, priority) {
        const newTask = {
            id: generateTaskId(),
            text: text.trim(),
            priority: priority,
            dueDate: date || '',
            dueTime: time || '',
            completed: false,
            createdAt: Date.now()
        };
        tasks.push(newTask);
        saveTasks();
        renderTasks();
    }

    function toggleTaskState(id) {
        const taskElement = document.querySelector(`[data-id="${id}"]`);
        if (taskElement) {
            taskElement.classList.add('animate-out');
            
            // Wait for completion animation before toggling logic
            setTimeout(() => {
                const task = tasks.find(t => t.id === id);
                if (task) {
                    task.completed = !task.completed;
                    saveTasks();
                    renderTasks();
                }
            }, 300);
        }
    }

    function deleteTask(id) {
        const taskElement = document.querySelector(`[data-id="${id}"]`);
        if (taskElement) {
            taskElement.classList.add('animate-out');
            
            // Wait for scale/translate animation before updating state
            setTimeout(() => {
                tasks = tasks.filter(t => t.id !== id);
                saveTasks();
                renderTasks();
            }, 300);
        }
    }

    function updateTaskDetails(id, text, date, time, priority) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.text = text.trim();
            task.dueDate = date || '';
            task.dueTime = time || '';
            task.priority = priority;
            saveTasks();
            renderTasks();
        }
    }

    // 7. EDIT MODAL INTERACTIONS
    // ======================================================================
    function openModal(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            editTaskId.value = task.id;
            editTaskInput.value = task.text;
            editTaskDate.value = task.dueDate;
            editTaskTime.value = task.dueTime;
            
            // Uncheck other options first
            document.querySelectorAll('input[name="edit-priority"]').forEach(radio => {
                radio.checked = radio.value === task.priority;
            });

            editModal.classList.remove('hidden');
            document.body.style.overflow = 'hidden'; // Lock background scroll
        }
    }

    function closeModal() {
        editModal.classList.add('hidden');
        document.body.style.overflow = 'auto'; // Unlock background scroll
        editTaskForm.reset();
    }

    // 8. SEARCH, FILTER & SORT MATRIX
    // ======================================================================
    const priorityWeight = { high: 3, medium: 2, low: 1 };

    function getProcessedTasks() {
        // Step A: Search Filtering
        let list = tasks.filter(task => {
            return task.text.toLowerCase().includes(searchQuery.toLowerCase());
        });

        // Step B: Filter Buttons Toggle
        if (currentFilter === 'pending') {
            list = list.filter(task => !task.completed);
        } else if (currentFilter === 'completed') {
            list = list.filter(task => task.completed);
        }

        // Step C: Sorting Strategy
        list.sort((a, b) => {
            switch (currentSort) {
                case 'date-asc': // Earliest due date first
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    if (a.dueDate !== b.dueDate) {
                        return a.dueDate.localeCompare(b.dueDate);
                    }
                    return (a.dueTime || '23:59').localeCompare(b.dueTime || '23:59');

                case 'date-desc': // Latest due date first
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    if (a.dueDate !== b.dueDate) {
                        return b.dueDate.localeCompare(a.dueDate);
                    }
                    return (b.dueTime || '00:00').localeCompare(a.dueTime || '00:00');

                case 'priority-desc': // High to Low
                    if (priorityWeight[b.priority] !== priorityWeight[a.priority]) {
                        return priorityWeight[b.priority] - priorityWeight[a.priority];
                    }
                    return b.createdAt - a.createdAt;

                case 'priority-asc': // Low to High
                    if (priorityWeight[a.priority] !== priorityWeight[b.priority]) {
                        return priorityWeight[a.priority] - priorityWeight[b.priority];
                    }
                    return b.createdAt - a.createdAt;

                case 'created-desc':
                default:
                    return b.createdAt - a.createdAt;
            }
        });

        return list;
    }

    // 9. RENDERING SYSTEM
    // ======================================================================
    function renderTasks() {
        // Get sorted, searched and filtered tasks list
        const processed = getProcessedTasks();
        
        // Clear list containers
        pendingTasksList.innerHTML = '';
        completedTasksList.innerHTML = '';

        const pending = processed.filter(t => !t.completed);
        const completed = processed.filter(t => t.completed);

        // Show/hide empty state container
        if (processed.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
        }

        // Render Pending List Items
        pending.forEach(task => {
            const card = createTaskCard(task);
            pendingTasksList.appendChild(card);
        });

        // Render Completed List Items
        completed.forEach(task => {
            const card = createTaskCard(task);
            completedTasksList.appendChild(card);
        });
    }

    function createTaskCard(task) {
        // Card wrapper
        const card = document.createElement('div');
        card.className = `task-card prio-${task.priority} animate-in`;
        if (task.completed) {
            card.classList.add('completed');
        }
        card.setAttribute('data-id', task.id);

        // Custom checkbox template
        const checkboxWrap = document.createElement('label');
        checkboxWrap.className = 'checkbox-container';
        
        const checkboxInput = document.createElement('input');
        checkboxInput.type = 'checkbox';
        checkboxInput.checked = task.completed;
        checkboxInput.addEventListener('change', () => toggleTaskState(task.id));

        const checkmark = document.createElement('span');
        checkmark.className = 'checkmark';

        checkboxWrap.appendChild(checkboxInput);
        checkboxWrap.appendChild(checkmark);
        card.appendChild(checkboxWrap);

        // Task Content section
        const contentDiv = document.createElement('div');
        contentDiv.className = 'task-content';

        const titleSpan = document.createElement('span');
        titleSpan.className = 'task-title';
        titleSpan.textContent = task.text;
        contentDiv.appendChild(titleSpan);

        // Meta Badges
        const metaDiv = document.createElement('div');
        metaDiv.className = 'task-meta';

        // 1. Priority badge
        const prioBadge = document.createElement('span');
        prioBadge.className = `meta-badge priority-${task.priority}`;
        prioBadge.innerHTML = `<i class="fa-solid ${task.priority === 'high' ? 'fa-angle-up' : task.priority === 'medium' ? 'fa-minus' : 'fa-angle-down'}"></i> ${task.priority}`;
        metaDiv.appendChild(prioBadge);

        // 2. Due Date and time badge
        if (task.dueDate) {
            const dateBadge = document.createElement('span');
            
            // Check if due date is today to toggle neon red pulses
            const isToday = task.dueDate === getLocalDateString();
            dateBadge.className = `meta-badge date-badge ${isToday && !task.completed ? 'today-badge' : ''}`;
            
            let timeStr = task.dueTime ? ` @ ${formatDisplayTime(task.dueTime)}` : '';
            dateBadge.innerHTML = `<i class="fa-regular fa-clock"></i> ${formatDisplayDate(task.dueDate)}${timeStr}`;
            metaDiv.appendChild(dateBadge);
        }

        contentDiv.appendChild(metaDiv);
        card.appendChild(contentDiv);

        // Actions button group
        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'task-actions';

        // Edit button (only if task is not completed)
        if (!task.completed) {
            const editBtn = document.createElement('button');
            editBtn.className = 'action-btn edit-btn';
            editBtn.innerHTML = '<i class="fa-regular fa-pen-to-square"></i>';
            editBtn.setAttribute('title', 'Re-engineer task');
            editBtn.addEventListener('click', () => openModal(task.id));
            actionsDiv.appendChild(editBtn);
        }

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'action-btn delete-btn';
        deleteBtn.innerHTML = '<i class="fa-regular fa-trash-can"></i>';
        deleteBtn.setAttribute('title', 'Purge task');
        deleteBtn.addEventListener('click', () => deleteTask(task.id));
        actionsDiv.appendChild(deleteBtn);

        card.appendChild(actionsDiv);

        return card;
    }

    // 10. EVENT LISTENERS & BINDINGS
    // ======================================================================
    
    // Add task submit
    addTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = taskInput.value;
        const date = taskDate.value;
        const time = taskTime.value;
        const priority = document.querySelector('input[name="priority"]:checked').value;

        createNewTask(text, date, time, priority);
        
        // Reset only values, maintain medium radio button default selection
        taskInput.value = '';
        taskDate.value = '';
        taskTime.value = '';
        document.getElementById('prio-medium').checked = true;
    });

    // Realtime search query filtering
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        renderTasks();
    });

    // Filter Buttons selector bindings
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter');
            renderTasks();
        });
    });

    // Sorting select option changes
    sortSelect.addEventListener('change', (e) => {
        currentSort = e.target.value;
        renderTasks();
    });

    // Edit modal form submission
    editTaskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = editTaskId.value;
        const text = editTaskInput.value;
        const date = editTaskDate.value;
        const time = editTaskTime.value;
        const priority = document.querySelector('input[name="edit-priority"]:checked').value;

        updateTaskDetails(id, text, date, time, priority);
        closeModal();
    });

    // Close modal triggers
    closeModalBtn.addEventListener('click', closeModal);
    cancelEditBtn.addEventListener('click', closeModal);
    editModal.addEventListener('click', (e) => {
        if (e.target === editModal) {
            closeModal();
        }
    });

    // Close modal on escape key
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !editModal.classList.contains('hidden')) {
            closeModal();
        }
    });

    // 11. BOOTSTRAP INITIALIZATION
    // ======================================================================
    loadTasks();
    updateStats();
    renderTasks();
});
