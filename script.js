let musicData = [];
let queue = [];
let currentArtist = null;
let currentPlaylist = [];
let currentTrackIndex = -1;

const audio = new Audio();
audio.volume = 0.5; 

const DOM = {
    artistsList: document.getElementById('artists-list'),
    tracksList: document.getElementById('tracks-list'),
    queueList: document.getElementById('queue-list'),
    artistNameTitle: document.getElementById('current-artist-name'),
    playPauseBtn: document.getElementById('btn-play-pause'),
    playIcon: document.getElementById('icon-play'),
    pauseIcon: document.getElementById('icon-pause'),
    prevBtn: document.getElementById('btn-prev'),
    nextBtn: document.getElementById('btn-next'),
    progressBar: document.getElementById('progress-bar'),
    volumeBar: document.getElementById('volume-bar'),
    timeCurrent: document.getElementById('time-current'),
    timeTotal: document.getElementById('time-total'),
    nowPlayingTitle: document.getElementById('now-playing-title'),
    nowPlayingArtist: document.getElementById('now-playing-artist')
};

async function initApp() {
    try {
        const response = await fetch('./data.json');
        musicData = await response.json();
        renderArtists();
        setupPlayerListeners();
    } catch (error) {
        console.error("Ошибка загрузки данных:", error);
    }
}

function renderArtists() {
    DOM.artistsList.innerHTML = '';
    musicData.forEach(artist => {
        const el = document.createElement('div');
        el.className = 'artist-item';
        el.innerHTML = `<img src="${artist.image}" alt="${artist.name}"><span>${artist.name}</span>`;
        
        el.addEventListener('click', () => {
            currentArtist = artist;
            currentPlaylist = artist.songs;
            DOM.artistNameTitle.textContent = artist.name;
            renderTracks();
        });
        
        DOM.artistsList.appendChild(el);
    });
}

function renderTracks() {
    DOM.tracksList.innerHTML = '';
    if (!currentArtist) return;

    currentPlaylist.forEach((song, index) => {
        const el = document.createElement('div');
        el.className = 'track-item';
        
        if (DOM.nowPlayingTitle.textContent === song.name) {
            el.classList.add('active-track');
        }

        el.innerHTML = `
            <img src="${song.image}" alt="${song.name}">
            <span class="track-info">${song.name}</span>
            <button class="add-to-queue-btn">+</button>
        `;

        el.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-queue-btn')) {
                addToQueue(song, currentArtist);
            } else {
                currentTrackIndex = index;
                playSong(song, currentArtist);
            }
        });

        DOM.tracksList.appendChild(el);
    });
}

function addToQueue(song, artist) {
    queue.push({ song, artist });
    renderQueue();
}

function renderQueue() {
    DOM.queueList.innerHTML = '';
    if (queue.length === 0) {
        DOM.queueList.innerHTML = '<li class="empty-queue">Черга порожня</li>';
        return;
    }

    queue.forEach((item) => {
        const el = document.createElement('li');
        el.className = 'queue-item';
        el.innerHTML = `<img src="${item.song.image}" alt="cover"><span>${item.song.name} - ${item.artist.name}</span>`;
        DOM.queueList.appendChild(el);
    });
}

function playSong(song, artist) {
    audio.src = song.src;
    audio.play();
    
    DOM.nowPlayingTitle.textContent = song.name;
    DOM.nowPlayingArtist.textContent = artist.abbr ? `${artist.name} (${artist.abbr})` : artist.name;
    
    DOM.playIcon.style.display = 'none';
    DOM.pauseIcon.style.display = 'block';
    
    renderTracks();
}

function playNext() {
    if (queue.length > 0) {
        const nextFromQueue = queue.shift();
        currentArtist = nextFromQueue.artist;
        currentPlaylist = currentArtist.songs;
        currentTrackIndex = currentPlaylist.findIndex(s => s.id === nextFromQueue.song.id);
        DOM.artistNameTitle.textContent = currentArtist.name;
        
        playSong(nextFromQueue.song, nextFromQueue.artist);
        renderQueue();
    } else if (currentPlaylist.length > 0) {
        currentTrackIndex++;
        if (currentTrackIndex >= currentPlaylist.length) {
            currentTrackIndex = 0;
        }
        playSong(currentPlaylist[currentTrackIndex], currentArtist);
    }
}

function playPrev() {
    if (currentPlaylist.length > 0) {
        currentTrackIndex--;
        if (currentTrackIndex < 0) {
            currentTrackIndex = currentPlaylist.length - 1;
        }
        playSong(currentPlaylist[currentTrackIndex], currentArtist);
    }
}

function setupPlayerListeners() {
    DOM.playPauseBtn.addEventListener('click', () => {
        if (!audio.src) return;
        if (audio.paused) {
            audio.play();
            DOM.playIcon.style.display = 'none';
            DOM.pauseIcon.style.display = 'block';
        } else {
            audio.pause();
            DOM.playIcon.style.display = 'block';
            DOM.pauseIcon.style.display = 'none';
        }
    });

    DOM.nextBtn.addEventListener('click', playNext);
    DOM.prevBtn.addEventListener('click', playPrev);

    audio.addEventListener('ended', playNext);

    audio.addEventListener('timeupdate', () => {
        DOM.timeCurrent.textContent = formatTime(audio.currentTime);
        DOM.timeTotal.textContent = formatTime(audio.duration);
        if (audio.duration) {
            DOM.progressBar.value = (audio.currentTime / audio.duration) * 100;
        }
    });

    DOM.progressBar.addEventListener('input', (e) => {
        if (audio.duration) {
            audio.currentTime = (e.target.value / 100) * audio.duration;
        }
    });

    DOM.volumeBar.value = audio.volume * 100;
    DOM.volumeBar.addEventListener('input', (e) => {
        audio.volume = e.target.value / 100;
    });
}

function formatTime(seconds) {
    if (isNaN(seconds)) return "00:00";
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

initApp();