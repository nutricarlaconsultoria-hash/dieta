// ==================== CONFIGURAÇÃO INICIAL ====================
const STORAGE_KEYS = {
    PATIENTS: 'nutridiet_patients',
    FOODS: 'nutridiet_foods',
    DIETS: 'nutridiet_diets',
    ACTIVE_PATIENT: 'nutridiet_active_patient'
};

const FOOD_CATEGORIES = [
    { id: 'carboidratos', name: 'Carboidratos', icon: '🌾' },
    { id: 'proteinas', name: 'Proteínas', icon: '🍗' },
    { id: 'gorduras', name: 'Gorduras', icon: '🥑' },
    { id: 'legumes', name: 'Legumes', icon: '🫘' },
    { id: 'hortalicas', name: 'Hortaliças', icon: '🥬' },
    { id: 'graos', name: 'Grãos', icon: '🌽' },
    { id: 'leite_derivados', name: 'Leite e Derivados', icon: '🥛' }
];

const MEAL_TYPES = [
    { id: 'cafe_manha', name: 'Café da Manhã' },
    { id: 'almoco', name: 'Almoço' },
    { id: 'cafe_tarde', name: 'Café da Tarde' },
    { id: 'jantar', name: 'Jantar' },
    { id: 'lanches', name: 'Lanches' }
];

const DEFAULT_FOODS = [
    { id: 1, name: 'Arroz Integral', calories: 111, protein: 2.6, carbs: 23, fat: 0.9, quantity: 100, categories: ['carboidratos', 'graos'], image: '🍚' },
    { id: 2, name: 'Frango Grelhado', calories: 165, protein: 31, carbs: 0, fat: 3.6, quantity: 100, categories: ['proteinas'], image: '🍗' },
    { id: 3, name: 'Brócolis', calories: 34, protein: 2.8, carbs: 7, fat: 0.4, quantity: 100, categories: ['hortalicas'], image: '🥦' },
    { id: 4, name: 'Batata Doce', calories: 86, protein: 1.6, carbs: 20, fat: 0.1, quantity: 100, categories: ['carboidratos'], image: '🍠' },
    { id: 5, name: 'Ovo Cozido', calories: 155, protein: 13, carbs: 1.1, fat: 11, quantity: 100, categories: ['proteinas'], image: '🥚' },
    { id: 6, name: 'Azeite de Oliva', calories: 884, protein: 0, carbs: 0, fat: 100, quantity: 10, categories: ['gorduras'], image: '🫒' },
    { id: 7, name: 'Maçã', calories: 52, protein: 0.3, carbs: 14, fat: 0.2, quantity: 100, categories: ['hortalicas'], image: '🍎' },
    { id: 8, name: 'Iogurte Natural', calories: 61, protein: 3.5, carbs: 4.7, fat: 3.3, quantity: 100, categories: ['leite_derivados'], image: '🥛' },
    { id: 9, name: 'Feijão Cozido', calories: 76, protein: 5.2, carbs: 14, fat: 0.3, quantity: 100, categories: ['legumes', 'proteinas'], image: '🫘' },
    { id: 10, name: 'Pão Integral', calories: 265, protein: 9, carbs: 49, fat: 3.3, quantity: 100, categories: ['carboidratos', 'graos'], image: '🍞' },
    { id: 11, name: 'Salmão', calories: 208, protein: 20, carbs: 0, fat: 13, quantity: 100, categories: ['proteinas', 'gorduras'], image: '🐟' },
    { id: 12, name: 'Abacate', calories: 160, protein: 2, carbs: 9, fat: 15, quantity: 100, categories: ['gorduras'], image: '🥑' },
    { id: 13, name: 'Cenoura', calories: 41, protein: 0.9, carbs: 10, fat: 0.2, quantity: 100, categories: ['hortalicas'], image: '🥕' },
    { id: 14, name: 'Leite Integral', calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3, quantity: 100, categories: ['leite_derivados'], image: '🥛' },
    { id: 15, name: 'Mel', calories: 304, protein: 0.3, carbs: 82, fat: 0, quantity: 20, categories: ['carboidratos'], image: '🍯' }
];

// ==================== ESTADO GLOBAL ====================
let appState = {
    patients: [],
    foods: [],
    diets: {},
    activePatientId: null,
    selectedCategory: null,
    selectedMealForFood: null,
    selectedFoodForSubstitution: null
};

// ==================== INICIALIZAÇÃO ====================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    renderPatients();
    renderCategories();
    renderFoods();
});

function initializeApp() {
    // Carregar dados do localStorage
    appState.patients = JSON.parse(localStorage.getItem(STORAGE_KEYS.PATIENTS)) || [];
    appState.foods = JSON.parse(localStorage.getItem(STORAGE_KEYS.FOODS)) || DEFAULT_FOODS;
    appState.diets = JSON.parse(localStorage.getItem(STORAGE_KEYS.DIETS)) || {};
    appState.activePatientId = localStorage.getItem(STORAGE_KEYS.ACTIVE_PATIENT);

    // Se não houver alimentos, usar padrão
    if (appState.foods.length === 0) {
        appState.foods = DEFAULT_FOODS;
        saveToStorage(STORAGE_KEYS.FOODS, appState.foods);
    }

    // Criar dietas vazias para pacientes sem dieta
    appState.patients.forEach(patient => {
        if (!appState.diets[patient.id]) {
            appState.diets[patient.id] = { meals: {} };
            MEAL_TYPES.forEach(meal => {
                appState.diets[patient.id].meals[meal.id] = [];
            });
        }
    });
}

function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const section = link.dataset.section;
            switchSection(section);
        });
    });

    // Patients
    document.getElementById('newPatientBtn').addEventListener('click', showPatientForm);
    document.getElementById('cancelPatientBtn').addEventListener('click', hidePatientForm);
    document.getElementById('formPatient').addEventListener('submit', savePatient);

    // Foods
    document.getElementById('newFoodBtn').addEventListener('click', showFoodForm);
    document.getElementById('cancelFoodBtn').addEventListener('click', hideFoodForm);
    document.getElementById('formFood').addEventListener('submit', saveFood);

    // Diet
    document.getElementById('selectPatient').addEventListener('change', selectPatient);
    document.getElementById('addMealBtn').addEventListener('click', addMealToDiet);
    document.getElementById('foodSearch').addEventListener('input', filterFoods);

    // Modal
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', closeModal);
    });
    document.getElementById('foodModal').addEventListener('click', (e) => {
        if (e.target.id === 'foodModal') closeModal();
    });
    document.getElementById('substitutionModal').addEventListener('click', (e) => {
        if (e.target.id === 'substitutionModal') closeModal();
    });
    document.getElementById('printModal').addEventListener('click', (e) => {
        if (e.target.id === 'printModal') closeModal();
    });
    document.getElementById('formAddFood').addEventListener('submit', addFoodToMeal);

    // Populate meal select in modal
    populateMealSelect();
}

// ==================== NAVEGAÇÃO ====================
function switchSection(sectionId) {
    // Hide all sections
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });

    // Show selected section
    document.getElementById(sectionId).classList.add('active');

    // Update nav links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.section === sectionId) {
            link.classList.add('active');
        }
    });

    // Update nutrition when switching to nutrition section
    if (sectionId === 'nutrition') {
        updateNutritionDisplay();
    }
}

// ==================== PACIENTES ====================
function showPatientForm() {
    document.getElementById('patientForm').style.display = 'block';
    document.getElementById('formPatient').reset();
}

function hidePatientForm() {
    document.getElementById('patientForm').style.display = 'none';
}

function savePatient(e) {
    e.preventDefault();

    const patient = {
        id: Date.now(),
        name: document.getElementById('patientName').value,
        age: parseInt(document.getElementById('patientAge').value),
        phone: document.getElementById('patientPhone').value,
        gender: document.getElementById('patientGender').value,
        weight: parseFloat(document.getElementById('patientWeight').value),
        height: parseInt(document.getElementById('patientHeight').value),
        objective: document.getElementById('patientObjective').value,
        color: document.getElementById('patientColor').value,
        notes: document.getElementById('patientNotes').value,
        createdAt: new Date().toISOString()
    };

    appState.patients.push(patient);
    appState.diets[patient.id] = { meals: {} };
    MEAL_TYPES.forEach(meal => {
        appState.diets[patient.id].meals[meal.id] = [];
    });

    saveToStorage(STORAGE_KEYS.PATIENTS, appState.patients);
    saveToStorage(STORAGE_KEYS.DIETS, appState.diets);

    renderPatients();
    populatePatientSelect();
    hidePatientForm();
    showNotification('Paciente cadastrado com sucesso!', 'success');
}

function renderPatients() {
    const container = document.getElementById('patientsList');
    container.innerHTML = '';

    if (appState.patients.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">👤</div>
                <p class="empty-state-text">Nenhum paciente cadastrado</p>
                <button class="btn btn-primary" id="newPatientBtn2">+ Novo Paciente</button>
            </div>
        `;
        document.getElementById('newPatientBtn2')?.addEventListener('click', showPatientForm);
        return;
    }

    appState.patients.forEach(patient => {
        const card = document.createElement('div');
        card.className = `patient-card ${appState.activePatientId == patient.id ? 'active' : ''}`;
        card.style.borderLeftColor = patient.color;

        const bmi = (patient.weight / ((patient.height / 100) ** 2)).toFixed(1);

        card.innerHTML = `
            <h4>${patient.name}</h4>
            <p><strong>Idade:</strong> ${patient.age} anos</p>
            <p><strong>Peso:</strong> ${patient.weight} kg</p>
            <p><strong>Altura:</strong> ${patient.height} cm</p>
            <p><strong>IMC:</strong> ${bmi}</p>
            <p><strong>Objetivo:</strong> ${patient.objective}</p>
            <p><strong>Telefone:</strong> ${patient.phone}</p>
            <div class="patient-card-actions">
                <button class="btn btn-small btn-primary" onclick="selectPatientCard(${patient.id})">Selecionar</button>
                <button class="btn btn-small btn-secondary" onclick="editPatient(${patient.id})">Editar</button>
                <button class="btn btn-small btn-danger" onclick="deletePatient(${patient.id})">Deletar</button>
            </div>
        `;

        container.appendChild(card);
    });
}

function selectPatientCard(patientId) {
    appState.activePatientId = patientId;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_PATIENT, patientId);
    renderPatients();
    populatePatientSelect();
    switchSection('diet');
    updatePatientInfo();
}

function editPatient(patientId) {
    const patient = appState.patients.find(p => p.id === patientId);
    if (!patient) return;

    document.getElementById('patientName').value = patient.name;
    document.getElementById('patientAge').value = patient.age;
    document.getElementById('patientPhone').value = patient.phone;
    document.getElementById('patientGender').value = patient.gender;
    document.getElementById('patientWeight').value = patient.weight;
    document.getElementById('patientHeight').value = patient.height;
    document.getElementById('patientObjective').value = patient.objective;
    document.getElementById('patientColor').value = patient.color;
    document.getElementById('patientNotes').value = patient.notes;

    // Modificar form para edição
    const form = document.getElementById('formPatient');
    form.onsubmit = (e) => {
        e.preventDefault();
        patient.name = document.getElementById('patientName').value;
        patient.age = parseInt(document.getElementById('patientAge').value);
        patient.phone = document.getElementById('patientPhone').value;
        patient.gender = document.getElementById('patientGender').value;
        patient.weight = parseFloat(document.getElementById('patientWeight').value);
        patient.height = parseInt(document.getElementById('patientHeight').value);
        patient.objective = document.getElementById('patientObjective').value;
        patient.color = document.getElementById('patientColor').value;
        patient.notes = document.getElementById('patientNotes').value;

        saveToStorage(STORAGE_KEYS.PATIENTS, appState.patients);
        renderPatients();
        populatePatientSelect();
        hidePatientForm();
        form.onsubmit = savePatient;
        showNotification('Paciente atualizado com sucesso!', 'success');
    };

    showPatientForm();
}

function deletePatient(patientId) {
    if (!confirm('Tem certeza que deseja deletar este paciente?')) return;

    appState.patients = appState.patients.filter(p => p.id !== patientId);
    delete appState.diets[patientId];

    if (appState.activePatientId == patientId) {
        appState.activePatientId = null;
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_PATIENT);
    }

    saveToStorage(STORAGE_KEYS.PATIENTS, appState.patients);
    saveToStorage(STORAGE_KEYS.DIETS, appState.diets);
    renderPatients();
    populatePatientSelect();
    showNotification('Paciente deletado com sucesso!', 'success');
}

function populatePatientSelect() {
    const select = document.getElementById('selectPatient');
    select.innerHTML = '<option value="">-- Nenhum paciente selecionado --</option>';

    appState.patients.forEach(patient => {
        const option = document.createElement('option');
        option.value = patient.id;
        option.textContent = patient.name;
        select.appendChild(option);
    });

    if (appState.activePatientId) {
        select.value = appState.activePatientId;
    }
}

function selectPatient(e) {
    const patientId = e.target.value;
    if (!patientId) {
        appState.activePatientId = null;
        document.getElementById('patientInfoBox').style.display = 'none';
        return;
    }

    appState.activePatientId = patientId;
    localStorage.setItem(STORAGE_KEYS.ACTIVE_PATIENT, patientId);
    updatePatientInfo();
    renderMeals();
}

function updatePatientInfo() {
    const patient = appState.patients.find(p => p.id == appState.activePatientId);
    if (!patient) return;

    const box = document.getElementById('patientInfoBox');
    const content = document.getElementById('patientInfoContent');

    const bmi = (patient.weight / ((patient.height / 100) ** 2)).toFixed(1);

    content.innerHTML = `
        <div class="info-item">
            <div class="info-label">Nome</div>
            <div class="info-value">${patient.name}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Idade</div>
            <div class="info-value">${patient.age} anos</div>
        </div>
        <div class="info-item">
            <div class="info-label">Peso</div>
            <div class="info-value">${patient.weight} kg</div>
        </div>
        <div class="info-item">
            <div class="info-label">Altura</div>
            <div class="info-value">${patient.height} cm</div>
        </div>
        <div class="info-item">
            <div class="info-label">IMC</div>
            <div class="info-value">${bmi}</div>
        </div>
        <div class="info-item">
            <div class="info-label">Objetivo</div>
            <div class="info-value">${patient.objective}</div>
        </div>
    `;

    box.style.display = 'block';
}

// ==================== ALIMENTOS ====================
function showFoodForm() {
    document.getElementById('foodForm').style.display = 'block';
    document.getElementById('formFood').reset();
    renderCategoryCheckboxes();
}

function hideFoodForm() {
    document.getElementById('foodForm').style.display = 'none';
}

function renderCategoryCheckboxes() {
    const container = document.getElementById('foodCategoriesCheckboxes');
    container.innerHTML = '';

    FOOD_CATEGORIES.forEach(category => {
        const label = document.createElement('label');
        label.innerHTML = `
            <input type="checkbox" name="categories" value="${category.id}">
            ${category.name}
        `;
        container.appendChild(label);
    });
}

function saveFood(e) {
    e.preventDefault();

    const categories = Array.from(document.querySelectorAll('input[name="categories"]:checked'))
        .map(cb => cb.value);

    if (categories.length === 0) {
        alert('Selecione pelo menos uma categoria!');
        return;
    }

    const food = {
        id: Date.now(),
        name: document.getElementById('foodName').value,
        image: document.getElementById('foodImage').value || '🍽️',
        calories: parseFloat(document.getElementById('foodCalories').value),
        quantity: parseFloat(document.getElementById('foodQuantity').value),
        protein: parseFloat(document.getElementById('foodProtein').value),
        carbs: parseFloat(document.getElementById('foodCarbs').value),
        fat: parseFloat(document.getElementById('foodFat').value),
        categories: categories
    };

    appState.foods.push(food);
    saveToStorage(STORAGE_KEYS.FOODS, appState.foods);

    renderFoods();
    renderCategories();
    hideFoodForm();
    showNotification('Alimento cadastrado com sucesso!', 'success');
}

function renderFoods() {
    const container = document.getElementById('foodsList');
    container.innerHTML = '';

    if (appState.foods.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🥕</div>
                <p class="empty-state-text">Nenhum alimento cadastrado</p>
            </div>
        `;
        return;
    }

    appState.foods.forEach(food => {
        const card = document.createElement('div');
        card.className = 'food-card';

        const caloriesPerPortion = (food.calories / 100 * food.quantity).toFixed(0);
        const proteinPerPortion = (food.protein / 100 * food.quantity).toFixed(1);
        const carbsPerPortion = (food.carbs / 100 * food.quantity).toFixed(1);
        const fatPerPortion = (food.fat / 100 * food.quantity).toFixed(1);

        card.innerHTML = `
            <div class="food-card-header">
                <div>
                    <div class="food-card-title">${food.name}</div>
                    <div class="food-card-categories">
                        ${food.categories.map(catId => {
                            const cat = FOOD_CATEGORIES.find(c => c.id === catId);
                            return `<span class="category-badge">${cat?.name || catId}</span>`;
                        }).join('')}
                    </div>
                </div>
            </div>
            <div class="food-card-nutrition">
                <div class="nutrition-item">
                    <div class="nutrition-label">Calorias (100g)</div>
                    <div class="nutrition-value">${food.calories} kcal</div>
                </div>
                <div class="nutrition-item">
                    <div class="nutrition-label">Proteínas (100g)</div>
                    <div class="nutrition-value">${food.protein}g</div>
                </div>
                <div class="nutrition-item">
                    <div class="nutrition-label">Carboidratos (100g)</div>
                    <div class="nutrition-value">${food.carbs}g</div>
                </div>
                <div class="nutrition-item">
                    <div class="nutrition-label">Gorduras (100g)</div>
                    <div class="nutrition-value">${food.fat}g</div>
                </div>
            </div>
            <div class="food-card-actions">
                <button class="btn btn-small btn-secondary" onclick="editFood(${food.id})">Editar</button>
                <button class="btn btn-small btn-danger" onclick="deleteFood(${food.id})">Deletar</button>
            </div>
        `;

        container.appendChild(card);
    });
}

function editFood(foodId) {
    const food = appState.foods.find(f => f.id === foodId);
    if (!food) return;

    document.getElementById('foodName').value = food.name;
    document.getElementById('foodImage').value = food.image;
    document.getElementById('foodCalories').value = food.calories;
    document.getElementById('foodQuantity').value = food.quantity;
    document.getElementById('foodProtein').value = food.protein;
    document.getElementById('foodCarbs').value = food.carbs;
    document.getElementById('foodFat').value = food.fat;

    renderCategoryCheckboxes();
    document.querySelectorAll('input[name="categories"]').forEach(cb => {
        if (food.categories.includes(cb.value)) {
            cb.checked = true;
        }
    });

    const form = document.getElementById('formFood');
    form.onsubmit = (e) => {
        e.preventDefault();
        const categories = Array.from(document.querySelectorAll('input[name="categories"]:checked'))
            .map(cb => cb.value);

        food.name = document.getElementById('foodName').value;
        food.image = document.getElementById('foodImage').value;
        food.calories = parseFloat(document.getElementById('foodCalories').value);
        food.quantity = parseFloat(document.getElementById('foodQuantity').value);
        food.protein = parseFloat(document.getElementById('foodProtein').value);
        food.carbs = parseFloat(document.getElementById('foodCarbs').value);
        food.fat = parseFloat(document.getElementById('foodFat').value);
        food.categories = categories;

        saveToStorage(STORAGE_KEYS.FOODS, appState.foods);
        renderFoods();
        renderCategories();
        hideFoodForm();
        form.onsubmit = saveFood;
        showNotification('Alimento atualizado com sucesso!', 'success');
    };

    showFoodForm();
}

function deleteFood(foodId) {
    if (!confirm('Tem certeza que deseja deletar este alimento?')) return;

    appState.foods = appState.foods.filter(f => f.id !== foodId);
    saveToStorage(STORAGE_KEYS.FOODS, appState.foods);
    renderFoods();
    renderCategories();
    showNotification('Alimento deletado com sucesso!', 'success');
}

// ==================== CATEGORIAS ====================
function renderCategories() {
    const container = document.getElementById('categoriesGrid');
    container.innerHTML = '';

    FOOD_CATEGORIES.forEach(category => {
        const foodsInCategory = appState.foods.filter(f => f.categories.includes(category.id));
        
        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <div class="category-icon">${category.icon}</div>
            <div class="category-name">${category.name}</div>
            <small>${foodsInCategory.length} alimentos</small>
        `;

        card.addEventListener('click', () => showFoodGallery(category.id, category.name));
        container.appendChild(card);
    });
}

function showFoodGallery(categoryId, categoryName) {
    appState.selectedCategory = categoryId;
    document.getElementById('categoryTitle').textContent = categoryName;
    document.getElementById('foodSearch').value = '';

    renderFoodGallery();
    document.getElementById('foodGallerySection').style.display = 'block';
}

function renderFoodGallery() {
    const gallery = document.getElementById('foodGallery');
    gallery.innerHTML = '';

    const searchTerm = document.getElementById('foodSearch').value.toLowerCase();
    const foods = appState.foods.filter(f => 
        f.categories.includes(appState.selectedCategory) &&
        f.name.toLowerCase().includes(searchTerm)
    );

    if (foods.length === 0) {
        gallery.innerHTML = `
            <div class="empty-state" style="grid-column: 1/-1;">
                <p>Nenhum alimento encontrado</p>
            </div>
        `;
        return;
    }

    foods.forEach(food => {
        const item = document.createElement('div');
        item.className = 'food-item';

        const caloriesPerPortion = (food.calories / 100 * food.quantity).toFixed(0);

        item.innerHTML = `
            <div class="food-image">${food.image}</div>
            <div class="food-info">
                <div class="food-name">${food.name}</div>
                <div class="food-calories">${caloriesPerPortion} kcal/${food.quantity}g</div>
                <button class="btn btn-small btn-primary" onclick="selectFoodToAdd(${food.id})">Adicionar</button>
            </div>
        `;

        gallery.appendChild(item);
    });
}

function filterFoods() {
    renderFoodGallery();
}

function selectFoodToAdd(foodId) {
    if (!appState.activePatientId) {
        alert('Selecione um paciente primeiro!');
        return;
    }

    appState.selectedFoodForSubstitution = foodId;
    document.getElementById('foodModal').style.display = 'flex';
}

// ==================== REFEIÇÕES ====================
function renderMeals() {
    if (!appState.activePatientId) {
        document.getElementById('mealsContainer').innerHTML = '';
        return;
    }

    const container = document.getElementById('mealsContainer');
    container.innerHTML = '';

    const patientDiet = appState.diets[appState.activePatientId];

    MEAL_TYPES.forEach(meal => {
        const mealCard = document.createElement('div');
        mealCard.className = 'meal-card';

        const mealFoods = patientDiet.meals[meal.id] || [];
        
        let totalCalories = 0;
        let totalProtein = 0;
        let totalCarbs = 0;
        let totalFat = 0;

        mealFoods.forEach(mealFood => {
            const food = appState.foods.find(f => f.id === mealFood.foodId);
            if (food) {
                const multiplier = mealFood.quantity / 100;
                totalCalories += food.calories * multiplier;
                totalProtein += food.protein * multiplier;
                totalCarbs += food.carbs * multiplier;
                totalFat += food.fat * multiplier;
            }
        });

        mealCard.innerHTML = `
            <div class="meal-header">
                <div class="meal-name">${meal.name}</div>
                <div class="meal-actions">
                    <button class="btn btn-small btn-danger" onclick="removeMeal('${meal.id}')">Remover</button>
                </div>
            </div>
            <div class="meal-items" id="mealItems_${meal.id}"></div>
            <div class="meal-summary">
                <div class="meal-summary-item">
                    <span>Calorias:</span>
                    <strong>${totalCalories.toFixed(0)} kcal</strong>
                </div>
                <div class="meal-summary-item">
                    <span>Proteínas:</span>
                    <strong>${totalProtein.toFixed(1)}g</strong>
                </div>
                <div class="meal-summary-item">
                    <span>Carboidratos:</span>
                    <strong>${totalCarbs.toFixed(1)}g</strong>
                </div>
                <div class="meal-summary-item">
                    <span>Gorduras:</span>
                    <strong>${totalFat.toFixed(1)}g</strong>
                </div>
            </div>
            <button class="btn btn-primary add-food-btn" onclick="openFoodModal('${meal.id}')">+ Adicionar Alimento</button>
        `;

        container.appendChild(mealCard);

        // Renderizar alimentos da refeição
        const itemsContainer = document.getElementById(`mealItems_${meal.id}`);
        mealFoods.forEach((mealFood, index) => {
            const food = appState.foods.find(f => f.id === mealFood.foodId);
            if (food) {
                const item = document.createElement('div');
                item.className = 'meal-item';

                const caloriesForQuantity = (food.calories / 100 * mealFood.quantity).toFixed(0);

                item.innerHTML = `
                    <div class="meal-item-info">
                        <div class="meal-item-name">${food.name}</div>
                        <div class="meal-item-quantity">${mealFood.quantity}g - ${caloriesForQuantity} kcal</div>
                    </div>
                    <div class="meal-item-actions">
                        <button class="btn btn-small btn-secondary" onclick="editMealFood('${meal.id}', ${index})">Editar</button>
                        <button class="btn btn-small btn-danger" onclick="removeFoodFromMeal('${meal.id}', ${index})">Remover</button>
                        <button class="btn btn-small btn-warning" onclick="showSubstitutions(${food.id}, '${meal.id}', ${index})">Substituir</button>
                    </div>
                </div>
            `;
                itemsContainer.appendChild(item);
            }
        });
    });
}

function openFoodModal(mealId) {
    document.getElementById('mealSelect').value = mealId;
    document.getElementById('foodModal').style.display = 'flex';
}

function populateMealSelect() {
    const select = document.getElementById('mealSelect');
    select.innerHTML = '';

    MEAL_TYPES.forEach(meal => {
        const option = document.createElement('option');
        option.value = meal.id;
        option.textContent = meal.name;
        select.appendChild(option);
    });
}

function addFoodToMeal(e) {
    e.preventDefault();

    if (!appState.activePatientId) {
        alert('Selecione um paciente primeiro!');
        return;
    }

    const mealId = document.getElementById('mealSelect').value;
    const quantity = parseFloat(document.getElementById('foodQuantityInput').value);
    const foodId = appState.selectedFoodForSubstitution;

    if (!mealId || !quantity || !foodId) {
        alert('Preencha todos os campos!');
        return;
    }

    const patientDiet = appState.diets[appState.activePatientId];
    patientDiet.meals[mealId].push({
        foodId: foodId,
        quantity: quantity,
        portionSize: document.getElementById('portionSize').value || null
    });

    saveToStorage(STORAGE_KEYS.DIETS, appState.diets);
    renderMeals();
    closeModal();
    showNotification('Alimento adicionado à refeição!', 'success');
}

function removeFoodFromMeal(mealId, index) {
    if (!confirm('Remover este alimento da refeição?')) return;

    const patientDiet = appState.diets[appState.activePatientId];
    patientDiet.meals[mealId].splice(index, 1);

    saveToStorage(STORAGE_KEYS.DIETS, appState.diets);
    renderMeals();
}

function editMealFood(mealId, index) {
    const patientDiet = appState.diets[appState.activePatientId];
    const mealFood = patientDiet.meals[mealId][index];

    document.getElementById('foodQuantityInput').value = mealFood.quantity;
    document.getElementById('portionSize').value = mealFood.portionSize || '';
    document.getElementById('mealSelect').value = mealId;
    appState.selectedFoodForSubstitution = mealFood.foodId;

    const form = document.getElementById('formAddFood');
    form.onsubmit = (e) => {
        e.preventDefault();
        mealFood.quantity = parseFloat(document.getElementById('foodQuantityInput').value);
        mealFood.portionSize = document.getElementById('portionSize').value || null;

        saveToStorage(STORAGE_KEYS.DIETS, appState.diets);
        renderMeals();
        closeModal();
        form.onsubmit = addFoodToMeal;
        showNotification('Alimento atualizado!', 'success');
    };

    document.getElementById('foodModal').style.display = 'flex';
}

function removeMeal(mealId) {
    if (!confirm('Remover esta refeição?')) return;

    const patientDiet = appState.diets[appState.activePatientId];
    patientDiet.meals[mealId] = [];

    saveToStorage(STORAGE_KEYS.DIETS, appState.diets);
    renderMeals();
}

function addMealToDiet() {
    if (!appState.activePatientId) {
        alert('Selecione um paciente primeiro!');
        return;
    }

    const patientDiet = appState.diets[appState.activePatientId];
    const mealName = prompt('Nome da refeição:');
    
    if (mealName) {
        const mealId = `custom_${Date.now()}`;
        patientDiet.meals[mealId] = [];
        MEAL_TYPES.push({ id: mealId, name: mealName });
        
        saveToStorage(STORAGE_KEYS.DIETS, appState.diets);
        renderMeals();
        populateMealSelect();
    }
}

// ==================== SUBSTITUIÇÕES ====================
function showSubstitutions(foodId, mealId, index) {
    const food = appState.foods.find(f => f.id === foodId);
    if (!food) return;

    const substitutions = findSubstitutions(food);
    
    const list = document.getElementById('substitutionList');
    list.innerHTML = `<p><strong>Sugestões para ${food.name}:</strong></p>`;

    if (substitutions.length === 0) {
        list.innerHTML += '<p>Nenhuma sugestão de substituição disponível.</p>';
    } else {
        substitutions.forEach(sub => {
            const item = document.createElement('div');
            item.style.cssText = 'padding: 1rem; margin-bottom: 0.5rem; background: var(--light-color); border-radius: var(--border-radius); cursor: pointer;';
            item.innerHTML = `
                <strong>${sub.name}</strong><br>
                Calorias: ${sub.calories} kcal | Proteínas: ${sub.protein}g | Carboidratos: ${sub.carbs}g | Gorduras: ${sub.fat}g
            `;
            item.addEventListener('click', () => {
                const patientDiet = appState.diets[appState.activePatientId];
                const mealFood = patientDiet.meals[mealId][index];
                mealFood.foodId = sub.id;
                saveToStorage(STORAGE_KEYS.DIETS, appState.diets);
                renderMeals();
                closeModal();
                showNotification('Alimento substituído com sucesso!', 'success');
            });
            list.appendChild(item);
        });
    }

    document.getElementById('substitutionModal').style.display = 'flex';
}

function findSubstitutions(food) {
    return appState.foods
        .filter(f => 
            f.id !== food.id &&
            (f.categories.some(cat => food.categories.includes(cat)) ||
             Math.abs(f.calories - food.calories) <= 50)
        )
        .slice(0, 2);
}

// ==================== CÁLCULO NUTRICIONAL ====================
function updateNutritionDisplay() {
    if (!appState.activePatientId) {
        document.getElementById('nutritionSummary').innerHTML = '<p>Selecione um paciente para ver o cálculo nutricional.</p>';
        document.getElementById('nutritionDetails').innerHTML = '';
        return;
    }

    const patientDiet = appState.diets[appState.activePatientId];
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;

    const nutritionByFood = {};
    const nutritionByMeal = {};

    MEAL_TYPES.forEach(meal => {
        nutritionByMeal[meal.id] = {
            name: meal.name,
            calories: 0,
            protein: 0,
            carbs: 0,
            fat: 0
        };

        (patientDiet.meals[meal.id] || []).forEach(mealFood => {
            const food = appState.foods.find(f => f.id === mealFood.foodId);
            if (food) {
                const multiplier = mealFood.quantity / 100;
                const calories = food.calories * multiplier;
                const protein = food.protein * multiplier;
                const carbs = food.carbs * multiplier;
                const fat = food.fat * multiplier;

                totalCalories += calories;
                totalProtein += protein;
                totalCarbs += carbs;
                totalFat += fat;

                nutritionByMeal[meal.id].calories += calories;
                nutritionByMeal[meal.id].protein += protein;
                nutritionByMeal[meal.id].carbs += carbs;
                nutritionByMeal[meal.id].fat += fat;

                if (!nutritionByFood[food.id]) {
                    nutritionByFood[food.id] = {
                        name: food.name,
                        calories: 0,
                        protein: 0,
                        carbs: 0,
                        fat: 0
                    };
                }
                nutritionByFood[food.id].calories += calories;
                nutritionByFood[food.id].protein += protein;
                nutritionByFood[food.id].carbs += carbs;
                nutritionByFood[food.id].fat += fat;
            }
        });
    });

    // Renderizar resumo
    const summary = document.getElementById('nutritionSummary');
    summary.innerHTML = `
        <div class="summary-item">
            <span class="summary-label">Total de Calorias</span>
            <span class="summary-value">${totalCalories.toFixed(0)} kcal</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Proteínas</span>
            <span class="summary-value">${totalProtein.toFixed(1)}g</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Carboidratos</span>
            <span class="summary-value">${totalCarbs.toFixed(1)}g</span>
        </div>
        <div class="summary-item">
            <span class="summary-label">Gorduras</span>
            <span class="summary-value">${totalFat.toFixed(1)}g</span>
        </div>
    `;

    // Renderizar detalhes
    const details = document.getElementById('nutritionDetails');
    let detailsHTML = '';

    // Por refeição
    detailsHTML += '<div class="detail-section"><h4>Por Refeição</h4>';
    Object.values(nutritionByMeal).forEach(meal => {
        if (meal.calories > 0) {
            detailsHTML += `
                <div class="detail-item">
                    <span><strong>${meal.name}</strong></span>
                    <span>${meal.calories.toFixed(0)} kcal | P: ${meal.protein.toFixed(1)}g | C: ${meal.carbs.toFixed(1)}g | G: ${meal.fat.toFixed(1)}g</span>
                </div>
            `;
        }
    });
    detailsHTML += '</div>';

    // Por alimento
    detailsHTML += '<div class="detail-section"><h4>Por Alimento</h4>';
    Object.values(nutritionByFood).forEach(food => {
        detailsHTML += `
            <div class="detail-item">
                <span><strong>${food.name}</strong></span>
                <span>${food.calories.toFixed(0)} kcal | P: ${food.protein.toFixed(1)}g | C: ${food.carbs.toFixed(1)}g | G: ${food.fat.toFixed(1)}g</span>
            </div>
        `;
    });
    detailsHTML += '</div>';

    // Total do dia
    detailsHTML += `
        <div class="detail-section" style="border-top: 2px solid var(--light-color); padding-top: 1rem; margin-top: 1rem;">
            <h4>Total do Dia</h4>
            <div class="detail-item">
                <span><strong>Calorias Totais</strong></span>
                <span>${totalCalories.toFixed(0)} kcal</span>
            </div>
            <div class="detail-item">
                <span><strong>Proteínas Totais</strong></span>
                <span>${totalProtein.toFixed(1)}g</span>
            </div>
            <div class="detail-item">
                <span><strong>Carboidratos Totais</strong></span>
                <span>${totalCarbs.toFixed(1)}g</span>
            </div>
            <div class="detail-item">
                <span><strong>Gorduras Totais</strong></span>
                <span>${totalFat.toFixed(1)}g</span>
            </div>
        </div>
    `;

    details.innerHTML = detailsHTML;
}

// ==================== UTILITÁRIOS ====================
function saveToStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function closeModal() {
    document.getElementById('foodModal').style.display = 'none';
    document.getElementById('substitutionModal').style.display = 'none';
    document.getElementById('formAddFood').onsubmit = addFoodToMeal;
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `${type}-message`;
    notification.textContent = message;
    notification.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 2000; animation: slideIn 0.3s ease;';
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Animações de notificação
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);


// ==================== BACKUP E EXPORTAÇÃO ====================
function setupBackupListeners() {
    // Print
    document.getElementById('printDietBtn').addEventListener('click', openPrintModal);
    document.getElementById('confirmPrintBtn').addEventListener('click', generatePDF);

    // Backup
    document.getElementById('exportJsonBtn').addEventListener('click', exportJSON);
    document.getElementById('exportCsvBtn').addEventListener('click', exportCSV);
    document.getElementById('exportExcelBtn').addEventListener('click', exportExcel);
    document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
    document.getElementById('importFile').addEventListener('change', importData);
    document.getElementById('clearAllBtn').addEventListener('click', clearAllData);
    document.getElementById('loadDefaultBtn').addEventListener('click', loadDefaultData);

    // Update storage info
    updateStorageInfo();
}

// Chamar após DOMContentLoaded
document.addEventListener('DOMContentLoaded', () => {
    setupBackupListeners();
});

// ==================== IMPRESSÃO EM PDF ====================
function openPrintModal() {
    if (!appState.activePatientId) {
        alert('Selecione um paciente primeiro!');
        return;
    }
    document.getElementById('printModal').style.display = 'flex';
}

function generatePDF() {
    if (!appState.activePatientId) {
        alert('Selecione um paciente primeiro!');
        return;
    }

    const patient = appState.patients.find(p => p.id == appState.activePatientId);
    const patientDiet = appState.diets[appState.activePatientId];

    const printPatientInfo = document.getElementById('printPatientInfo').checked;
    const printMeals = document.getElementById('printMeals').checked;
    const printNutrition = document.getElementById('printNutrition').checked;
    const printNotes = document.getElementById('printNotes').checked;

    let htmlContent = generatePrintHTML(patient, patientDiet, printPatientInfo, printMeals, printNutrition, printNotes);

    const element = document.getElementById('printContent');
    element.innerHTML = htmlContent;

    const opt = {
        margin: 10,
        filename: `dieta_${patient.name.replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    html2pdf().set(opt).from(element).save();
    closeModal();
    showNotification('PDF gerado com sucesso!', 'success');
}

function generatePrintHTML(patient, patientDiet, printPatientInfo, printMeals, printNutrition, printNotes) {
    const bmi = (patient.weight / ((patient.height / 100) ** 2)).toFixed(1);
    const today = new Date().toLocaleDateString('pt-BR');

    let html = `
        <div class="print-document">
            <div class="print-header">
                <div class="print-title">PLANO NUTRICIONAL PERSONALIZADO</div>
                <div class="print-subtitle">NutriDiet - Sistema Profissional de Montagem de Dietas</div>
                <div class="print-date">Data: ${today}</div>
            </div>
    `;

    if (printPatientInfo) {
        html += `
            <div class="print-patient-info">
                <h3>DADOS DO PACIENTE</h3>
                <div class="print-info-grid">
                    <div class="print-info-item">
                        <div class="print-info-label">Nome</div>
                        <div class="print-info-value">${patient.name}</div>
                    </div>
                    <div class="print-info-item">
                        <div class="print-info-label">Idade</div>
                        <div class="print-info-value">${patient.age} anos</div>
                    </div>
                    <div class="print-info-item">
                        <div class="print-info-label">Peso</div>
                        <div class="print-info-value">${patient.weight} kg</div>
                    </div>
                    <div class="print-info-item">
                        <div class="print-info-label">Altura</div>
                        <div class="print-info-value">${patient.height} cm</div>
                    </div>
                    <div class="print-info-item">
                        <div class="print-info-label">IMC</div>
                        <div class="print-info-value">${bmi}</div>
                    </div>
                    <div class="print-info-item">
                        <div class="print-info-label">Objetivo</div>
                        <div class="print-info-value">${patient.objective}</div>
                    </div>
                </div>
                ${patient.notes ? `<div style="margin-top: 10px; font-size: 12px; color: #666;"><strong>Observações:</strong> ${patient.notes}</div>` : ''}
            </div>
        `;
    }

    if (printMeals) {
        html += `<div class="print-section"><div class="print-section-title">REFEIÇÕES E ALIMENTOS</div>`;

        let totalCalories = 0;
        let totalProtein = 0;
        let totalCarbs = 0;
        let totalFat = 0;

        MEAL_TYPES.forEach(meal => {
            const mealFoods = patientDiet.meals[meal.id] || [];
            
            if (mealFoods.length > 0) {
                let mealCalories = 0;
                let mealProtein = 0;
                let mealCarbs = 0;
                let mealFat = 0;

                html += `<div class="print-meal"><div class="print-meal-name">${meal.name}</div><div class="print-meal-items">`;

                mealFoods.forEach(mealFood => {
                    const food = appState.foods.find(f => f.id === mealFood.foodId);
                    if (food) {
                        const multiplier = mealFood.quantity / 100;
                        const calories = food.calories * multiplier;
                        const protein = food.protein * multiplier;
                        const carbs = food.carbs * multiplier;
                        const fat = food.fat * multiplier;

                        mealCalories += calories;
                        mealProtein += protein;
                        mealCarbs += carbs;
                        mealFat += fat;

                        totalCalories += calories;
                        totalProtein += protein;
                        totalCarbs += carbs;
                        totalFat += fat;

                        html += `
                            <div class="print-meal-item">
                                <span class="print-meal-item-name">${food.name}</span>
                                <span class="print-meal-item-qty">${mealFood.quantity}g</span>
                            </div>
                        `;
                    }
                });

                html += `</div><div class="print-meal-summary">
                    <div class="print-summary-row">
                        <span class="print-summary-label">Calorias:</span>
                        <span class="print-summary-value">${mealCalories.toFixed(0)} kcal</span>
                    </div>
                    <div class="print-summary-row">
                        <span class="print-summary-label">Proteínas:</span>
                        <span class="print-summary-value">${mealProtein.toFixed(1)}g</span>
                    </div>
                    <div class="print-summary-row">
                        <span class="print-summary-label">Carboidratos:</span>
                        <span class="print-summary-value">${mealCarbs.toFixed(1)}g</span>
                    </div>
                    <div class="print-summary-row">
                        <span class="print-summary-label">Gorduras:</span>
                        <span class="print-summary-value">${mealFat.toFixed(1)}g</span>
                    </div>
                </div></div>`;
            }
        });

        html += `</div>`;

        if (printNutrition) {
            html += `
                <div class="print-section">
                    <div class="print-section-title">RESUMO NUTRICIONAL DO DIA</div>
                    <div class="print-nutrition-grid">
                        <div class="print-nutrition-box">
                            <div class="print-nutrition-label">Calorias Totais</div>
                            <div class="print-nutrition-value">${totalCalories.toFixed(0)}</div>
                            <div class="print-nutrition-unit">kcal</div>
                        </div>
                        <div class="print-nutrition-box">
                            <div class="print-nutrition-label">Proteínas</div>
                            <div class="print-nutrition-value">${totalProtein.toFixed(1)}</div>
                            <div class="print-nutrition-unit">g</div>
                        </div>
                        <div class="print-nutrition-box">
                            <div class="print-nutrition-label">Carboidratos</div>
                            <div class="print-nutrition-value">${totalCarbs.toFixed(1)}</div>
                            <div class="print-nutrition-unit">g</div>
                        </div>
                        <div class="print-nutrition-box">
                            <div class="print-nutrition-label">Gorduras</div>
                            <div class="print-nutrition-value">${totalFat.toFixed(1)}</div>
                            <div class="print-nutrition-unit">g</div>
                        </div>
                    </div>
                </div>
            `;
        }
    }

    if (printNotes) {
        html += `
            <div class="print-section">
                <div class="print-section-title">ESPAÇO PARA ANOTAÇÕES DO NUTRICIONISTA</div>
                <div class="print-notes-section">
                    <div class="print-notes-title">Observações e Recomendações:</div>
                    <div style="height: 100px;"></div>
                </div>
            </div>
        `;
    }

    html += `
            <div class="print-footer">
                <p>Este plano nutricional foi elaborado pelo sistema NutriDiet e deve ser acompanhado por um profissional nutricionista.</p>
                <div class="print-signature-area">
                    <div class="print-signature-line">Assinatura do Nutricionista</div>
                    <div class="print-signature-line">Data</div>
                </div>
            </div>
        </div>
    `;

    return html;
}

// ==================== EXPORTAÇÃO DE DADOS ====================
function exportJSON() {
    const data = {
        patients: appState.patients,
        foods: appState.foods,
        diets: appState.diets,
        exportDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    downloadFile(dataBlob, `nutridiet_backup_${new Date().toISOString().split('T')[0]}.json`);
    showNotification('Dados exportados em JSON com sucesso!', 'success');
}

function exportCSV() {
    let csv = 'PACIENTES\n';
    csv += 'Nome,Idade,Peso(kg),Altura(cm),Sexo,Objetivo,Telefone\n';
    
    appState.patients.forEach(patient => {
        csv += `"${patient.name}",${patient.age},${patient.weight},${patient.height},"${patient.gender}","${patient.objective}","${patient.phone}"\n`;
    });

    csv += '\n\nALIMENTOS\n';
    csv += 'Nome,Calorias,Proteínas(g),Carboidratos(g),Gorduras(g),Quantidade(g),Categorias\n';
    
    appState.foods.forEach(food => {
        csv += `"${food.name}",${food.calories},${food.protein},${food.carbs},${food.fat},${food.quantity},"${food.categories.join('; ')}"\n`;
    });

    const dataBlob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    downloadFile(dataBlob, `nutridiet_backup_${new Date().toISOString().split('T')[0]}.csv`);
    showNotification('Dados exportados em CSV com sucesso!', 'success');
}

function exportExcel() {
    const wb = XLSX.utils.book_new();

    // Aba de Pacientes
    const patientsData = appState.patients.map(p => ({
        'Nome': p.name,
        'Idade': p.age,
        'Peso (kg)': p.weight,
        'Altura (cm)': p.height,
        'Sexo': p.gender,
        'Objetivo': p.objective,
        'Telefone': p.phone,
        'Observações': p.notes
    }));
    const patientsSheet = XLSX.utils.json_to_sheet(patientsData);
    XLSX.utils.book_append_sheet(wb, patientsSheet, 'Pacientes');

    // Aba de Alimentos
    const foodsData = appState.foods.map(f => ({
        'Nome': f.name,
        'Calorias (kcal)': f.calories,
        'Proteínas (g)': f.protein,
        'Carboidratos (g)': f.carbs,
        'Gorduras (g)': f.fat,
        'Quantidade Base (g)': f.quantity,
        'Categorias': f.categories.join('; ')
    }));
    const foodsSheet = XLSX.utils.json_to_sheet(foodsData);
    XLSX.utils.book_append_sheet(wb, foodsSheet, 'Alimentos');

    // Aba de Dietas
    const dietsData = [];
    appState.patients.forEach(patient => {
        const diet = appState.diets[patient.id];
        MEAL_TYPES.forEach(meal => {
            const mealFoods = diet.meals[meal.id] || [];
            mealFoods.forEach(mf => {
                const food = appState.foods.find(f => f.id === mf.foodId);
                if (food) {
                    dietsData.push({
                        'Paciente': patient.name,
                        'Refeição': meal.name,
                        'Alimento': food.name,
                        'Quantidade (g)': mf.quantity,
                        'Calorias': (food.calories * mf.quantity / 100).toFixed(0)
                    });
                }
            });
        });
    });
    if (dietsData.length > 0) {
        const dietsSheet = XLSX.utils.json_to_sheet(dietsData);
        XLSX.utils.book_append_sheet(wb, dietsSheet, 'Dietas');
    }

    XLSX.writeFile(wb, `nutridiet_backup_${new Date().toISOString().split('T')[0]}.xlsx`);
    showNotification('Dados exportados em Excel com sucesso!', 'success');
}

function downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// ==================== IMPORTAÇÃO DE DADOS ====================
function importData(e) {
    const file = e.target.files[0];
    if (!file) return;

    const filename = file.name;
    document.getElementById('importFileName').textContent = `Arquivo selecionado: ${filename}`;

    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            if (filename.endsWith('.json')) {
                const data = JSON.parse(event.target.result);
                if (confirm('Deseja importar os dados? Isso pode sobrescrever dados existentes.')) {
                    appState.patients = data.patients || [];
                    appState.foods = data.foods || [];
                    appState.diets = data.diets || {};

                    saveToStorage(STORAGE_KEYS.PATIENTS, appState.patients);
                    saveToStorage(STORAGE_KEYS.FOODS, appState.foods);
                    saveToStorage(STORAGE_KEYS.DIETS, appState.diets);

                    renderPatients();
                    renderFoods();
                    populatePatientSelect();
                    updateStorageInfo();
                    showNotification('Dados importados com sucesso!', 'success');
                }
            } else if (filename.endsWith('.csv')) {
                alert('Importação de CSV requer processamento manual. Por favor, use JSON ou Excel.');
            } else if (filename.endsWith('.xlsx')) {
                const workbook = XLSX.read(event.target.result, { type: 'array' });
                // Processar abas do Excel
                if (workbook.SheetNames.includes('Pacientes')) {
                    const patientsSheet = XLSX.utils.sheet_to_json(workbook.Sheets['Pacientes']);
                    // Converter dados do Excel para formato esperado
                    appState.patients = patientsSheet.map(p => ({
                        id: Date.now() + Math.random(),
                        name: p['Nome'],
                        age: p['Idade'],
                        weight: p['Peso (kg)'],
                        height: p['Altura (cm)'],
                        gender: p['Sexo'],
                        objective: p['Objetivo'],
                        phone: p['Telefone'],
                        notes: p['Observações'] || '',
                        color: '#3498db'
                    }));
                }

                if (confirm('Deseja importar os dados? Isso pode sobrescrever dados existentes.')) {
                    saveToStorage(STORAGE_KEYS.PATIENTS, appState.patients);
                    saveToStorage(STORAGE_KEYS.FOODS, appState.foods);
                    saveToStorage(STORAGE_KEYS.DIETS, appState.diets);

                    renderPatients();
                    populatePatientSelect();
                    updateStorageInfo();
                    showNotification('Dados importados com sucesso!', 'success');
                }
            }
        } catch (error) {
            showNotification('Erro ao importar arquivo: ' + error.message, 'error');
        }
    };

    if (filename.endsWith('.xlsx')) {
        reader.readAsArrayBuffer(file);
    } else {
        reader.readAsText(file);
    }

    // Limpar input
    e.target.value = '';
}

// ==================== GERENCIAMENTO DE DADOS ====================
function clearAllData() {
    if (confirm('ATENÇÃO: Isso vai deletar TODOS os dados! Tem certeza?')) {
        if (confirm('Confirme novamente para deletar todos os dados permanentemente:')) {
            appState.patients = [];
            appState.foods = DEFAULT_FOODS;
            appState.diets = {};
            appState.activePatientId = null;

            localStorage.clear();
            saveToStorage(STORAGE_KEYS.FOODS, appState.foods);

            renderPatients();
            renderFoods();
            populatePatientSelect();
            updateStorageInfo();
            showNotification('Todos os dados foram deletados!', 'success');
        }
    }
}

function loadDefaultData() {
    if (confirm('Deseja carregar os dados padrão? Isso vai adicionar alimentos padrão ao sistema.')) {
        appState.foods = DEFAULT_FOODS;
        saveToStorage(STORAGE_KEYS.FOODS, appState.foods);
        renderFoods();
        renderCategories();
        updateStorageInfo();
        showNotification('Dados padrão carregados com sucesso!', 'success');
    }
}

function updateStorageInfo() {
    const storageInfo = document.getElementById('storageInfo');
    
    const patientsCount = appState.patients.length;
    const foodsCount = appState.foods.length;
    const dietsCount = Object.keys(appState.diets).length;
    
    const storageUsed = new Blob([JSON.stringify(appState)]).size;
    const storageUsedMB = (storageUsed / 1024 / 1024).toFixed(2);

    storageInfo.innerHTML = `
        <div class="storage-item">
            <span class="storage-label">Pacientes Cadastrados:</span>
            <span class="storage-value">${patientsCount}</span>
        </div>
        <div class="storage-item">
            <span class="storage-label">Alimentos na Base:</span>
            <span class="storage-value">${foodsCount}</span>
        </div>
        <div class="storage-item">
            <span class="storage-label">Dietas Criadas:</span>
            <span class="storage-value">${dietsCount}</span>
        </div>
        <div class="storage-item">
            <span class="storage-label">Espaço Utilizado:</span>
            <span class="storage-value">${storageUsedMB} MB</span>
        </div>
        <div class="storage-item">
            <span class="storage-label">Última Atualização:</span>
            <span class="storage-value">${new Date().toLocaleString('pt-BR')}</span>
        </div>
    `;
}
