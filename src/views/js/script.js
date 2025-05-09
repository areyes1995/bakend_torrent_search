const base_uri = 'http://localhost:3000/streaming';

const video = document.getElementById('videoPlayer');
const player = new Plyr('#videoPlayer');
const streamRequester = document.getElementById('streamRequester');
const videoPlayer = document.getElementById('videoPlayer');

let monitorInterval = null;

async function loadFiles() {
    try {
        const response = await fetch(base_uri + '/files');
        const res = await response.json();

        if (res.data.error) {
            alert('Video no encontrado');
            return;
        }

        const files = res.data.files;
        const fileListElement = document.getElementById('fileList');

        files.forEach(filename => {
            const listItem = document.createElement('li');
            listItem.innerText = filename;

            listItem.addEventListener('click', async () => {
                player.stop();
                player.source = null;

                const videoSource = document.getElementById('videoSource');
                const stream_uri = base_uri + `/stream/1/${encodeURIComponent(filename)}`;
                videoSource.src = stream_uri;

                // Limpiar cualquier interval anterior
                if (monitorInterval) clearInterval(monitorInterval);

                videoPlayer.load();
                player.play();

                let lastTime = 0;
                let stuckCounter = 0;
                let hasStarted = false;

                // Escuchar cuando realmente empieza a reproducirse
                videoPlayer.addEventListener('playing', () => {
                    if (!hasStarted) {
                        hasStarted = true;

                        monitorInterval = setInterval(() => {
                            if (!videoPlayer.paused && !videoPlayer.ended) {
                                if (videoPlayer.currentTime === lastTime) {
                                    stuckCounter++;
                                    if (stuckCounter >= 3) {
                                        console.warn('⚠️ El video parece estar congelado. Reiniciando...');
                                        const resumeTime = videoPlayer.currentTime;
                                        resetVideoSrc(stream_uri, resumeTime);
                                    }
                                } else {
                                    stuckCounter = 0;
                                    lastTime = videoPlayer.currentTime;
                                }
                            }
                        }, 3000);
                    }
                }, { once: true });

                videoPlayer.onerror = function () {
                    alert('Error al cargar el video. Puede que el archivo no exista o haya un problema en el servidor.');
                };

                videoPlayer.addEventListener('ended', () => {
                    if (monitorInterval) clearInterval(monitorInterval);
                });
            });

            fileListElement.appendChild(listItem);
        });
    } catch (err) {
        alert('Error al obtener la lista de archivos');
    }
}

// 🔁 Función para reiniciar el src manteniendo el tiempo
function resetVideoSrc(uri, resumeTime) {
    const videoSource = document.getElementById('videoSource');

    // Pausar y limpiar
    videoPlayer.pause();
    videoSource.src = ''; // reset src
    videoPlayer.load();

    // Reiniciar con el mismo stream_uri
    videoSource.src = uri;
    videoPlayer.load();

    videoPlayer.addEventListener('loadedmetadata', () => {
        videoPlayer.currentTime = resumeTime;
        videoPlayer.play();
    }, { once: true });
}

loadFiles();
