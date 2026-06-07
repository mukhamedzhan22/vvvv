document.addEventListener('DOMContentLoaded', () => {

    // ==========================================================================
    // НАСТРОЙКИ TELEGRAM BOT API (ТВОЙ ТОКЕН И ТВОЙ НАСТОЯЩИЙ ID)
    // ==========================================================================
    const TG_TOKEN = "8870076577:AAEPUeRYUpYne5gg5QPf8TnLr7yggTR2Rww";
    const TG_CHAT_ID = "8261515890"; // Твой личный ID из getmyid_bot

    // ==========================================================================
    // ЛОГИКА ТАЙМЕРА ОБРАТНОГО ОТСЧЕТА
    // ==========================================================================
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 3);

    let timerId = null;

    function updateTimer() {
        const now = new Date();
        const diff = deadline - now;

        if (diff <= 0) {
            clearInterval(timerId);
            document.getElementById('days').textContent = '0';
            document.getElementById('hours').textContent = '00';
            document.getElementById('minutes').textContent = '00';
            document.getElementById('seconds').textContent = '00';
            return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diff / 1000 / 60) % 60);
        const seconds = Math.floor((diff / 1000) % 60);

        const daysEl = document.getElementById('days');
        const hoursEl = document.getElementById('hours');
        const minutesEl = document.getElementById('minutes');
        const secondsEl = document.getElementById('seconds');

        if (daysEl) daysEl.textContent = days;
        if (hoursEl) hoursEl.textContent = String(hours).padStart(2, '0');
        if (minutesEl) minutesEl.textContent = String(minutes).padStart(2, '0');
        if (secondsEl) secondsEl.textContent = String(seconds).padStart(2, '0');
    }

    updateTimer();
    timerId = setInterval(updateTimer, 1000);


    // ==========================================================================
    // СТРУКТУРА ДАННЫХ ДЛЯ ШОУРУМА АВТОМОБИЛЕЙ
    // ==========================================================================
    const carData = {
        tank300: {
            name: "TANK 300",
            benefit: "ВЫГОДА ПО TRADE-IN",
            benefitPrice: "ДО 450 000 ₽",
            colors: ["red", "orange", "grey", "black", "white"],
            images: {
                red: "./IMG/300red.png",
                orange: "./IMG/orange300.svg",
                grey: "./IMG/silver300.svg",
                black: "./IMG/black300.svg",
                white: "./IMG/white00.svg"
            },
            defaultColor: "red"
        },
        tank500: {
            name: "TANK 500",
            benefit: "ВЫГОДА ПО TRADE-IN",
            benefitPrice: "ДО 600 000 ₽",
            colors: ["t500-beige", "t500-light-grey", "t500-silver", "t500-black"],
            images: {
                "t500-beige": "./IMG/5001.svg",
                "t500-light-grey": "./IMG/5002.svg",
                "t500-silver": "./IMG/5003.svg",
                "t500-black": "./IMG/5004.svg"
            },
            defaultColor: "t500-beige"
        }
    };

    let currentModel = "tank300";

    const tabButtons = document.querySelectorAll('.tab-btn');
    const colorPickerContainer = document.getElementById('colorPicker');
    const carNameEl = document.getElementById('carName');
    const carBenefitEl = document.getElementById('carBenefit');
    const mainCarImageEl = document.getElementById('mainCarImage');

    function renderColorPicker(modelKey, activeColor) {
        if (!colorPickerContainer) return;
        colorPickerContainer.innerHTML = '';

        carData[modelKey].colors.forEach(color => {
            const option = document.createElement('div');
            option.classList.add('color-option');
            option.setAttribute('data-color', color);

            if (color === activeColor) {
                option.classList.add('active');
            }

            option.addEventListener('click', () => {
                if (option.classList.contains('active')) return;

                colorPickerContainer.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('active'));
                option.classList.add('active');

                const newImgSrc = carData[currentModel].images[color];
                if (mainCarImageEl) {
                    mainCarImageEl.style.opacity = '0';
                    setTimeout(() => {
                        mainCarImageEl.src = newImgSrc;
                        mainCarImageEl.style.opacity = '1';
                    }, 120);
                }
            });

            colorPickerContainer.appendChild(option);
        });
    }

    renderColorPicker(currentModel, carData[currentModel].defaultColor);

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const modelKey = button.getAttribute('data-model');
            if (modelKey === currentModel) return;

            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            currentModel = modelKey;
            const modelInfo = carData[modelKey];

            if (carNameEl) carNameEl.textContent = modelInfo.name;
            if (carBenefitEl) carBenefitEl.innerHTML = `${modelInfo.benefit}<br><span class="price-highlight" id="carBenefitPrice">${modelInfo.benefitPrice}</span>`;

            renderColorPicker(modelKey, modelInfo.defaultColor);

            if (mainCarImageEl) {
                mainCarImageEl.style.opacity = '0';
                setTimeout(() => {
                    mainCarImageEl.src = modelInfo.images[modelInfo.defaultColor];
                    mainCarImageEl.style.opacity = '1';
                }, 120);
            }
        });
    });


    // ==========================================================================
    // ДИНАМИЧЕСКИЕ МОДАЛЬНЫЕ ОКНА (ДВА РАЗНЫХ ОКНА)
    // ==========================================================================
    const modalOverlay = document.getElementById('callbackModal'); // Окно с машиной
    const modalOverlaySimple = document.getElementById('callbackModalSimple'); // Индивидуальное окно (Имя + Тел)

    const modalCloseBtn = document.getElementById('modalClose');
    const modalCloseBtnSimple = document.getElementById('modalCloseSimple');

    const modalTitle = document.getElementById('modalTitle');
    const modalTitleSimple = document.getElementById('modalTitleSimple');

    const modalSubmitBtn = document.getElementById('modalSubmitBtn');
    const modalSubmitBtnSimple = document.getElementById('modalSubmitBtnSimple');
    const modalModelSelect = document.getElementById('modalModelSelect');

    // Настройки текстов для кнопок
    const modalModes = {
        offer: { title: "ПОЛУЧИТЬ ПРЕДЛОЖЕНИЕ", buttonText: "Получить предложение" },
        timer: { title: "УЗНАТЬ ЦЕНУ С ВЫГОДАМИ", buttonText: "Узнать цену" },
        action: { title: "УЗНАТЬ СТОИМОСТЬ ПО АКЦИИ", buttonText: "Узнать стоимость" },
        testdrive: { title: "ЗАПИСЬ НА ТЕСТ-ДРАЙВ", buttonText: "Записаться на тест-драйв" },
        credit: { title: "РАССЧИТАТЬ КРЕДИТ", buttonText: "Рассчитать кредит" },
        service: { title: "ЗАПИСЬ НА СЕРВИС", buttonText: "Записаться на сервис" },
        tradein: { title: "ЗАЯВКА НА TRADE-IN", buttonText: "Отправить заявку" },
        call: { title: "ЗАКАЗАТЬ ОБРАТНЫЙ ЗВОНОК", buttonText: "Перезвоните мне" },
        corporate: { title: "КОРПОРАТИВНЫМ КЛИЕНТАМ", buttonText: "Отправить заявку" }
    };

    function openModal(modeType) {
        const config = modalModes[modeType] || modalModes.offer;

        // Распределяем, какое именно окно открывать
        if (modeType === 'call' || modeType === 'corporate') {
            // ОТКРЫВАЕМ ОКНО БЕЗ МАШИНЫ (С ИМЕНЕМ)
            if (!modalOverlaySimple) return;
            if (modalTitleSimple) modalTitleSimple.textContent = config.title;
            if (modalSubmitBtnSimple) modalSubmitBtnSimple.innerHTML = `${config.buttonText} <span class="arrow">&gt;</span>`;

            modalOverlaySimple.classList.add('active');
        } else {
            // ОТКРЫВАЕМ СТАНДАРТНОЕ ОКНО (С МАШИНОЙ)
            if (!modalOverlay) return;
            if (modalTitle) modalTitle.textContent = config.title;
            if (modalSubmitBtn) modalSubmitBtn.innerHTML = `${config.buttonText} <span class="arrow">&gt;</span>`;
            if (modalModelSelect) modalModelSelect.value = currentModel;

            modalOverlay.classList.add('active');
        }
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        if (modalOverlay) modalOverlay.classList.remove('active');
        if (modalOverlaySimple) modalOverlaySimple.classList.remove('active');
        document.body.style.overflow = '';
        document.getElementById('modalForm')?.reset();
        document.getElementById('modalFormSimple')?.reset();
    }

    document.querySelectorAll('[data-open-modal]').forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const mode = button.getAttribute('data-open-modal');
            openModal(mode);
        });
    });

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalCloseBtnSimple) modalCloseBtnSimple.addEventListener('click', closeModal);

    // Закрытие кликом по серой области
    window.addEventListener('click', (e) => {
        if (e.target === modalOverlay || e.target === modalOverlaySimple) closeModal();
    });

    // ==========================================================================
    // МАСКА ДЛЯ ВВОДА НОМЕРА ТЕЛЕФОНА
    // ==========================================================================
    const maskTargets = document.querySelectorAll('.phone-mask-target');
    maskTargets.forEach(inputEl => {
        inputEl.addEventListener('input', (e) => {
            let input = e.target.value.replace(/\D/g, '');
            if (input.startsWith('7') || input.startsWith('8')) {
                input = input.substring(1);
            }
            input = input.substring(0, 10);

            let formatted = '+7 ';
            if (input.length > 0) formatted += '(' + input.substring(0, 3);
            if (input.length >= 4) formatted += ') ' + input.substring(3, 6);
            if (input.length >= 7) formatted += '-' + input.substring(6, 8);
            if (input.length >= 9) formatted += '-' + input.substring(8, 10);

            e.target.value = input.length === 0 ? '' : formatted;
        });

        inputEl.addEventListener('keydown', (e) => {
            if (e.key === 'Backspace' && inputEl.value.length <= 4) {
                inputEl.value = '';
            }
        });
    });

    // ==========================================================================
    // ЛОГИКА ДЛЯ ДИСКЛЕЙМЕРА (АККОРДЕОН)
    // ==========================================================================
    const disclaimerToggle = document.getElementById('disclaimerToggle');
    const disclaimerPanel = document.getElementById('disclaimerPanel');

    if (disclaimerToggle && disclaimerPanel) {
        disclaimerToggle.addEventListener('click', () => {
            const wrapper = disclaimerToggle.parentElement;
            wrapper.classList.toggle('open');

            if (wrapper.classList.contains('open')) {
                disclaimerPanel.style.maxHeight = disclaimerPanel.scrollHeight + "px";
            } else {
                disclaimerPanel.style.maxHeight = "0";
            }
        });
    }

    // ==========================================================================
    // СВЕРХНАДЁЖНАЯ ОТПРАВКА ДАННЫХ В TELEGRAM
    // ==========================================================================
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const phoneInput = form.querySelector('.phone-mask-target');
            if (phoneInput && phoneInput.value.length < 18) {
                alert('Пожалуйста, введите корректный номер телефона.');
                return;
            }

            // Определяем, какая именно форма отправляется
            const isModalCar = form.id === 'modalForm';
            const isModalSimple = form.id === 'modalFormSimple';

            let requestType = "Заявка с сайта";
            let carModel = "";
            let userName = "";

            if (isModalCar) {
                const modalTitleEl = document.getElementById('modalTitle');
                if (modalTitleEl) requestType = modalTitleEl.textContent;

                const modelSelect = document.getElementById('modalModelSelect');
                if (modelSelect) carModel = modelSelect.options[modelSelect.selectedIndex].text;
            }
            else if (isModalSimple) {
                const modalTitleSimpleEl = document.getElementById('modalTitleSimple');
                if (modalTitleSimpleEl) requestType = modalTitleSimpleEl.textContent;

                const nameInput = form.querySelector('input[name="username"]');
                if (nameInput) userName = nameInput.value;
            }
            else {
                // Встроенные формы на странице (например, Кредит)
                const sectionTitle = form.closest('section')?.querySelector('h2');
                if (sectionTitle) requestType = sectionTitle.innerText || sectionTitle.textContent;
            }

            const phoneValue = phoneInput ? phoneInput.value : 'Не указан';

            // Очищаем текст от лишних символов
            requestType = requestType.replace(/<\/?[^>]+(>|$)/g, "").replace(/[<>]/g, "").trim();
            if (carModel) carModel = carModel.replace(/[<>]/g, "").trim();
            if (userName) userName = userName.replace(/[<>]/g, "").trim();

            // Собираем простое текстовое сообщение
            let message = "🔔 СВЕЖАЯ ЗАЯВКА С САЙТА\n\n";
            message += "Форма: " + requestType + "\n";
            if (userName) {
                message += "Имя клиента: " + userName + "\n";
            }
            message += "Телефон: " + phoneValue + "\n";
            if (isModalCar && carModel) {
                message += "Выбранный автомобиль: " + carModel + "\n";
            }

            const url = "https://api.telegram.org/bot" + TG_TOKEN + "/sendMessage";

            fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: TG_CHAT_ID,
                    text: message
                })
            })
                .then(response => {
                    if (response.ok) {
                        alert('Заявка успешно принята! Менеджер свяжется с вами.');
                        form.reset();
                        closeModal();
                    } else {
                        alert('Ошибка отправки. Пожалуйста, проверьте настройки бота.');
                    }
                })
                .catch(error => {
                    console.error('Ошибка сети:', error);
                    alert('Ошибка соединения с сервером Telegram.');
                });
        });
    });

    // ==========================================================================
    // ЛОГИКА ФИЛЬТРАЦИИ КОМПЛЕКТАЦИЙ (КОНФИГУРАТОР)
    // ==========================================================================
    const modelFilter = document.getElementById('filter-model');
    const complectFilter = document.getElementById('filter-complect');
    const engineFilter = document.getElementById('filter-engine');
    const carCards = document.querySelectorAll('.config-card');

    function applyFilters() {
        const selectedModel = modelFilter.value;
        const selectedComplect = complectFilter.value;
        const selectedEngine = engineFilter.value;

        carCards.forEach(card => {
            const cardModel = card.getAttribute('data-model');
            const cardComplect = card.getAttribute('data-complect');
            const cardEngine = card.getAttribute('data-engine');

            const matchesModel = selectedModel === 'all' || cardModel === selectedModel;
            const matchesComplect = selectedComplect === 'all' || cardComplect === selectedComplect;
            const matchesEngine = selectedEngine === 'all' || cardEngine === selectedEngine;

            if (matchesModel && matchesComplect && matchesEngine) {
                card.style.display = 'flex';
                setTimeout(() => {
                    card.style.opacity = '1';
                }, 10);
            } else {
                card.style.opacity = '0';
                card.style.display = 'none';
            }
        });
    }

    if (modelFilter && complectFilter && engineFilter) {
        modelFilter.addEventListener('change', applyFilters);
        complectFilter.addEventListener('change', applyFilters);
        engineFilter.addEventListener('change', applyFilters);
    }

});