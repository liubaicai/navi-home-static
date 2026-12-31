// 在首次绘制前确定配色，避免暗色主题短暂闪白。
const root = document.documentElement;
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
let preference;
try {
    preference = localStorage.getItem('theme');
} catch { /* 默认跟随系统 */ }

function renderTheme() {
    root.dataset.theme = preference === 'dark' || preference === 'light'
        ? preference : (systemTheme.matches ? 'dark' : 'light');
    const button = document.querySelector('#theme-toggle');
    if (button) button.setAttribute('aria-pressed', String(root.dataset.theme === 'dark'));
}

renderTheme();
systemTheme.addEventListener('change', renderTheme);

function initThemeToggle() {
    const button = document.querySelector('#theme-toggle');
    button.setAttribute('aria-label', '深色模式');
    renderTheme();
    button.addEventListener('click', () => {
        preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
        renderTheme();
        try {
            localStorage.setItem('theme', preference);
        } catch { /* 仍可在当前页面切换 */ }
    });
}

function initClock() {
    const date = document.querySelector('#date');
    const clock = document.querySelector('#clock');
    const greeting = document.querySelector('#greeting');
    const weekday = new Intl.DateTimeFormat('zh-CN', { weekday: 'long' });
    const pad = n => String(n).padStart(2, '0');

    function updateClock() {
        const now = new Date();
        const hour = now.getHours();
        const today = [now.getFullYear(), pad(now.getMonth() + 1), pad(now.getDate())];
        const time = [hour, now.getMinutes(), now.getSeconds()].map(pad).join(':');
        clock.dateTime = clock.textContent = time;
        if (date.dateTime !== today.join('-')) {
            date.dateTime = today.join('-');
            date.textContent = `${today.join('.')} ${weekday.format(now)}`;
        }
        const message = hour < 6 ? '凌晨好' : hour < 12 ? '上午好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好';
        if (greeting.textContent !== message) greeting.textContent = message;
    }

    updateClock();
    setInterval(updateClock, 1000);
}

function initSearch() {
    const form = document.querySelector('form');
    const input = form.querySelector('input');
    const engine = document.querySelector('#engine');
    const providers = document.querySelector('#providers');
    const options = providers.querySelectorAll('button');
    const actions = {
        google: 'https://www.google.com/search',
        baidu: 'https://www.baidu.com/s',
        bing: 'https://cn.bing.com/search',
    };

    // 延续原有行为：在输入框回车留在当前标签，点击搜索按钮另开标签。
    input.addEventListener('keydown', event => {
        if (event.key === 'Enter' && !event.isComposing && event.keyCode !== 229) {
            event.preventDefault();
            form.requestSubmit();
        }
    });

    function showProviders(open) {
        providers.hidden = !open;
        engine.setAttribute('aria-expanded', String(open));
    }

    engine.addEventListener('click', () => showProviders(providers.hidden));
    for (const option of options) {
        option.addEventListener('click', () => {
            const name = option.dataset.engine;
            form.action = actions[name];
            input.name = name === 'baidu' ? 'wd' : 'q';
            engine.querySelector('use').setAttribute('href', `#${name}`);
            engine.setAttribute('aria-label', `选择搜索引擎，当前为${option.textContent.trim()}`);
            for (const button of options) button.setAttribute('aria-pressed', String(button === option));
            showProviders(false);
            input.focus();
        });
    }

    function dismiss(event) {
        if (!providers.hidden && !event.target.closest('.engines')) showProviders(false);
    }
    document.addEventListener('click', dismiss);
    document.addEventListener('focusin', dismiss);
    document.addEventListener('keydown', event => {
        if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
        if (event.key === 'Escape' && !providers.hidden) {
            showProviders(false);
            engine.focus();
        } else if (event.key === '/' && event.target !== input) {
            event.preventDefault();
            input.focus();
        }
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initClock();
    initSearch();
});
