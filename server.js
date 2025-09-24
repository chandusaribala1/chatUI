
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',     
    user: 'root',
    password: 'root',
    database: 'chat',
    port: 3306            
});

db.connect(err => {
    if (err) {
        console.error('Error connecting to database:', err);
        return;
    }
    console.log('Connected to MySQL database.');
});

app.use(express.static('public'));


io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);


    db.query('SELECT * FROM messages ORDER BY timestamp ASC', (err, results) => {
        if (err) throw err;
        socket.emit('load messages', results);
    });

    socket.on('new message', (data) => {
        const { sender_id, message_text, is_anonymous } = data;
        const timestamp = new Date();


        const query = 'INSERT INTO messages (sender_id, message_text, is_anonymous, timestamp) VALUES (?, ?, ?, ?)';
        db.query(query, [sender_id, message_text, is_anonymous, timestamp], (err, result) => {
            if (err) throw err;
            console.log('Message saved to database. Broadcasting...');
    console.log('Data to be broadcasted:', {
        id: result.insertId,
        sender_id,
        message_text,
        is_anonymous,
        timestamp
    });

    io.emit('new message', {
        id: result.insertId,
        sender_id,
        message_text,
        is_anonymous,
        timestamp
            });
        });
    });

    socket.on('disconnect', () => {
        console.log('A user disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 3000; 
http.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});