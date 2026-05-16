import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import { getDatabase, ref, set, get, onValue, update, onDisconnect } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-database.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

let roomCode = null;
let playerColor = null;
let game = new Chess();
let isMyTurn = false;

const lobbyDiv = document.getElementById('lobby');
const gameDiv = document.getElementById('gameArea');
const roomInput = document.getElementById('roomCodeInput');
const btnCreate = document.getElementById('btnCreate');
const btnJoin = document.getElementById('btnJoin');
const board = document.getElementById('board');
const statusText = document.getElementById('statusText');
const roomCodeDisplay = document.getElementById('roomCodeDisplay');

board.showNotation = false;

function generateRoomCode() {
    return Math.random().toString(36).substring(2, 7).toUpperCase();
}

function startGameUI() {
    lobbyDiv.classList.add('hidden');
    gameDiv.classList.remove('hidden');
    roomCodeDisplay.textContent = roomCode;
    board.setAttribute('orientation', playerColor);
}

function updateStatus(data) {
    if (data.player2 === 'waiting') {
        statusText.textContent = "Menunggu lawan bergabung...";
        return;
    }

    if (game.game_over()) {
        if (game.in_checkmate()) {
            statusText.textContent = `Skakmat! ${game.turn() === 'w' ? 'Hitam' : 'Putih'} Menang.`;
        } else if (game.in_draw()) {
            statusText.textContent = "Permainan Remis.";
        } else {
            statusText.textContent = "Permainan Selesai.";
        }
        return;
    }

    if (game.in_check()) {
        statusText.textContent = "Skak!";
        statusText.style.color = "var(--error-color)";
        return;
    }
    
    statusText.style.color = "var(--text-primary)";
    if (isMyTurn) {
        statusText.textContent = "Giliran Anda!";
    } else {
        statusText.textContent = "Menunggu lawan...";
    }
}

const pieceSymbols = {
    'p': '♟', 'n': '♞', 'b': '♝', 'r': '♜', 'q': '♛',
    'P': '♙', 'N': '♘', 'B': '♗', 'R': '♖', 'Q': '♕'
};

const startingPieces = {
    'p': 8, 'n': 2, 'b': 2, 'r': 2, 'q': 1,
    'P': 8, 'N': 2, 'B': 2, 'R': 2, 'Q': 1
};

function updateCapturedPieces() {
    const currentPieces = {
        'p': 0, 'n': 0, 'b': 0, 'r': 0, 'q': 0,
        'P': 0, 'N': 0, 'B': 0, 'R': 0, 'Q': 0
    };
    
    const boardState = game.board();
    for (let row of boardState) {
        for (let square of row) {
            if (square) {
                const char = square.color === 'w' ? square.type.toUpperCase() : square.type;
                if (currentPieces[char] !== undefined) {
                    currentPieces[char]++;
                }
            }
        }
    }
    
    let whiteCaptured = '';
    let blackCaptured = '';
    
    for (const [piece, maxCount] of Object.entries(startingPieces)) {
        const count = maxCount - currentPieces[piece];
        if (count > 0) {
            const isWhite = piece === piece.toUpperCase();
            for (let i = 0; i < count; i++) {
                if (isWhite) {
                    whiteCaptured += pieceSymbols[piece];
                } else {
                    blackCaptured += pieceSymbols[piece];
                }
            }
        }
    }
    
    const capturedTop = document.getElementById('capturedTop');
    const capturedBottom = document.getElementById('capturedBottom');
    
    if (playerColor === 'white') {
        capturedBottom.textContent = blackCaptured;
        capturedTop.textContent = whiteCaptured;
    } else {
        capturedBottom.textContent = whiteCaptured;
        capturedTop.textContent = blackCaptured;
    }
}

function listenToRoom() {
    const roomRef = ref(db, 'rooms/' + roomCode);
    
    onValue(roomRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
            game.load(data.fen);
            board.setAttribute('position', data.fen);
            
            updateCapturedPieces();
            
            const turnColor = game.turn() === 'w' ? 'white' : 'black';
            isMyTurn = (playerColor === turnColor);
            
            updateStatus(data);
        }
    });
}

btnCreate.addEventListener('click', async () => {
    btnCreate.disabled = true;
    btnCreate.textContent = "Membuat...";
    
    const code = generateRoomCode();
    const roomRef = ref(db, 'rooms/' + code);
    
    try {
        await set(roomRef, {
            fen: game.fen(),
            player1: 'connected',
            player2: 'waiting',
            turn: 'w',
            timestamp: Date.now()
        });
        
        onDisconnect(roomRef).remove();
        
        roomCode = code;
        playerColor = 'white';
        
        startGameUI();
        listenToRoom();
    } catch (error) {
        alert("Gagal terhubung ke Firebase. Pastikan konfigurasi sudah benar.");
        btnCreate.disabled = false;
        btnCreate.textContent = "Buat Room Baru";
        console.error(error);
    }
});

btnJoin.addEventListener('click', async () => {
    const code = roomInput.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    
    if (!code) {
        alert("Masukkan kode room!");
        return;
    }
    
    btnJoin.disabled = true;
    btnJoin.textContent = "Bergabung...";

    const roomRef = ref(db, 'rooms/' + code);
    
    try {
        const snapshot = await get(roomRef);
        
        if (snapshot.exists()) {
            const data = snapshot.val();
            
            if (data.player2 === 'waiting') {
                await update(roomRef, { player2: 'connected' });
                
                roomCode = code;
                playerColor = 'black';
                
                startGameUI();
                listenToRoom();
            } else {
                alert("Room ini sudah penuh!");
                btnJoin.disabled = false;
                btnJoin.textContent = "Gabung Room";
            }
        } else {
            alert("Room tidak ditemukan atau sudah ditutup!");
            btnJoin.disabled = false;
            btnJoin.textContent = "Gabung Room";
        }
    } catch (error) {
        alert("Terjadi kesalahan sistem!");
        btnJoin.disabled = false;
        btnJoin.textContent = "Gabung Room";
        console.error(error);
    }
});

board.addEventListener('drag-start', (e) => {
    const { piece, source } = e.detail;
    
    if (game.game_over()) {
        e.preventDefault();
        return;
    }
    
    if (statusText.textContent === "Menunggu lawan bergabung...") {
        e.preventDefault();
        return;
    }

    if (!isMyTurn || piece.charAt(0) !== playerColor.charAt(0)) {
        e.preventDefault();
        return;
    }
});

board.addEventListener('drop', async (e) => {
    const { source, target, setAction } = e.detail;
    
    const move = game.move({
        from: source,
        to: target,
        promotion: 'q'
    });

    if (move === null) {
        setAction('snapback');
        return;
    }

    const roomRef = ref(db, 'rooms/' + roomCode);
    await update(roomRef, {
        fen: game.fen(),
        turn: game.turn()
    });
});
