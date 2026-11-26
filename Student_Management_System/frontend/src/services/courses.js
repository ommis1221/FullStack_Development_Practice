const coursesUrl = '/api/courses'

async function requestCourse(url, options) {
  const response = await fetch(url, options)
  if (response.status === 404) {
    throw new Error('Course not found. Refresh the list and try again.')
  }
  if (!response.ok) {
    throw new Error('The course request failed. Try again.')
  }
  if (response.status === 204) {
    return
  }
  return response.json()
}

export async function getCourses(signal) {
  const courses = await requestCourse(coursesUrl, { signal })
  if (!Array.isArray(courses)) {
    throw new Error('Expected a list of courses.')
  }
  return courses
}

export function getCourse(id) {
  return requestCourse(`${coursesUrl}/${id}`)
}

export function saveCourse(course, id) {
  return requestCourse(id === null ? coursesUrl : `${coursesUrl}/${id}`, {
    method: id === null ? 'POST' : 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(course),
  })
}

export function deleteCourse(id) {
  return requestCourse(`${coursesUrl}/${id}`, { method: 'DELETE' })
}
