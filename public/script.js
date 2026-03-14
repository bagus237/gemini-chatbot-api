(() => {
  'use strict'

  const form = document.getElementById('chat-form')
  const input = document.getElementById('user-input')
  const chatBox = document.getElementById('chat-box')

  function appendMessage(role, text) {
    const el = document.createElement('div')
    el.className = `message ${role}`
    el.textContent = text
    chatBox.appendChild(el)
    chatBox.scrollTop = chatBox.scrollHeight
    return el
  }

  async function sendMessageToServer(messageText) {
    const payload = { conversation: [{ role: 'user', text: messageText }] }
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    return res.json()
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const text = (input.value || '').trim()
    if (!text) return

    appendMessage('user', text)
    input.value = ''
    input.disabled = true
    const thinkingEl = appendMessage('bot', 'Thinking...')
    thinkingEl.classList.add('thinking')

    try {
      const data = await sendMessageToServer(text)
      const reply = data && data.result
      if (reply) {
        thinkingEl.textContent = reply
        thinkingEl.classList.remove('thinking')
      } else {
        thinkingEl.textContent = 'Sorry, no response received.'
        thinkingEl.classList.add('error')
      }
    } catch (err) {
      thinkingEl.textContent = 'Failed to get response from server.'
      thinkingEl.classList.add('error')
      console.error('Chat error:', err)
    } finally {
      input.disabled = false
      input.focus()
    }
  })

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const userMessage = input.value.trim();
    if (!userMessage) return;
    appendMessage('user', userMessage);
    input.value = '';
    // Placeholder bot reply
    setTimeout(() => {
      appendMessage('bot', 'Gemini is thinking... (this is dummy response)');
    }, 1000);
  })

  window.addEventListener('load', () => {
    input.focus()
  })
})()
