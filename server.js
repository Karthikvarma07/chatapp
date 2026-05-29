const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');

const app = express();

const server = http.createServer(app);

const io = new Server(server);

let onlineUsers = 0;

app.use(express.static('public'));

/* MongoDB Connection */

mongoose.connect('mongodb+srv://karthikvarma:karthik77@cluster0.wrif7cw.mongodb.net/?appName=Cluster0')

.then(() => console.log('MongoDB Connected'))

.catch(err => console.log(err));

/* Message Schema */

const messageSchema = new mongoose.Schema({


username: String,

text: String,

time: String


});

const Message = mongoose.model('Message', messageSchema);

/* Load Old Messages */

app.get('/messages', async (req, res) => {


const messages = await Message.find();

res.json(messages);


});

/* Socket Connection */

io.on('connection', (socket) => {


console.log('A user connected');

onlineUsers++;

io.emit('online users', onlineUsers);

/* New User */

socket.on('new user', (username) => {

    socket.username = username;

    io.emit('system message', `${username} joined the chat`);

});

/* Chat Message */

socket.on('chat message', async (data) => {

    const currentTime = new Date().toLocaleTimeString([], {

        hour: '2-digit',

        minute: '2-digit'

    });

    const newMessage = new Message({

        username: data.username,

        text: data.text,

        time: currentTime

    });

    await newMessage.save();

    io.emit('chat message', {

        username: data.username,

        text: data.text,

        time: currentTime

    });

});

/* Disconnect */

socket.on('disconnect', () => {

    if(socket.username){

        io.emit('system message',
            `${socket.username} left the chat`);

    }

    onlineUsers--;

    io.emit('online users', onlineUsers);

    console.log('User disconnected');

});


});

server.listen(3000, () => {


console.log('Server running on port 3000');


});
