import { useState } from 'react'
import { createStudent, getStudents } from '../services/students.js'
import '../styles/directory.css'

export default function StudentDirectory() {
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [showStudents, setShowStudents] = useState(false)
  const [students, setStudents] = useState(null)
  const [loadingStudents, setLoadingStudents] = useState(false)
  const [listError, setListError] = useState('')

  async function handleShowStudents() {
    setShowStudents(true)
    setLoadingStudents(true)
    setListError('')
    try {
      setStudents(await getStudents())
    } catch {
      setListError('Could not load students. Try again.')
    } finally {
      setLoadingStudents(false)
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (saving) return

    const form = event.currentTarget
    const values = new FormData(form)
    const student = {
      name: values.get('name').trim(),
      email: values.get('email').trim(),
      course: values.get('course').trim() || null,
    }

    setSaving(true)
    setMessage('')
    try {
      const saved = await createStudent(student)
      form.reset()
      setMessage(`Saved ${saved.name}. Student ID: ${saved.id}.`)
    } catch (error) {
      setMessage(error instanceof TypeError || error instanceof SyntaxError
        ? 'Could not confirm the save. Check the backend connection.'
        : error.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="directory" aria-labelledby="student-form-title">
      <h2 id="student-form-title">Add a student</h2>
      <p>Enter the student’s details. Name and email are required.</p>
      <form className="student-form" onSubmit={handleSubmit}
        onInput={() => setMessage('')} onReset={() => setMessage('')}>
        <div className="student-field student-field-wide">
          <label htmlFor="student-name">Full name</label>
          <input id="student-name" name="name" type="text" autoComplete="name" readOnly={saving}
            pattern=".*\S.*" title="Enter a name containing more than spaces." required />
        </div>
        <div className="student-field">
          <label htmlFor="student-email">Email address</label>
          <input id="student-email" name="email" type="email" autoComplete="email" readOnly={saving} required />
        </div>
        <div className="student-field">
          <label htmlFor="student-course">Course <span>(optional)</span></label>
          <input id="student-course" name="course" type="text" readOnly={saving} />
        </div>
        <div className="student-form-footer">
          <div className="student-form-actions">
            <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save student'}</button>
            <button type="reset" disabled={saving}>Clear form</button>
          </div>
          <p role="status">{message}</p>
        </div>
      </form>
      <section className="student-list" aria-labelledby="student-list-title">
        <div className="student-list-header">
          <h2 id="student-list-title">Student list</h2>
          <button type="button" onClick={handleShowStudents} disabled={loadingStudents}>Show students</button>
        </div>
        {showStudents && (
          <>
            {loadingStudents && <p role="status">Loading students…</p>}
            {listError && <p role="status">{listError}</p>}
            {!loadingStudents && !listError && students?.length === 0 && <p role="status">No students found.</p>}
            <div className="student-table-wrapper" tabIndex={0} role="region" aria-label="Student records">
              <table className="student-table" aria-labelledby="student-list-title">
                <thead>
                  <tr>
                    <th scope="col">ID</th>
                    <th scope="col">Name</th>
                    <th scope="col">Email</th>
                    <th scope="col">Course</th>
                  </tr>
                </thead>
                <tbody>
                  {students?.map(student => (
                    <tr key={student.id}>
                      <td>{student.id}</td>
                      <td>{student.name}</td>
                      <td>{student.email}</td>
                      <td>{student.course || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </section>
  )
}
