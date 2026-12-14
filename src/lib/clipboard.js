// Копирование текста: navigator.clipboard, запасной путь через скрытый textarea.
// Возвращает Promise<boolean>: true, если текст скопирован.
export async function copyText(text) {
  const value = String(text ?? '')
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // нет разрешения или небезопасный адрес: пробуем запасной путь
  }
  return legacyCopy(value)
}

function legacyCopy(value) {
  if (typeof document === 'undefined') return false
  const active = document.activeElement
  const area = document.createElement('textarea')
  area.value = value
  area.setAttribute('readonly', '')
  area.setAttribute('aria-hidden', 'true')
  area.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none'
  document.body.appendChild(area)
  try {
    area.select()
    area.setSelectionRange(0, value.length)
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    document.body.removeChild(area)
    if (active instanceof HTMLElement) active.focus()
  }
}
