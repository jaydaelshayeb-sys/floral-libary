document.addEventListener('DOMContentLoaded', () => {
    // Book class matching the Python implementation logic and typos
    class Book {
        constructor(title, author) {
            this.title = title;
            this.author = author;
            this.state = false; // false = In Library, true = Borrowed
        }

        borrow_book() {
            if (this.state === false) {
                this.state = true;
                return "you have succsesfully borrowed the book";
            } else {
                return "error this book is already borrowed";
            }
        }

        return_book() {
            if (this.state === true) {
                this.state = false;
                return "you have succsesfully returned the book";
            } else {
                return "error this book is already in libary";
            }
        }
    }

    // Default book list replicating the python mylist structure
    const books = [
        new Book("a good girls guide to murder", "polly jackson"),
        new Book("good girl bad blood", "polly jackson")
    ];

    // DOM Elements
    const bookGrid = document.getElementById('bookGrid');
    const bookSelect = document.getElementById('bookSelect');
    const consoleOutput = document.getElementById('consoleOutput');
    const totalCountEl = document.getElementById('totalBooksCount');
    const availCountEl = document.getElementById('availBooksCount');
    
    const viewBtn = document.getElementById('viewBtn');
    const borrowActionBtn = document.getElementById('borrowActionBtn');
    const returnActionBtn = document.getElementById('returnActionBtn');
    const exitBtn = document.getElementById('exitBtn');

    const libraryForm = document.getElementById('libraryForm');
    const submitActionBtn = document.getElementById('submitActionBtn');
    const cancelFormBtn = document.getElementById('cancelFormBtn');

    const addBookForm = document.getElementById('addBookForm');
    const newTitleInput = document.getElementById('newTitle');
    const newAuthorInput = document.getElementById('newAuthor');

    let currentAction = null; // 'borrow' or 'return'
    let isTerminated = false;

    // Initialize petals animation
    createPetals();
    renderLibrary();

    // Event Listeners for Main Controls
    viewBtn.addEventListener('click', () => {
        if (checkTerminated()) return;
        hideForm();
        
        // Simulating the Python stdout formatting of printing the raw list
        const listStr = books.map((b, idx) => {
            const hex = (0x000001D48DF3F970 + idx * 48).toString(16).toUpperCase();
            return `<__main__.book object at 0x${hex}>, '${b.title}', '${b.author}'`;
        }).join(', ');
        
        printConsole(`>_ python -c "print(mylist)"\n[${listStr}]`);
    });

    borrowActionBtn.addEventListener('click', () => {
        if (checkTerminated()) return;
        showForm('borrow');
    });

    returnActionBtn.addEventListener('click', () => {
        if (checkTerminated()) return;
        showForm('return');
    });

    exitBtn.addEventListener('click', () => {
        hideForm();
        isTerminated = true;
        printConsole(`>_ python -c "choice = 4"\ngo away yousef\n\n*** SESSION TERMINATED ***`);
    });

    // Form submissions
    cancelFormBtn.addEventListener('click', hideForm);

    libraryForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (checkTerminated()) return;

        const selectedIndex = parseInt(bookSelect.value);
        if (isNaN(selectedIndex) || selectedIndex < 0 || selectedIndex >= books.length) {
            printConsole(`>_ Error: No book selected.`);
            return;
        }

        const book = books[selectedIndex];
        executeBookAction(book, selectedIndex, currentAction);
        hideForm();
    });

    // Add new book (Donate)
    addBookForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (checkTerminated()) return;

        const title = newTitleInput.value.trim();
        const author = newAuthorInput.value.trim();

        if (title && author) {
            const newBook = new Book(title, author);
            books.push(newBook);
            newTitleInput.value = '';
            newAuthorInput.value = '';
            
            renderLibrary();
            printConsole(`>_ python -c "mylist.extend([book, '${title}', '${author}'])"\nSuccessfully donated "${title}" to the library.`);
            
            // Pop transition on new card
            const newCard = bookGrid.lastElementChild;
            newCard.style.animation = 'popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        }
    });

    // Helper functions
    function checkTerminated() {
        if (isTerminated) {
            alert("The library session has been exited (Go away Yousef!). Please refresh the page to re-enter.");
            return true;
        }
        return false;
    }

    function printConsole(text) {
        consoleOutput.innerHTML = text.replace(/\n/g, '<br>');
        consoleOutput.scrollTop = consoleOutput.scrollHeight;
    }

    function showForm(action) {
        currentAction = action;
        libraryForm.classList.remove('hidden');
        
        // Populate select list
        bookSelect.innerHTML = '';
        books.forEach((b, idx) => {
            const stateText = b.state ? "(Borrowed)" : "(In Library)";
            const option = document.createElement('option');
            option.value = idx;
            option.textContent = `${b.title} by ${b.author} ${stateText}`;
            bookSelect.appendChild(option);
        });

        submitActionBtn.textContent = action === 'borrow' ? "Borrow Book" : "Return Book";
        submitActionBtn.className = action === 'borrow' ? "btn btn-primary" : "btn btn-secondary";
        
        printConsole(`>_ python -c "choice = ${action === 'borrow' ? 2 : 3}"\nInput action requested. Please confirm book selection.`);
    }

    function hideForm() {
        libraryForm.classList.add('hidden');
        currentAction = null;
    }

    function executeBookAction(book, index, action) {
        const card = document.getElementById(`book-card-${index}`);
        let message = "";
        let isSuccess = false;

        if (action === 'borrow') {
            message = book.borrow_book();
            isSuccess = !message.startsWith("error");
            
            printConsole(`>_ python -c "book.borrow_book()"\n[STDOUT]: ${message}`);
            
            if (isSuccess) {
                triggerSuccessPetals(card);
            } else {
                triggerErrorShake(card);
            }
        } else if (action === 'return') {
            message = book.return_book();
            isSuccess = !message.startsWith("error");
            
            printConsole(`>_ python -c "book.return_book()"\n[STDOUT]: ${message}`);
            
            if (isSuccess) {
                triggerSuccessPetals(card);
            } else {
                triggerErrorShake(card);
            }
        }

        renderLibrary();
    }

    function triggerErrorShake(card) {
        if (!card) return;
        card.classList.add('error-state');
        setTimeout(() => {
            card.classList.remove('error-state');
        }, 500);
    }

    // Dynamic Shelf Renderer
    function renderLibrary() {
        bookGrid.innerHTML = '';
        let availableCount = 0;

        books.forEach((book, index) => {
            if (!book.state) availableCount++;

            const card = document.createElement('div');
            card.id = `book-card-${index}`;
            card.className = `book-card ${book.state ? 'borrowed-theme' : 'available-theme'}`;

            // Floral design corners & watermark
            card.innerHTML = `
                <div class="card-floral-corner top-left"></div>
                <div class="card-floral-corner bottom-right"></div>
                <div class="card-watermark">${book.state ? '🥀' : '🌸'}</div>
                
                <div class="book-info">
                    <div class="book-icon-frame">
                        <i class="fa-solid ${book.state ? 'fa-book' : 'fa-book-open'}"></i>
                    </div>
                    <div class="book-details">
                        <span class="book-title">${book.title}</span>
                        <span class="book-author">by ${book.author}</span>
                    </div>
                </div>
                
                <div class="card-right-group">
                    <span class="badge ${book.state ? 'badge-borrowed' : 'badge-available'}">
                        <i class="fa-solid ${book.state ? 'fa-circle-xmark' : 'fa-circle-check'}"></i>
                        ${book.state ? 'BORROWED' : 'IN LIBRARY'}
                    </span>
                    <div class="card-actions">
                        ${!book.state 
                            ? `<button class="btn-card btn-card-borrow" data-idx="${index}"><i class="fa-solid fa-hand-holding-hand"></i> Borrow</button>`
                            : `<button class="btn-card btn-card-return" data-idx="${index}"><i class="fa-solid fa-arrow-rotate-left"></i> Return</button>`
                        }
                    </div>
                </div>
            `;

            bookGrid.appendChild(card);
        });

        // Update stats
        totalCountEl.textContent = books.length;
        availCountEl.textContent = availableCount;

        // Attach event listeners to card actions
        document.querySelectorAll('.btn-card-borrow').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (checkTerminated()) return;
                const idx = parseInt(btn.getAttribute('data-idx'));
                executeBookAction(books[idx], idx, 'borrow');
            });
        });

        document.querySelectorAll('.btn-card-return').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (checkTerminated()) return;
                const idx = parseInt(btn.getAttribute('data-idx'));
                executeBookAction(books[idx], idx, 'return');
            });
        });
    }

    // Background drifting petals
    function createPetals() {
        const container = document.getElementById('petalsContainer');
        const petalCount = 18;
        const petalIcons = ['🌸', '🌺', '🍃', '🏵️'];

        for (let i = 0; i < petalCount; i++) {
            const petal = document.createElement('div');
            petal.className = 'petal-element';
            
            const size = Math.random() * 16 + 10;
            const left = Math.random() * 100;
            const delay = Math.random() * 10;
            const duration = Math.random() * 12 + 8;
            const icon = petalIcons[Math.floor(Math.random() * petalIcons.length)];

            petal.innerText = icon;
            petal.style.position = 'absolute';
            petal.style.top = '-50px';
            petal.style.left = `${left}%`;
            petal.style.fontSize = `${size}px`;
            petal.style.opacity = Math.random() * 0.5 + 0.25;
            petal.style.pointerEvents = 'none';
            petal.style.animation = `fall ${duration}s linear ${delay}s infinite`;
            
            container.appendChild(petal);
        }
    }

    // Particles explosion burst centered on card
    function triggerSuccessPetals(card) {
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        
        const container = document.getElementById('petalsContainer');
        const burstCount = 24;
        const burstEmojis = ['🌸', '✨', '💖', '💮', '🍃'];

        for (let i = 0; i < burstCount; i++) {
            const tempPetal = document.createElement('div');
            tempPetal.innerText = burstEmojis[Math.floor(Math.random() * burstEmojis.length)];
            tempPetal.style.position = 'fixed';
            tempPetal.style.left = `${centerX}px`;
            tempPetal.style.top = `${centerY}px`;
            tempPetal.style.fontSize = `${Math.random() * 20 + 12}px`;
            tempPetal.style.pointerEvents = 'none';
            tempPetal.style.zIndex = '100';
            
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 180 + 70;
            const x = Math.cos(angle) * distance;
            const y = Math.sin(angle) * distance;

            container.appendChild(tempPetal);

            tempPetal.animate([
                { transform: 'translate(-50%, -50%) scale(0) rotate(0deg)', opacity: 1 },
                { transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px)) scale(1.3) rotate(${Math.random() * 180}deg)`, opacity: 0.8 },
                { transform: `translate(calc(-50% + ${x * 1.2}px), calc(-50% + ${y * 1.2}px)) scale(0) rotate(${Math.random() * 360}deg)`, opacity: 0 }
            ], {
                duration: 1200,
                easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)'
            });

            setTimeout(() => {
                tempPetal.remove();
            }, 1200);
        }
    }
});
