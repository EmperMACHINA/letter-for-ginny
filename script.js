document.addEventListener("DOMContentLoaded", function () {
    /* ========================================
       FIND HTML ELEMENTS
       ======================================== */

    const envelopeButton =
        document.querySelector("#envelope-button");

    const envelope =
        document.querySelector("#envelope");

    const envelopeScreen =
        document.querySelector("#envelope-screen");

    const letterSection =
        document.querySelector("#letter-section");

    const clickInstruction =
        document.querySelector("#click-instruction");

    const musicButton =
        document.querySelector("#music-button");

    const musicIcon =
        document.querySelector("#music-icon");

    const backgroundMusic =
        document.querySelector("#background-music");


    /* ========================================
       CHECK REQUIRED ELEMENTS
       ======================================== */

    if (
        !envelopeButton ||
        !envelope ||
        !envelopeScreen ||
        !letterSection ||
        !clickInstruction
    ) {
        console.error(
            "Envelope elements are missing from index.html."
        );

        return;
    }

    if (
        !musicButton ||
        !musicIcon ||
        !backgroundMusic
    ) {
        console.error(
            "Music elements are missing from index.html."
        );

        return;
    }


    /* ========================================
       STARTING SETTINGS
       ======================================== */

    let envelopeStage = 0;
    let envelopeLocked = false;

    /*
    Volume range:
    0.0 = silent
    1.0 = maximum
    */

    backgroundMusic.volume = 0.25;
    backgroundMusic.loop = true;

    musicButton.setAttribute(
        "aria-pressed",
        "false"
    );


    /* ========================================
       ATTEMPT IMMEDIATE MUSIC
       ======================================== */

    attemptImmediatePlayback();

    function attemptImmediatePlayback() {
        const playRequest =
            backgroundMusic.play();

        /*
        Older browsers may not return a Promise.
        */

        if (playRequest === undefined) {
            showPlayingState();
            return;
        }

        playRequest
            .then(function () {
                showPlayingState();
            })
            .catch(function () {
                /*
                Audible autoplay was blocked.

                Retry when Ginny first clicks, taps,
                or presses a keyboard key.
                */

                addMusicFallbackListeners();
                showPausedState();
            });
    }


    /* ========================================
       AUTOPLAY FALLBACK
       ======================================== */

    function addMusicFallbackListeners() {
        document.addEventListener(
            "pointerdown",
            startMusicAfterInteraction,
            {
                once: true
            }
        );

        document.addEventListener(
            "keydown",
            startMusicAfterInteraction,
            {
                once: true
            }
        );
    }

    function startMusicAfterInteraction(event) {
        /*
        If the first interaction is directly with
        the music button, allow that button's own
        click handler to control playback.

        This prevents the song from playing and
        immediately pausing on the same click.
        */

        if (
            event.target instanceof Element &&
            event.target.closest("#music-button")
        ) {
            removeMusicFallbackListeners();
            return;
        }

        if (backgroundMusic.paused) {
            playMusic();
        }

        removeMusicFallbackListeners();
    }

    function removeMusicFallbackListeners() {
        document.removeEventListener(
            "pointerdown",
            startMusicAfterInteraction
        );

        document.removeEventListener(
            "keydown",
            startMusicAfterInteraction
        );
    }


    /* ========================================
       ENVELOPE INTERACTION
       ======================================== */

    envelopeButton.addEventListener(
        "click",
        function () {
            /*
            Prevent rapid clicks from interfering
            with an animation.
            */

            if (envelopeLocked) {
                return;
            }


            /*
            FIRST CLICK:
            Open the envelope and reveal:
            "My love, my Ginny."
            */

            if (envelopeStage === 0) {
                envelopeStage = 1;
                envelopeLocked = true;

                envelope.classList.add("open");

                clickInstruction.textContent =
                    "Your message is opening...";

                /*
                Additional playback fallback.
                */

                if (backgroundMusic.paused) {
                    playMusic();
                }

                setTimeout(function () {
                    clickInstruction.textContent =
                        "▶ Click again to read my letter";

                    envelopeLocked = false;
                }, 900);

                return;
            }


            /*
            SECOND CLICK:
            Hide the envelope and reveal the
            complete letter and memory gallery.
            */

            if (envelopeStage === 1) {
                envelopeStage = 2;
                envelopeLocked = true;

                clickInstruction.textContent =
                    "Loading our memories...";

                setTimeout(function () {
                    envelopeScreen.classList.add(
                        "hidden"
                    );

                    letterSection.classList.remove(
                        "hidden"
                    );

                    letterSection.scrollIntoView({
                        behavior: "smooth",
                        block: "start"
                    });

                    envelopeLocked = false;
                }, 350);
            }
        }
    );


    /* ========================================
       MUSIC BUTTON
       ======================================== */

    musicButton.addEventListener(
        "click",
        function () {
            removeMusicFallbackListeners();

            if (backgroundMusic.paused) {
                playMusic();
            } else {
                pauseMusic();
            }
        }
    );


    /* ========================================
       PLAY MUSIC
       ======================================== */

    function playMusic() {
        const playRequest =
            backgroundMusic.play();

        if (playRequest === undefined) {
            showPlayingState();
            return;
        }

        playRequest
            .then(function () {
                showPlayingState();
            })
            .catch(function (error) {
                console.warn(
                    "The browser blocked music playback:",
                    error
                );

                showPausedState();
            });
    }


    /* ========================================
       PAUSE MUSIC
       ======================================== */

    function pauseMusic() {
        backgroundMusic.pause();

        showPausedState();
    }


    /* ========================================
       MUSIC BUTTON APPEARANCE
       ======================================== */

    function showPlayingState() {
        musicIcon.textContent = "♫";

        musicButton.classList.add("playing");

        musicButton.setAttribute(
            "aria-pressed",
            "true"
        );

        musicButton.setAttribute(
            "aria-label",
            "Pause music"
        );
    }

    function showPausedState() {
        musicIcon.textContent = "♪";

        musicButton.classList.remove("playing");

        musicButton.setAttribute(
            "aria-pressed",
            "false"
        );

        musicButton.setAttribute(
            "aria-label",
            "Play music"
        );
    }


    /* ========================================
       KEEP MUSIC STATE SYNCHRONISED
       ======================================== */

    backgroundMusic.addEventListener(
        "play",
        showPlayingState
    );

    backgroundMusic.addEventListener(
        "pause",
        showPausedState
    );

    /*
    The loop property normally handles this.
    This listener is an additional fallback.
    */

    backgroundMusic.addEventListener(
        "ended",
        function () {
            backgroundMusic.currentTime = 0;
            playMusic();
        }
    );

    backgroundMusic.addEventListener(
        "error",
        function () {
            console.error(
                "The song could not be loaded. " +
                "Check that music/song.mp3 exists."
            );

            musicIcon.textContent = "!";

            musicButton.classList.remove("playing");

            musicButton.setAttribute(
                "aria-pressed",
                "false"
            );

            musicButton.setAttribute(
                "aria-label",
                "Music could not be loaded"
            );
        }
    );
});