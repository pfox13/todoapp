// Массив со всеми разделами и задачами
let sections = [
    {
        id: 1,
        title: "Сделать сегодня",
        tasks: [
            { id: 1, text: "Купить продукты", completed: false },
            { id: 2, text: "Позвонить маме", completed: true }
        ]
    },
    {
        id: 2,
        title: "Работа",
        tasks: [
            { id: 3, text: "Написать отчет", completed: false }
        ]
    }
];

// Переменные для фильтра и новых ID
let currentFilter = "all";
let nextSectionId = 3;
let nextTaskId = 4;

// Сохраняем разделы и задачи в браузере
function saveData() {
    let data = {
        sections: sections,
        nextSectionId: nextSectionId,
        nextTaskId: nextTaskId
    };

    localStorage.setItem("taskManagerData", JSON.stringify(data));
}

// Загружаем сохранённые данные при открытии страницы
function loadData() {
    let savedData = localStorage.getItem("taskManagerData");

    if (savedData !== null) {
        try {
            let data = JSON.parse(savedData);

            if (data.sections) {
                sections = data.sections;
            }

            if (data.nextSectionId) {
                nextSectionId = data.nextSectionId;
            }

            if (data.nextTaskId) {
                nextTaskId = data.nextTaskId;
            }
        } catch (error) {
            alert("Не удалось загрузить сохранённые данные.");
        }
    }
}

// Здесь храним, что именно сейчас редактируем или удаляем
let action = "";
let selectedSectionId = null;
let selectedTaskId = null;

// Показываем разделы и задачи на странице
function render() {
    let board = document.getElementById("board");
    let searchText = document.getElementById("search-input").value.toLowerCase();

    board.innerHTML = "";

    let totalTasks = 0;
    let completedTasks = 0;

    // Перебираем все разделы
    sections.forEach(function(section) {
        let sectionElement = document.createElement("div");
        sectionElement.className = "section";

        // Заголовок раздела
        let header = document.createElement("div");
        header.className = "section-header";

        let title = document.createElement("h3");
        title.className = "section-title";
        title.textContent = section.title;

        // Кнопки изменения и удаления раздела
        let sectionButtons = document.createElement("div");
        sectionButtons.className = "section-actions";

        let editButton = document.createElement("button");
        editButton.textContent = "✏️";
        editButton.title = "Изменить раздел";
        editButton.onclick = function() {
            editSection(section.id);
        };

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "🗑️";
        deleteButton.title = "Удалить раздел";
        deleteButton.onclick = function() {
            askDeleteSection(section.id);
        };

        sectionButtons.appendChild(editButton);
        sectionButtons.appendChild(deleteButton);
        header.appendChild(title);
        header.appendChild(sectionButtons);
        sectionElement.appendChild(header);

        // Список задач этого раздела
        let taskList = document.createElement("ul");
        taskList.className = "task-list";

        section.tasks.forEach(function(task) {
            totalTasks++;

            if (task.completed) {
                completedTasks++;
            }

            // Проверяем выбранный фильтр
            if (currentFilter === "active" && task.completed) {
                return;
            }

            if (currentFilter === "completed" && !task.completed) {
                return;
            }

            // Проверяем поисковую строку
            if (!task.text.toLowerCase().includes(searchText)) {
                return;
            }

            let taskElement = document.createElement("li");
            taskElement.className = "task-item";

            if (task.completed) {
                taskElement.classList.add("completed");
            }

            // Галочка выполнения задачи
            let checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.checked = task.completed;
            checkbox.onchange = function() {
                changeTaskStatus(section.id, task.id);
            };

            let taskText = document.createElement("span");
            taskText.className = "task-text";
            taskText.textContent = task.text;

            // Кнопки изменения и удаления задачи
            let taskButtons = document.createElement("div");
            taskButtons.className = "task-actions";

            let editTaskButton = document.createElement("button");
            editTaskButton.textContent = "✏️";
            editTaskButton.title = "Изменить задачу";
            editTaskButton.onclick = function() {
                editTask(section.id, task.id);
            };

            let deleteTaskButton = document.createElement("button");
            deleteTaskButton.textContent = "✖";
            deleteTaskButton.title = "Удалить задачу";
            deleteTaskButton.onclick = function() {
                askDeleteTask(section.id, task.id);
            };

            taskButtons.appendChild(editTaskButton);
            taskButtons.appendChild(deleteTaskButton);

            taskElement.appendChild(checkbox);
            taskElement.appendChild(taskText);
            taskElement.appendChild(taskButtons);
            taskList.appendChild(taskElement);
        });

        sectionElement.appendChild(taskList);

        // Кнопка добавления задачи
        let addTaskButton = document.createElement("button");
        addTaskButton.className = "add-task-btn";
        addTaskButton.textContent = "+ Добавить задачу";
        addTaskButton.onclick = function() {
            addTask(section.id);
        };

        sectionElement.appendChild(addTaskButton);
        board.appendChild(sectionElement);
    });

    updateProgress(totalTasks, completedTasks);
}

// Считаем и показываем общий прогресс
function updateProgress(total, completed) {
    let percent = 0;

    if (total > 0) {
        percent = Math.round(completed / total * 100);
    }

    document.getElementById("progress-text").textContent = percent + "%";
    document.getElementById("progress-fill").style.width = percent + "%";
}

// Выбираем фильтр задач
function setFilter(filter, button) {
    currentFilter = filter;

    let buttons = document.querySelectorAll(".filter-btn");

    buttons.forEach(function(item) {
        item.classList.remove("active");
    });

    button.classList.add("active");
    render();
}

// Открываем окно для ввода текста
function openInputModal(title, value, newAction, sectionId, taskId) {
    action = newAction;
    selectedSectionId = sectionId;
    selectedTaskId = taskId;

    document.getElementById("modal-title").textContent = title;
    document.getElementById("modal-input").value = value;
    document.getElementById("input-modal").classList.add("active");
    document.getElementById("modal-input").focus();
}

// Закрываем окно ввода
function closeInputModal() {
    document.getElementById("input-modal").classList.remove("active");
    action = "";
    selectedSectionId = null;
    selectedTaskId = null;
}

// Сохраняем новый раздел, задачу или изменения
function saveInput() {
    let value = document.getElementById("modal-input").value.trim();

    if (value === "") {
        alert("Введите текст!");
        return;
    }

    if (action === "add-section") {
        sections.push({
            id: nextSectionId,
            title: value,
            tasks: []
        });
        nextSectionId++;
    }

    if (action === "edit-section") {
        let section = findSection(selectedSectionId);

        if (section) {
            section.title = value;
        }
    }

    if (action === "add-task") {
        let section = findSection(selectedSectionId);

        if (section) {
            section.tasks.push({
                id: nextTaskId,
                text: value,
                completed: false
            });
            nextTaskId++;
        }
    }

    if (action === "edit-task") {
        let section = findSection(selectedSectionId);

        if (section) {
            let task = findTask(section, selectedTaskId);

            if (task) {
                task.text = value;
            }
        }
    }

    saveData();
    closeInputModal();
    render();
}

// Находим раздел по его ID
function findSection(sectionId) {
    return sections.find(function(section) {
        return section.id === sectionId;
    });
}

// Находим задачу в выбранном разделе
function findTask(section, taskId) {
    return section.tasks.find(function(task) {
        return task.id === taskId;
    });
}

// Добавляем новый раздел
function addSection() {
    openInputModal("Новый раздел", "", "add-section", null, null);
}

// Изменяем название раздела
function editSection(sectionId) {
    let section = findSection(sectionId);

    if (section) {
        openInputModal("Изменить раздел", section.title, "edit-section", sectionId, null);
    }
}

// Добавляем задачу в раздел
function addTask(sectionId) {
    openInputModal("Новая задача", "", "add-task", sectionId, null);
}

// Изменяем задачу
function editTask(sectionId, taskId) {
    let section = findSection(sectionId);

    if (section) {
        let task = findTask(section, taskId);

        if (task) {
            openInputModal("Изменить задачу", task.text, "edit-task", sectionId, taskId);
        }
    }
}

// Показываем окно подтверждения удаления
function openConfirmModal(message, newAction, sectionId, taskId) {
    action = newAction;
    selectedSectionId = sectionId;
    selectedTaskId = taskId;

    document.getElementById("confirm-text").textContent = message;
    document.getElementById("confirm-modal").classList.add("active");
}

// Закрываем окно подтверждения
function closeConfirmModal() {
    document.getElementById("confirm-modal").classList.remove("active");
    action = "";
    selectedSectionId = null;
    selectedTaskId = null;
}

// Спрашиваем, точно ли нужно удалить раздел
function askDeleteSection(sectionId) {
    openConfirmModal(
        "Удалить раздел вместе со всеми задачами?",
        "delete-section",
        sectionId,
        null
    );
}

// Спрашиваем, точно ли нужно удалить задачу
function askDeleteTask(sectionId, taskId) {
    openConfirmModal(
        "Удалить эту задачу?",
        "delete-task",
        sectionId,
        taskId
    );
}

// Удаляем выбранный раздел или задачу
function deleteItem() {
    if (action === "delete-section") {
        sections = sections.filter(function(section) {
            return section.id !== selectedSectionId;
        });
    }

    if (action === "delete-task") {
        let section = findSection(selectedSectionId);

        if (section) {
            section.tasks = section.tasks.filter(function(task) {
                return task.id !== selectedTaskId;
            });
        }
    }

    saveData();
    closeConfirmModal();
    render();
}

// Меняем статус задачи на выполненную или активную
function changeTaskStatus(sectionId, taskId) {
    let section = findSection(sectionId);

    if (section) {
        let task = findTask(section, taskId);

        if (task) {
            task.completed = !task.completed;
        }
    }

    saveData();
    render();
}

// Закрываем окна при нажатии на затемнённую область
document.getElementById("input-modal").onclick = function(event) {
    if (event.target.id === "input-modal") {
        closeInputModal();
    }
};

document.getElementById("confirm-modal").onclick = function(event) {
    if (event.target.id === "confirm-modal") {
        closeConfirmModal();
    }
};

// Сохраняем текст при нажатии Enter
document.getElementById("modal-input").onkeydown = function(event) {
    if (event.key === "Enter") {
        saveInput();
    }
};

// Загружаем сохранённые данные и показываем задачи
loadData();
render();
