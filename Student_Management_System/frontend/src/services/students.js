export async function createStudent(student) {
  const response = await fetch('/api/students', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(student),
  })

  if (response.status === 400) {
    throw new Error('Enter a name and a valid email address.')
  }
  if (response.status !== 201) {
    throw new Error('The server could not confirm the save.')
  }

  return response.json()
}

export async function getStudents() {
  const response = await fetch('/api/students/list')
  if (!response.ok) {
    throw new Error('Could not load students.')
  }

  const students = await response.json()
  if (!Array.isArray(students)) {
    throw new Error('Expected a list of students.')
  }
  return students
}
