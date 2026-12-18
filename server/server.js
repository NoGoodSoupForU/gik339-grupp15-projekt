// == Importera paket ==
const express = require('express');
const Database = require('better-sqlite3')

const app = express();
const PORT = 3000; 

// == Databas == 
// Skapar filen cars.db automatiskt om den inte finns
const db = new Database('cars.db');

// Skapar tabellen om den inte redan finns
db.prepare(`
    CREATE TABLE IF NOT EXISTS cars ( 
    id    INTEGER PRIMARY KEY AUTOINCREMENT,
    brand TEXT    NOT NULL,
    model TEXT    NOT NULL,
    year  INTEGER NOT NULL,
    color TEXT    NOT NULL
    )
    `).run();

    // == Middleware == 
    // Gör att servern kan läsa JSON i request body 
    app.use(express.json());

    // Tillåter anrop från Live Server 
    app.use((req, res, next) => { 
        res.header('Access-Control-Allow-Origin', '*');
        res.header('Access-Control-Allow-Headers', '*');
        res.header('Access-Control-Allow-Methods', '*');
        next();
});

// == Hjälpfunktion: kontrollera att alla fält finns == 
function isValidCar(car) {
    return car.brand && car.model && car.year && car.color;
}

// == READ: hämta alla bilar == 
app.get('/cars', (req, res) => {
    try { 
        const cars = db.prepare('SELECT * FROM cars').all();
    res.status(200).json(cars);
    } catch (error) {
        res.status(500).json({ message: 'Kunde inte hämta bilarna.' });
    }
});

// == READ: hämta en bil == 
app.get('/cars/:id', (req, res) => {
    try {
        const car = db.prepare('SELECT * FROM cars WHERE id = ?').get(req.params.id);

        if (!car) {
            return res.status(404).json({ message: 'Bilen hittades inte.'});
        }
        res.status(200).json(car);
    } catch (error) {
        res.status(500).json({ message: 'Kunde inte hämta bilen.'});
    }
});

// == CREATE: lägg till en ny bil == 
app.post('/cars', (req, res) => {
    const car = req.body;

    if (!isValidCar(car)) {
        return res.status(400).json({ message: 'Alla fält måste fyllas i.' });
    }

    try {
        //OBS: inget id skickas med - databasen sätter det själv 
        db.prepare(
            'INSERT INTO cars (brand, model, year, color) VALUES (?, ?, ?, ?)'
        ).run(car.brand, car.model, car.year, car.color);

        res.status(201).json({ message: 'Bilen har lagts till.'});
    }catch (error) {
        res.status(500).json({ message: 'Kunde inte lägga till bilen.'});
    }
});

// == UPDATE: ändra en befintlig bil == 
app.put('/cars', (req, res) => {
    const car = req.body;

    if (!car.id || !isValidCar(car)) {
        return res.status(400).json({ message: 'Id och alla fält måste skickas med.' })
    }

    try { 
        const result = db.prepare(
            'UPDATE cars SET brand = ?, model = ?, year = ?, color = ? WHERE id = ?'
        ).run(car.brand, car.model, car.year, car.color, car.id);

        if (result.changes === 0) {
            return res.status(404).json({ message: 'Bilen hittades inte.'});
        }
        res.status(200).json({ message: 'Bilen har uppdaterats.'});
    } catch (error) {
        res.status(500).json({ message: 'Kunde inte uppdatera bilen'});
    }
});

// == DELETE: ta bort en bil == 
app.delete('/cars/:id', (req, res) => {
    try {
        const result = db.prepare('DELETE FROM cars WHERE id = ?').run(req.params.id);

        if (result.changes === 0) {
            return res.status(404).json({ message: 'Bilen hittades inte' });
        }
        res.status(200).json({ message: 'Bilen har tagits bort'});
    } catch (error) {
        res.status(500).json({ message: 'Kunde inte ta bort bilen' });
    }   
});

// == Starta servern == 
app.listen(PORT, () => {
    console.log(`Servern körs på http://localhost:${PORT}`);
});