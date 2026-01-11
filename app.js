// Daily Todo Manager - Desktop Version
'use strict';

// ============================================
// 상수
// ============================================

const STORAGE_KEY = 'dailyTodos';
const MAX_TITLE_LENGTH = 100;

// 카테고리 한글 매핑
const categoryNames = {
    work: '업무',
    personal: '개인',
    study: '공부'
};

// ============================================
// 전역 상태
// ============================================

let todos = [];
let currentFilter = 'all';

// ============================================
// LocalStorage 관리
// ============================================

/**
 * 할 일 배열을 LocalStorage에 저장
 * @param {Array} todosToSave - 저장할 할 일 배열
 */
function saveTodos(todosToSave) {
    try {
        const jsonData = JSON.stringify(todosToSave);
        localStorage.setItem(STORAGE_KEY, jsonData);
        console.log('[saveTodos] 저장 완료:', todosToSave.length + '개 항목');
    } catch (error) {
        console.error('[saveTodos] 저장 실패:', error);
    }
}

/**
 * LocalStorage에서 할 일 배열 불러오기
 * @returns {Array} 할 일 배열 (없으면 빈 배열)
 */
function loadTodos() {
    try {
        const jsonData = localStorage.getItem(STORAGE_KEY);

        if (!jsonData) {
            console.log('[loadTodos] 저장된 데이터 없음, 빈 배열 반환');
            return [];
        }

        const parsedData = JSON.parse(jsonData);
        console.log('[loadTodos] 불러오기 완료:', parsedData.length + '개 항목');
        return parsedData;
    } catch (error) {
        console.error('[loadTodos] JSON 파싱 에러:', error);
        return [];
    }
}

// ============================================
// CRUD 기능
// ============================================

/**
 * 새 할 일 추가
 * @param {string} title - 할 일 제목
 * @param {string} category - 카테고리 (work/personal/study)
 * @returns {boolean} 추가 성공 여부
 */
function addTodo(title, category) {
    // 입력값 검증: 앞뒤 공백 제거
    const trimmedTitle = title.trim();

    // 빈 문자열 불가
    if (!trimmedTitle) {
        console.warn('[addTodo] 실패: 빈 문자열');
        alert('할 일을 입력해주세요.');
        return false;
    }

    // 최대 글자수 100자 제한
    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
        console.warn('[addTodo] 실패: 글자수 초과 (' + trimmedTitle.length + '자)');
        alert(`할 일은 ${MAX_TITLE_LENGTH}자 이내로 입력해주세요.`);
        return false;
    }

    // 새 할 일 객체 생성
    const newTodo = {
        id: crypto.randomUUID(),
        title: trimmedTitle,
        category: category,
        completed: false,
        createdAt: new Date().toISOString()
    };

    // todos 배열에 추가
    todos.push(newTodo);
    console.log('[addTodo] 추가 완료:', newTodo);

    // LocalStorage 저장 및 화면 갱신
    saveTodos(todos);
    render();

    return true;
}

/**
 * 할 일 삭제
 * @param {string} id - 삭제할 할 일의 ID
 */
function deleteTodo(id) {
    const targetTodo = todos.find(t => t.id === id);

    if (!targetTodo) {
        console.warn('[deleteTodo] 실패: ID를 찾을 수 없음', id);
        return;
    }

    console.log('[deleteTodo] 삭제:', targetTodo.title);

    // 배열에서 제거
    todos = todos.filter(t => t.id !== id);

    // LocalStorage 저장 및 화면 갱신
    saveTodos(todos);
    render();
}

/**
 * 할 일 수정
 * @param {string} id - 수정할 할 일의 ID
 * @param {string} newTitle - 새 제목
 * @returns {boolean} 수정 성공 여부
 */
function editTodo(id, newTitle) {
    const targetTodo = todos.find(t => t.id === id);

    if (!targetTodo) {
        console.warn('[editTodo] 실패: ID를 찾을 수 없음', id);
        return false;
    }

    // 입력값 검증
    const trimmedTitle = newTitle.trim();

    if (!trimmedTitle) {
        console.warn('[editTodo] 실패: 빈 문자열');
        alert('할 일을 입력해주세요.');
        return false;
    }

    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
        console.warn('[editTodo] 실패: 글자수 초과');
        alert(`할 일은 ${MAX_TITLE_LENGTH}자 이내로 입력해주세요.`);
        return false;
    }

    console.log('[editTodo] 수정:', targetTodo.title, '→', trimmedTitle);

    // 제목 업데이트
    targetTodo.title = trimmedTitle;

    // LocalStorage 저장 및 화면 갱신
    saveTodos(todos);
    render();

    return true;
}

/**
 * 완료 상태 토글
 * @param {string} id - 토글할 할 일의 ID
 */
function toggleComplete(id) {
    const targetTodo = todos.find(t => t.id === id);

    if (!targetTodo) {
        console.warn('[toggleComplete] 실패: ID를 찾을 수 없음', id);
        return;
    }

    // completed 값 반전
    targetTodo.completed = !targetTodo.completed;
    console.log('[toggleComplete] 상태 변경:', targetTodo.title, '→', targetTodo.completed ? '완료' : '미완료');

    // LocalStorage 저장 및 화면 갱신
    saveTodos(todos);
    render();
}

// ============================================
// DOM 요소
// ============================================

const todoForm = document.querySelector('.todo-form');
const todoInput = document.querySelector('.todo-input');
const categorySelect = document.querySelector('.category-select');
const todoList = document.querySelector('.todo-list');
const filterButtons = document.querySelectorAll('.filter-btn');
const progressFill = document.querySelector('.progress-fill');
const progressPercent = document.querySelector('.progress-percent');

// 데스크톱 버전 추가 요소
const todoCountEl = document.querySelector('.todo-count');
const workCountEl = document.getElementById('work-count');
const personalCountEl = document.getElementById('personal-count');
const studyCountEl = document.getElementById('study-count');

// ============================================
// 이벤트 핸들러
// ============================================

/**
 * 폼 제출 처리 (추가 버튼 클릭 또는 Enter 키)
 */
function handleFormSubmit(e) {
    e.preventDefault();

    const title = todoInput.value;
    const category = categorySelect.value;

    // addTodo 호출
    const success = addTodo(title, category);

    if (success) {
        // 입력창 초기화 및 포커스
        todoInput.value = '';
        todoInput.focus();
    }
}

/**
 * 할 일 목록 클릭 이벤트 처리 (이벤트 위임)
 */
function handleTodoListClick(e) {
    const todoItem = e.target.closest('.todo-item');
    if (!todoItem) return;

    const id = todoItem.dataset.id;

    // 삭제 버튼 클릭
    if (e.target.classList.contains('delete-btn')) {
        deleteTodo(id);
        return;
    }

    // 수정 버튼 클릭
    if (e.target.classList.contains('edit-btn')) {
        startEditMode(id, todoItem);
        return;
    }

    // 수정 저장 버튼 클릭
    if (e.target.classList.contains('save-btn')) {
        const input = todoItem.querySelector('.edit-input');
        if (input) {
            editTodo(id, input.value);
        }
        return;
    }

    // 수정 취소 버튼 클릭
    if (e.target.classList.contains('cancel-btn')) {
        render(); // 원래 상태로 복원
        return;
    }
}

/**
 * 체크박스 변경 이벤트 처리 (이벤트 위임)
 */
function handleTodoListChange(e) {
    if (!e.target.classList.contains('todo-checkbox')) return;

    const todoItem = e.target.closest('.todo-item');
    if (!todoItem) return;

    const id = todoItem.dataset.id;
    toggleComplete(id);
}

/**
 * 수정 모드 시작 - 텍스트를 input으로 교체
 */
function startEditMode(id, todoItem) {
    const targetTodo = todos.find(t => t.id === id);
    if (!targetTodo) return;

    const textSpan = todoItem.querySelector('.todo-title');
    const editBtn = todoItem.querySelector('.edit-btn');
    const deleteBtn = todoItem.querySelector('.delete-btn');

    // 기존 요소 숨기기
    textSpan.style.display = 'none';
    editBtn.style.display = 'none';
    deleteBtn.style.display = 'none';

    // 입력창 생성
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'edit-input';
    input.value = targetTodo.title;
    input.maxLength = MAX_TITLE_LENGTH;

    // 저장 버튼 생성
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'save-btn';
    saveBtn.textContent = '저장';

    // 취소 버튼 생성
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'cancel-btn';
    cancelBtn.textContent = '취소';

    // 버튼 컨테이너
    const btnContainer = document.createElement('div');
    btnContainer.className = 'edit-actions';
    btnContainer.appendChild(saveBtn);
    btnContainer.appendChild(cancelBtn);

    // DOM에 추가
    textSpan.after(input);
    input.after(btnContainer);

    // 입력창 포커스 및 커서를 끝으로
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);

    // Enter 키로 저장, Escape 키로 취소
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            editTodo(id, input.value);
        } else if (e.key === 'Escape') {
            render();
        }
    });
}

// ============================================
// 필터 및 렌더링
// ============================================

/**
 * 필터 버튼 상태 업데이트
 */
function updateFilterButtons() {
    filterButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === currentFilter);
    });
}

/**
 * 필터링된 할 일 목록 가져오기
 */
function getFilteredTodos() {
    if (currentFilter === 'all') {
        return todos;
    }
    return todos.filter(todo => todo.category === currentFilter);
}

/**
 * 진행률 업데이트
 * - 전체 할 일 개수와 완료된 할 일 개수 계산
 * - 필터와 무관하게 전체 기준으로 계산
 */
function updateProgress() {
    const total = todos.length;
    const completed = todos.filter(t => t.completed).length;

    // 퍼센트 계산: 소수점 없이 정수로, 할 일 없으면 0%
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    // 프로그레스 바 너비 업데이트
    progressFill.style.width = `${percent}%`;

    // "N/M 완료 (X%)" 형식 표시
    progressPercent.textContent = `${completed}/${total} 완료 (${percent}%)`;

    // 100% 완료 시 축하 효과
    const progressSection = document.querySelector('.progress-section');
    if (percent === 100 && total > 0) {
        progressSection.classList.add('completed');
        progressFill.classList.add('completed');
    } else {
        progressSection.classList.remove('completed');
        progressFill.classList.remove('completed');
    }
}

/**
 * 카테고리별 통계 업데이트 (데스크톱 버전)
 */
function updateStats() {
    const workCount = todos.filter(t => t.category === 'work').length;
    const personalCount = todos.filter(t => t.category === 'personal').length;
    const studyCount = todos.filter(t => t.category === 'study').length;

    if (workCountEl) workCountEl.textContent = workCount;
    if (personalCountEl) personalCountEl.textContent = personalCount;
    if (studyCountEl) studyCountEl.textContent = studyCount;
}

/**
 * 할 일 개수 업데이트 (데스크톱 버전)
 */
function updateTodoCount() {
    const filteredTodos = getFilteredTodos();
    if (todoCountEl) {
        todoCountEl.textContent = `총 ${filteredTodos.length}개`;
    }
}

/**
 * 빈 상태 메시지 생성
 */
function renderEmptyState() {
    // 전체 할 일이 없는 경우
    if (todos.length === 0) {
        return '<li class="empty-state">할 일이 없습니다</li>';
    }
    // 필터 결과가 없는 경우
    return '<li class="empty-state">해당 카테고리에 할 일이 없습니다</li>';
}

/**
 * 할 일 목록 렌더링
 */
function renderTodos() {
    const filteredTodos = getFilteredTodos();

    // 빈 상태 처리
    if (filteredTodos.length === 0) {
        todoList.innerHTML = renderEmptyState();
        updateProgress();
        updateStats();
        updateTodoCount();
        return;
    }

    // ul 요소 내용 초기화 후 할 일 항목들 생성
    todoList.innerHTML = filteredTodos.map(todo => `
        <li data-id="${todo.id}" class="todo-item ${todo.category} ${todo.completed ? 'completed' : ''}">
            <input
                type="checkbox"
                class="todo-checkbox"
                ${todo.completed ? 'checked' : ''}
                aria-label="완료 표시"
            >
            <span class="category-badge ${todo.category}">${categoryNames[todo.category]}</span>
            <span class="todo-title">${escapeHtml(todo.title)}</span>
            <button type="button" class="edit-btn">수정</button>
            <button type="button" class="delete-btn">삭제</button>
        </li>
    `).join('');

    updateProgress();
    updateStats();
    updateTodoCount();
}

// render 함수를 renderTodos로 별칭 (하위 호환성)
const render = renderTodos;

/**
 * HTML 이스케이프 (XSS 방지)
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// 이벤트 리스너 등록
// ============================================

function setupEventListeners() {
    // 폼 제출 (추가 버튼 클릭 및 Enter 키)
    todoForm.addEventListener('submit', handleFormSubmit);

    // 할 일 목록 이벤트 위임 (클릭: 삭제, 수정, 저장, 취소)
    todoList.addEventListener('click', handleTodoListClick);

    // 할 일 목록 이벤트 위임 (체크박스 변경)
    todoList.addEventListener('change', handleTodoListChange);

    // 필터 버튼
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilter = btn.dataset.filter;
            updateFilterButtons();
            render();
        });
    });
}

// ============================================
// 앱 초기화
// ============================================

function init() {
    // LocalStorage에서 데이터 불러오기
    todos = loadTodos();
    console.log('[init] 앱 초기화 완료, 할 일:', todos.length + '개');

    // 이벤트 리스너 등록
    setupEventListeners();

    // 화면 렌더링
    render();
}

// DOMContentLoaded 이벤트에서 초기화
document.addEventListener('DOMContentLoaded', init);
