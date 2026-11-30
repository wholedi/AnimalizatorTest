const faqButton = document.querySelector('.header__button');
const faq = document.querySelector('.faq');
const faqClose = document.querySelector('.faq__close');
const main = document.querySelector('.main');

function toggleFaq() {
    const isOpen = document.body.classList.toggle('faq-open');
    faqButton.setAttribute('aria-expanded', isOpen);
    faq.inert = !isOpen;
    main.inert = isOpen;
    if (isOpen) {
        faqClose.focus();
    } else {
        faqButton.focus();
    }
}

faqButton.addEventListener('click', toggleFaq);
faqClose.addEventListener('click', toggleFaq);

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && document.body.classList.contains('faq-open')) {
        toggleFaq();
    }
});

const hero = document.querySelector('.hero');
const heroButton = document.querySelector('.hero__btn');
const pet = document.querySelector('.pet');
const petForm = document.querySelector('.pet__form');

const heightInput = document.querySelector('#pet-height');
const weightInput = document.querySelector('#pet-weight');
const nameInput = document.querySelector('#pet-name');
const description = document.querySelector('.pet__description');
const photoButton = document.querySelector('.pet__btn');
const result = document.querySelector('.result');
const resultTitle = document.querySelector('.result__title');
const resultBreed = document.querySelector('.result__breed');
const resultName = document.querySelector('.result__name');
const resultImage = document.querySelector('.result__img');
const resultSource = document.querySelector('.result__picture source');
const resultNotice = document.querySelector('.result__notice');
const download = document.querySelector('.result__download');
const reveal = document.querySelector('.pet__reveal');
const petImage = document.querySelector('.pet__img');
const heroNotice = document.querySelector('.hero__notice');
let animals;
let selectedAnimal;
let selection;
let screen = hero;
let requestId = 0;

const choicePopup = document.querySelector('.choice-popup-overlay');
const header = document.querySelector('.header');
const choicePopupClose = document.querySelector('.choice-popup__close');

function toggleChoicePopup(isOpen) {
    choicePopup.hidden = !isOpen;
    document.body.classList.toggle('choice-popup-open', isOpen);
    main.inert = isOpen;
    header.inert = isOpen;
    if (isOpen) {
        choicePopupClose.focus();
    } else {
        heroButton.focus();
    }
}

choicePopupClose.addEventListener('click', () => toggleChoicePopup(false));

document.addEventListener('keydown', event => {
    if (!choicePopup.hidden && event.key === 'Tab') {
        event.preventDefault();
        choicePopupClose.focus();
    }
});

document.addEventListener('click', event => {
    if (screen !== hero || !choicePopup.hidden || document.body.classList.contains('faq-open')) return;
    if (event.target.closest('.hero__item, button, a, .faq, .choice-popup')) return;
    const checked = hero.querySelector('input[name="pet"]:checked');
    if (checked) {
        checked.checked = false;
        requestId++;
        heroNotice.hidden = true;
    }
});

async function getAnimals() {
    if (!animals) {
        const response = await fetch('data/animals.json');
        if (!response.ok) throw new Error('JSON недоступен');
        animals = await response.json();
    }
    return animals;
}

function showScreen(next, focus) {
    screen.hidden = true;
    next.hidden = false;
    screen = next;
    window.scrollTo(0, 0);
    focus?.focus({ preventScroll: true });
}

function setRange(input, range) {
    input.min = range[0];
    input.max = range[1];
    input.closest('.pet__field').querySelector('p').textContent = `диапазон параметров (${range.join(' - ')})`;
}

function clearSelection() {
    selection = null;
    reveal.hidden = true;
    photoButton.hidden = true;
    description.hidden = true;
}

heroButton.addEventListener('click', async () => {
    const checked = document.querySelector('input[name="pet"]:checked');
    if (!checked) {
        toggleChoicePopup(true);
        return;
    }
    const id = ++requestId;
    heroButton.disabled = true;
    heroNotice.hidden = true;
    try {
        const data = await getAnimals();
        if (id !== requestId || !checked.checked || screen !== hero) return;
        selectedAnimal = data[checked.value];
        petForm.reset();
        clearValidation();
        clearSelection();
        setRange(heightInput, selectedAnimal.height);
        setRange(weightInput, selectedAnimal.weight);
        petImage.src = `images/${checked.value}-card.svg`;
        await petImage.decode();
        if (id !== requestId || !checked.checked || screen !== hero) return;
        petImage.alt = selectedAnimal.name;
        showScreen(pet, pet.querySelector('.pet__title'));
    } catch (error) {
        console.error('Ошибка загрузки данных питомцев:', error);
        if (id !== requestId) return;
        heroNotice.textContent = 'Не удалось загрузить данные. Проверьте подключение и путь к файлу animals.json.';
        heroNotice.hidden = false;
    } finally {
        heroButton.disabled = false;
    }
});

function inRange(value, range) {
    return value >= range[0] && value <= range[1];
}

petForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!selectedAnimal) return;
    const invalid = fields.filter(input => !validateField(input));
    if (invalid.length) {
        invalid[0].focus();
        return;
    }
    const height = Number(heightInput.value);
    const weight = Number(weightInput.value);
    const name = nameInput.value.trim();
    const breed = selectedAnimal.breeds.find(item =>
        item.height && item.weight && inRange(height, item.height) && inRange(weight, item.weight)
    ) || selectedAnimal.breeds.find(item => !item.height && !item.weight);
    selection = { breed, name };
    description.textContent = `Порода с весом ${weight}кг, и ростом ${height}см — ${breed.name}`;
    description.hidden = false;
    photoButton.hidden = false;
    reveal.hidden = false;
});

photoButton.addEventListener('click', () => {
    if (!selection) return;
    const { breed, name } = selection;
    resultBreed.textContent = `«${breed.name}»`;
    resultName.textContent = name;
    resultImage.alt = breed.name;
    resultImage.hidden = true;
    resultNotice.hidden = true;
    download.hidden = true;
    download.href = breed.image;
    resultSource.srcset = new URL(breed.image.replace(/\.jpe?g$/i, '.webp'), document.baseURI).href;
    resultImage.src = new URL(breed.image, document.baseURI).href;
    if (resultImage.complete && resultImage.naturalWidth > 0) {
        resultImage.hidden = false;
        download.hidden = false;
    }
    showScreen(result, resultTitle);
});

resultImage.addEventListener('load', () => {
    if (result.hidden) return;
    resultImage.hidden = false;
    resultNotice.hidden = true;
    download.hidden = false;
});

resultImage.addEventListener('error', () => {
    if (result.hidden) return;
    resultImage.hidden = true;
    resultNotice.hidden = false;
    download.hidden = true;
});

const fields = [heightInput, weightInput, nameInput];

function showFieldError(input, message) {
    const error = document.getElementById(`${input.id}-error`);
    input.classList.toggle('is-invalid', Boolean(message));
    input.setAttribute('aria-invalid', String(Boolean(message)));
    error.textContent = message;
    error.hidden = !message;
}

function validateField(input) {
    let message = '';
    const value = input.value.trim();

    if (input === nameInput) {
        if (value.length < 2 || value.length > 500) {
            message = 'Введите имя от 2 до 500 символов.';
        }
    } else {
        const label = input === heightInput ? 'рост' : 'вес';
        const unit = input === heightInput ? 'см' : 'кг';
        if (input.validity.badInput || !value || !Number.isInteger(Number(value)) ||
            !inRange(Number(value), [Number(input.min), Number(input.max)])) {
            message = `Введите ${label} от ${input.min} до ${input.max} ${unit} (целое число).`;
        }
    }

    showFieldError(input, message);
    return !message;
}

function clearValidation() {
    fields.forEach(input => showFieldError(input, ''));
}

fields.forEach(input => {
    input.addEventListener('input', () => {
        validateField(input);
        clearSelection();
    });
    input.addEventListener('blur', () => {
        if (input.value || input.validity.badInput || input.classList.contains('is-invalid')) {
            validateField(input);
        }
    });
});

function reset() {
    requestId++;
    if (document.body.classList.contains('faq-open')) toggleFaq();
    petForm.reset();
    clearValidation();
    clearSelection();
    selectedAnimal = null;
    heroNotice.hidden = true;
    document.querySelectorAll('input[name="pet"]').forEach(input => input.checked = false);
    showScreen(hero);
}

document.querySelector('.result__retry').addEventListener('click', reset);
document.querySelector('.header__logo').addEventListener('click', reset);
