const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());

const partidas = [
    {
        id: 1,
        jugador: "Carlos",
        numeroSecreto: 7,
        intentos: 0,
        estado: "EN_CURSO",
        ganado: false
    },
    {
        id: 2,
        jugador: "Ana",
        numeroSecreto: 3,
        intentos: 2,
        estado: "FINALIZADA",
        ganado: true
    }
];

// 1. Registrar una nueva partida
app.post('/partidas', (req, res) => {
    const { jugador } = req.body;

    if (!jugador) {
        return res.status(400).json({ error: "El nombre del jugador es obligatorio" });
    }

    const nuevaPartida = {
        id: partidas.length > 0 ? partidas[partidas.length - 1].id + 1 : 1,
        jugador,
        numeroSecreto: Math.floor(Math.random() * 10) + 1, // Aleatorio entre 1 y 10
        intentos: 0,
        estado: "EN_CURSO",
        ganado: false
    };

    partidas.push(nuevaPartida);
    res.status(201).json(nuevaPartida);
});

// 2. Consultar todas las partidas
app.get('/partidas', (req, res) => {
    res.json(partidas);
});

// 3. Adivinar número en una partida específica
app.post('/partidas/:id/adivinar', (req, res) => {
    const id = parseInt(req.params.id);
    const { numero } = req.body;

    const partida = partidas.find(p => p.id === id);

    if (!partida) {
        return res.status(404).json({ error: "Partida no encontrada" });
    }

    if (partida.estado === "FINALIZADA") {
        return res.status(400).json({ error: "No se permite jugar en partidas finalizadas" });
    }

    if (typeof numero !== 'number' || numero < 1 || numero > 10) {
        return res.status(400).json({ error: "Debes enviar un número válido entre 1 y 10" });
    }

    partida.intentos += 1;

    if (numero < partida.numeroSecreto) {
        return res.json({ mensaje: "El número secreto es mayor", intentos: partida.intentos });
    }

    if (numero > partida.numeroSecreto) {
        return res.json({ mensaje: "El número secreto es menor", intentos: partida.intentos });
    }

    // Si acierta
    partida.estado = "FINALIZADA";
    partida.ganado = true;

    return res.json({
        mensaje: "¡Felicidades! Has adivinado el número secreto",
        partida
    });
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});