import { useEffect, useState } from 'react'
import { deleteCourse, getCourse, getCourses, saveCourse } from '../services/courses.js'
import '../styles/directory.css'

const emptyForm = { courseCode: '', courseName: '' }

export default function CourseMaster() {
  const [courses, setCourses] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [busy, setBusy] = useState(true)
  const [message, setMessage] = useState('Loading courses…')

  useEffect(() => {
    const controller = new AbortController()
    getCourses(controller.signal)
      .then(list => {
        if (controller.signal.aborted) return
        setCourses(list)
        setMessage('')
      })
      .catch(() => {
        if (!controller.signal.aborted) setMessage('Could not load courses. Click Refresh.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false)
      })
    return () => controller.abort()
  }, [])

  function resetForm() {
    setForm(emptyForm)
    setEditingId(null)
  }

  function handleCancelEdit() {
    resetForm()
    setMessage('')
  }

  async function runCourseAction(progress, action) {
    setBusy(true)
    setMessage(progress)
    try {
      await action()
    } catch (error) {
      setMessage(error instanceof TypeError || error instanceof SyntaxError
        ? 'Could not confirm the request. Check the connection and refresh.'
        : error.message)
    } finally {
      setBusy(false)
    }
  }

  function handleRefresh() {
    return runCourseAction('Loading courses…', async () => {
      setCourses(await getCourses())
      setMessage('')
    })
  }

  function handleEdit(id) {
    return runCourseAction('Loading course…', async () => {
      const course = await getCourse(id)
      setEditingId(course.id)
      setForm({ courseCode: course.courseCode, courseName: course.courseName })
      setMessage(`Editing ${course.courseCode}.`)
    })
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (busy || courses === null) return

    const course = {
      courseCode: form.courseCode.trim(),
      courseName: form.courseName.trim(),
    }
    if (!course.courseCode || !course.courseName) {
      setMessage('Enter a course code and a course name.')
      return
    }

    return runCourseAction('Saving course…', async () => {
      const saved = await saveCourse(course, editingId)
      setCourses(current => editingId === null
        ? [...current, saved]
        : current.map(item => item.id === saved.id ? saved : item))
      resetForm()
      setMessage(`Saved ${saved.courseCode}.`)
    })
  }

  function handleDelete(course) {
    if (!window.confirm(`Delete ${course.courseCode} — ${course.courseName}?`)) return

    return runCourseAction('Deleting course…', async () => {
      await deleteCourse(course.id)
      setCourses(current => current.filter(item => item.id !== course.id))
      if (editingId === course.id) resetForm()
      setMessage(`Deleted ${course.courseCode}.`)
    })
  }

  return (
    <section className="directory" aria-labelledby="course-master-title">
      <h2 id="course-master-title">Course Master</h2>
      <form className="student-form" onSubmit={handleSubmit}>
        <div className="student-field">
          <label htmlFor="course-code">Course code</label>
          <input id="course-code" value={form.courseCode} maxLength={50} required readOnly={busy}
            onChange={event => setForm({ ...form, courseCode: event.target.value })} />
        </div>
        <div className="student-field">
          <label htmlFor="course-name">Course name</label>
          <input id="course-name" value={form.courseName} maxLength={255} required readOnly={busy}
            onChange={event => setForm({ ...form, courseName: event.target.value })} />
        </div>
        <div className="student-form-footer">
          <div className="student-form-actions">
            <button type="submit" disabled={busy || courses === null}>
              {editingId === null ? 'Add course' : 'Save changes'}
            </button>
            {editingId !== null && (
              <button type="button" disabled={busy} onClick={handleCancelEdit}>
                Cancel edit
              </button>
            )}
          </div>
          <p role="status">{message}</p>
        </div>
      </form>
      <section className="student-list" aria-labelledby="course-list-title">
        <div className="student-list-header">
          <h2 id="course-list-title">Courses</h2>
          <div className="student-form-actions">
            <button type="button" disabled={busy} onClick={handleRefresh}>Refresh</button>
          </div>
        </div>
        {courses?.length === 0 && <p>No courses found.</p>}
        {courses?.length > 0 && (
          <div className="student-table-wrapper" tabIndex={0} role="region" aria-label="Course records">
            <table className="student-table" aria-labelledby="course-list-title">
              <thead>
                <tr>
                  <th scope="col">Code</th>
                  <th scope="col">Name</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {courses.map(course => (
                  <tr key={course.id}>
                    <td>{course.courseCode}</td>
                    <td>{course.courseName}</td>
                    <td>
                      <div className="student-form-actions">
                        <button type="button" disabled={busy} aria-label={`Edit ${course.courseCode}`}
                          onClick={() => handleEdit(course.id)}>Edit</button>
                        <button type="button" disabled={busy} aria-label={`Delete ${course.courseCode}`}
                          onClick={() => handleDelete(course)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </section>
  )
}
