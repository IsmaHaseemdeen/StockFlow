
function escapeCSV(value) {

  let text = String(value ?? '')

  // Protect spreadsheet applications
  // from formula injection

  if (
    typeof value === 'string' &&
    /^[\s]*[=+\-@]/.test(text)
  ) {
    text = "'" + text
  }

  return `"${text.replace(/"/g, '""')}"`
}

export function exportCSV(filename, headers, rows) {

  const content = [
    headers.map(escapeCSV).join(','),

    ...rows.map(row =>
      row.map(escapeCSV).join(',')
    )

  ].join('\r\n')

  const blob = new Blob(
    ['\uFEFF', content],
    {
      type: 'text/csv;charset=utf-8;'
    }
  )

  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')

  link.href = url
  link.download = filename

  document.body.appendChild(link)

  link.click()
  link.remove()

  setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 1000)
}
