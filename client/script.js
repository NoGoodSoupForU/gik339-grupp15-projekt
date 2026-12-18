// Adressen till vårt API (relativ sökväg fungerar så länge servern serverar client mappen)
const url = 'http://localhost:3000/cars';

// Hämta element från HTML-sidan
const carForm = document.getElementById('carForm');
const carList = document.getElementById('carList');
const formTitle = document.getElementById('formTitle');
const submitButton = document.getElementById('submitButton');
const cancelButton = document.getElementById('cancelButton');

// Meddelanderutan (Bootstrap Modal)
const messageModal = new bootstrap.Modal(document.getElementById('messageModal'));

// Händelselyssnare
window.addEventListener('load', fetchData);       // hämta bilar när sidan laddas
carForm.addEventListener('submit', handleSubmit); // SAMMA lyssnare för skapa och ändra
cancelButton.addEventListener('click', resetForm);


// READ: hämta alla bilar och visa dem i listan
function fetchData() {
    fetch(url)
        .then((response) => {
            if (!response.ok) {
                throw new Error('Kunde inte hämta bilarna.');
            }
            return response.json();
        })
        .then((cars) => {
            carList.innerHTML = '';

            if (cars.length === 0) {
                carList.innerHTML = '<p class="text-muted">Inga bilar finns än. Lägg till en!</p>';
                return;
            }

            cars.forEach((car) => {
                // Skapa kort med DOM-metoder (säkrare än innerHTML med användardata)
                const col = document.createElement('div');
                col.className = 'col-12 col-md-6';

                const card = document.createElement('div');
                card.className = 'card h-100 shadow-sm';
                // Kolumnen "color" styr kortets vänsterkant (grafisk aspekt). id visas INTE.
                card.style.borderLeft = `10px solid ${car.color}`;

                const body = document.createElement('div');
                body.className = 'card-body';

                const title = document.createElement('h3');
                title.className = 'h5 card-title';
                title.textContent = `${car.brand} ${car.model}`;

                const yearText = document.createElement('p');
                yearText.className = 'card-text mb-3';
                yearText.textContent = `Årsmodell: ${car.year}`;

                const editBtn = document.createElement('button');
                editBtn.className = 'btn btn-sm btn-outline-primary me-2';
                editBtn.textContent = 'Ändra';
                editBtn.addEventListener('click', () => setCurrentCar(car.id));

                const deleteBtn = document.createElement('button');
                deleteBtn.className = 'btn btn-sm btn-outline-danger';
                deleteBtn.textContent = 'Ta bort';
                deleteBtn.addEventListener('click', () => deleteCar(car.id));

                body.append(title, yearText, editBtn, deleteBtn);
                card.appendChild(body);
                col.appendChild(card);
                carList.appendChild(col);
            });
        })
        .catch(() => showMessage('Fel', 'Kunde inte hämta bilarna. Är servern igång?'));
}


// Fyll formuläret med en bils data (inför ändring)
function setCurrentCar(id) {
    fetch(`${url}/${id}`)
        .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
        .then(({ ok, data }) => {
            if (!ok) {
                showMessage('Något gick fel', data.error || data.message || 'Kunde inte hämta bilen.');
                return;
            }

            carForm.carId.value = data.id;
            carForm.brand.value = data.brand;
            carForm.model.value = data.model;
            carForm.year.value = data.year;
            carForm.color.value = data.color;

            formTitle.textContent = 'Ändra bil';
            submitButton.textContent = 'Spara ändringar';
            cancelButton.classList.remove('d-none');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        })
        .catch(() => showMessage('Fel', 'Kunde inte nå servern.'));
}


// ===== CREATE och UPDATE: samma funktion för båda =====
function handleSubmit(event) {
    event.preventDefault(); // stoppa att sidan laddas om

    const car = {
        brand: carForm.brand.value,
        model: carForm.model.value,
        year: Number(carForm.year.value),
        color: carForm.color.value
    };

    // Om det dolda id-fältet har ett värde ändrar vi en bil, annars skapar vi en ny
    const id = carForm.carId.value;
    let method = 'POST';
    if (id) {
        car.id = Number(id);
        method = 'PUT';
    }

    fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(car) // skicka som JSON
    })
        .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
        .then(({ ok, data }) => {
            showMessage(ok ? 'Klart!' : 'Något gick fel', data.message);
            if (ok) {
                resetForm();
                fetchData(); // uppdatera listan utan sidomladdning
            }
        })
        .catch(() => showMessage('Fel', 'Kunde inte nå servern.'));
}


// DELETE: ta bort en bil
function deleteCar(id) {
    fetch(`${url}/${id}`, { method: 'DELETE' })
        .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
        .then(({ ok, data }) => {
            const text = data.message || data.error || (ok ? 'Bilen togs bort.' : 'Kunde inte ta bort bilen.');
            showMessage(ok ? 'Klart!' : 'Något gick fel', text);
            if (ok) {
                if (carForm.carId.value === String(id)) {
                    resetForm();
                }
                fetchData(); // uppdatera listan utan sidomladdning
            }
        })
        .catch(() => showMessage('Fel', 'Kunde inte nå servern.'));
}


// Töm formuläret och gå tillbaka till "Lägg till" läge
function resetForm() {
    carForm.reset();
    carForm.carId.value = '';
    formTitle.textContent = 'Lägg till bil';
    submitButton.textContent = 'Lägg till';
    cancelButton.classList.add('d-none');
}


// Visa meddelanderutan
function showMessage(title, text) {
    document.getElementById('messageTitle').textContent = title;
    document.getElementById('messageText').textContent = text;
    messageModal.show();
}