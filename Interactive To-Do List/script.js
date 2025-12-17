const taskInput = document.getElementById('new-task');
    const addBtn = document.getElementById('add-task');
    const taskList = document.getElementById('task-list');
    const emptyMessage = document.getElementById('empty-message');

    // Load tasks from localStorage on page load
    function loadTasks() {
      const tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
      tasks.forEach(task => addTaskToDOM(task.text, task.completed, task.id));
      updateEmptyMessage();
    }

    // Save tasks to localStorage
    function saveTasks() {
      const tasks = [];
      document.querySelectorAll('li').forEach(li => {
        tasks.push({
          id: li.dataset.id,
          text: li.querySelector('.task-text').textContent,
          completed: li.classList.contains('completed')
        });
      });
      localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    // Add task to DOM
    function addTaskToDOM(text, completed = false, id = Date.now()) {
      const li = document.createElement('li');
      li.dataset.id = id;
      if (completed) li.classList.add('completed');

      li.innerHTML = `
        <span class="task-text">${text}</span>
        <div class="actions">
          <button class="edit" title="Edit">✏️</button>
          <button class="delete" title="Delete">🗑️</button>
        </div>
      `;

      // Toggle completed
      li.querySelector('.task-text').addEventListener('click', () => {
        li.classList.toggle('completed');
        saveTasks();
      });

      // Edit task
      li.querySelector('.edit').addEventListener('click', () => {
        const span = li.querySelector('.task-text');
        const currentText = span.textContent;
        const input = document.createElement('input');
        input.type = 'text';
        input.value = currentText;
        input.style.width = '100%';
        input.style.padding = '4px';
        input.style.fontSize = '1.1rem';

        span.replaceWith(input);
        input.focus();
        input.select();

        function finishEdit() {
          const newText = input.value.trim();
          if (newText === '') {
            li.remove();
          } else {
            const newSpan = document.createElement('span');
            newSpan.className = 'task-text';
            newSpan.textContent = newText;
            input.replaceWith(newSpan);
            newSpan.addEventListener('click', () => {
              li.classList.toggle('completed');
              saveTasks();
            });
          }
          saveTasks();
          updateEmptyMessage();
        }

        input.addEventListener('blur', finishEdit);
        input.addEventListener('keydown', e => {
          if (e.key === 'Enter') finishEdit();
          if (e.key === 'Escape') {
            input.value = currentText;
            finishEdit();
          }
        });
      });

      // Delete task
      li.querySelector('.delete').addEventListener('click', () => {
        li.remove();
        saveTasks();
        updateEmptyMessage();
      });

      taskList.appendChild(li);
    }

    // Add new task
    function addNewTask() {
      const text = taskInput.value.trim();
      if (text === '') return;

      addTaskToDOM(text);
      taskInput.value = '';
      saveTasks();
      updateEmptyMessage();
    }

    // Update empty message visibility
    function updateEmptyMessage() {
      emptyMessage.style.display = taskList.children.length === 0 ? 'block' : 'none';
    }

    // Event listeners
    addBtn.addEventListener('click', addNewTask);
    taskInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') addNewTask();
    });

    // Initialize
    loadTasks();