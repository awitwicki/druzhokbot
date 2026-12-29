// Captcha demo. Mirrors the bot: six shuffled buttons, one correct, 90 seconds,
// and messages from an unverified newcomer are deleted.
(() => {
    const LIMIT = 90;
    const text = JSON.parse(document.getElementById('demo-text').textContent);
    const log = document.getElementById('log');
    const timer = document.getElementById('timer');
    const form = document.getElementById('composer');
    const input = form.querySelector('input');
    const send = form.querySelector('button');

    let state;
    let ticking;
    let captcha = [];

    function add(tag, className, content) {
        const el = document.createElement(tag);
        el.className = className;
        if (content) el.textContent = content;
        log.append(el);
        log.scrollTop = log.scrollHeight;
        return el;
    }

    function showTime(seconds) {
        timer.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
        timer.classList.toggle('low', seconds <= 15);
    }

    function finish(verified, message) {
        clearInterval(ticking);
        const hadFocus = log.contains(document.activeElement);
        captcha.forEach(el => el.remove());
        timer.textContent = '';
        state = verified ? 'verified' : 'kicked';
        add('p', 'note', message);
        input.disabled = send.disabled = !verified;

        const retry = add('button', 'retry', verified ? text.again : text.rejoin);
        retry.type = 'button';
        retry.addEventListener('click', () => {
            start();
            log.querySelector('.keys button').focus({ preventScroll: true });
        });
        if (hadFocus) (verified ? input : retry).focus({ preventScroll: true });
    }

    function start() {
        clearInterval(ticking);
        state = 'pending';
        log.replaceChildren();
        input.disabled = send.disabled = false;

        add('p', 'note', text.joined);
        const bubble = add('div', 'bubble');
        const name = document.createElement('strong');
        name.textContent = text.bot;
        bubble.append(name, text.captcha);

        const keys = add('div', 'keys');
        const options = [true, false, false, false, false, false];
        for (let i = options.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [options[i], options[j]] = [options[j], options[i]];
        }
        for (const correct of options) {
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = correct ? '🚫🤖' : '🦾🤖';
            button.setAttribute('aria-label', correct ? text.humanKey : text.robotKey);
            button.addEventListener('click', () => finish(correct, correct ? text.passed : text.failed));
            keys.append(button);
        }
        captcha = [bubble, keys];
        log.scrollTop = 0;

        const deadline = Date.now() + LIMIT * 1000;
        showTime(LIMIT);
        ticking = setInterval(() => {
            const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
            showTime(left);
            if (left === 0) finish(false, text.timeout);
        }, 250);
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        const message = input.value.trim();
        if (!message || state === 'kicked') return;
        input.value = '';
        const bubble = add('div', 'bubble mine', message);
        if (state === 'pending') {
            setTimeout(() => bubble.classList.add('deleted'), 500);
            setTimeout(() => {
                if (!bubble.isConnected) return;
                bubble.remove();
                if (!log.querySelector('.removed')) add('p', 'note removed', text.deleted);
            }, 1300);
        }
    });

    form.hidden = false;
    start();
})();
