export default async function loadPreferences() {
    const response = await fetch('http://localhost:5500/api/dashboard', {
        credentials: 'include'
    })
    const data = await response.json()

    if (!response.ok || !data.success) {
        throw new Error(data.message || data.error || 'Could not load preferences.')
    }

    return data
}
