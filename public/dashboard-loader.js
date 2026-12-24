const panel = document.getElementById('panel');
async function start() {
  panel.setAttribute('aria-busy','true');
  panel.textContent = 'Loading examination dashboard…';
  try {
    await import('./dashboard.js');
  } catch (error) {
    console.error('Dashboard startup failed', error);
    panel.replaceChildren();
    const message = document.createElement('p');
    message.setAttribute('role','alert');
    message.textContent = 'Unable to load the dashboard. Check your connection and reload.';
    const retry = document.createElement('button');
    retry.textContent = 'Reload dashboard';
    retry.addEventListener('click', () => location.reload());
    panel.append(message,retry);
  } finally {
    panel.removeAttribute('aria-busy');
  }
}
if (document.readyState === 'complete') start();
else window.addEventListener('load', start, {once:true});
