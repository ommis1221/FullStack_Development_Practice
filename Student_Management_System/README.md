# Student Management System

A Java 21 and Spring Boot backend with PostgreSQL, and a React frontend built with Vite and plain CSS. The page checks the backend connection and saves new students through `POST /api/students`.

## Start developing on Windows

Open PowerShell in the `Student_Management_System` folder. Start the backend in the first terminal.

```powershell
powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Start-Backend.ps1
```

Enter your existing PostgreSQL role and password at the prompts. The password entry is hidden. The script connects to the maintenance database `postgres` on `localhost:5432`, creates `student_management_db` if needed, and prints the connected database, role, and a connection check of `1`. It then starts Spring Boot on port 8088 using the `local` profile. The first Maven run may need a few minutes to download dependencies.

The role needs permission to connect to both databases and needs `CREATEDB` only if it must create the development database. On local startup, Spring runs `backend/src/main/resources/schema.sql` to create the `students` table if needed. The application role needs permission to create the table on first run and insert students afterward.

To run the packaged version, build with `.\mvnw.cmd verify` from `backend`, then run `powershell -NoProfile -ExecutionPolicy RemoteSigned -File .\Start-Backend.ps1 -UseJar` from the project folder. This uses the same database check and masked prompt. Rebuild the JAR after editing Java code. The default command uses Maven's development launcher.

Start the frontend in a second PowerShell terminal from the same project folder.

```powershell
cd frontend
npm.cmd run dev
```

Open [Student Management System](http://localhost:5173). The page shows **Backend connected** when its request succeeds. Click **Check again** after starting or restarting the backend. Use Ctrl+C in each terminal to stop its server. On a fresh checkout, run `npm.cmd ci` inside `frontend` before the first start.

## Check the connection

With both servers running, these PowerShell requests should each print `UP`.

```powershell
(Invoke-RestMethod 'http://localhost:8088/api/health').status
(Invoke-RestMethod 'http://localhost:5173/api/health').status
```

The first request checks Spring Boot directly. The second goes through the Vite development proxy. The endpoint returns HTTP 200 with `{"status":"UP"}`. It reports API availability. To verify PostgreSQL separately, run the setup script with `-DatabaseOnly`.

## Save, update, and list students

Send `POST /api/students` with `Content-Type: application/json`. The route accepts a name, an email address, and an optional course. This PowerShell example creates one record in the development database.

```powershell
$student = @{ name = 'Asha Rao'; email = 'asha@example.org'; course = 'Mathematics' }
Invoke-RestMethod -Method Post -Uri 'http://localhost:8088/api/students' -ContentType 'application/json' -Body ($student | ConvertTo-Json)
```

A create request returns HTTP 201 with the saved student and its generated `id`. To update that student, send the same POST request with its `id`, the full name and email, and the desired course. The update returns HTTP 200. Omitting the course clears it. An unknown positive ID returns HTTP 404. A blank name or missing or invalid email returns HTTP 400.

Use `GET /api/students` to list all students in ascending ID order. An empty directory returns `[]`.

## Credentials and IDEs

| Setting | Used for |
| --- | --- |
| `PGUSER` | Existing PostgreSQL role. The script prompts when absent. |
| `PGPASSWORD` | Password supplied to the local process. The script can collect this at a hidden prompt. |
| `PGPASSFILE` | Optional existing PostgreSQL password file. The Windows default is `%APPDATA%\postgresql\pgpass.conf`. Its entries must cover the maintenance and development databases for the selected role. |
| `PGPORT` | Defaults to `5432`. On this machine the PostgreSQL 16 instance uses `5433`. Set this variable only if that is the intended instance. |

### Run the backend from Spring Tool Suite

1. Open the existing `backend` project in STS. For a fresh workspace, use **File → Import → Maven → Existing Maven Projects** and select the `backend` folder. Use JDK 21.
2. Select the project and press **F5** to pick up the shared launch file. Open **Run → Run Configurations → Spring Boot App → Student Management Local**. On the **Main** tab, confirm the project is `backend` and the main class is `com.example.studentmanagement.StudentManagementApplication`. If you imported it under a different project name, select that project.
3. On the **Environment** tab, keep **Append environment to native environment** selected. The launch file supplies the following values. To use your existing STS launch, add the same entries there.

   | Name | Value |
   | --- | --- |
   | `SPRING_PROFILES_ACTIVE` | `local` |
   | `PGPORT` | `5432` |
   | `PGUSER` | `postgres` (the existing role used during setup) |
   | `PGPASSWORD` | `${password_prompt:PostgreSQL password}` |

4. Stop any copy of this backend already using port 8088. Click **Run** and enter the password in the masked dialog. Leave the prompt expression in the configuration. The STS console should report a Hikari connection, an initialized JPA EntityManagerFactory, and Tomcat on port 8088.
5. Open the React page and click **Check again**. You can also run both PowerShell health checks above.

The database URL, username and password bindings live in `backend/src/main/resources/application-local.properties`. The base `application.properties` selects `local` by default. The PowerShell script and STS both use the same database on PostgreSQL 14. If PostgreSQL reports a missing database after you change ports, run `.\Start-Backend.ps1 -DatabaseOnly` with the intended `PGPORT` and role. Each PostgreSQL instance has its own databases.

For IntelliJ IDEA, open `backend/pom.xml` as a project and choose JDK 21. The PowerShell startup command also works while you edit in either IDE.

Open `frontend` in VS Code. The student form lives in `src/pages/StudentDirectory.jsx`. Its submit handler calls `createStudent` in `src/services/students.js`. A successful save displays the ID generated by the database.

## Build and test

Run from the project folder.

```powershell
cd backend
.\mvnw.cmd verify
cd ..\frontend
npm.cmd run lint
npm.cmd run build
```

The backend tests cover health, the local browser origin, and creating, updating, and listing students. The student API tests use an in-memory H2 database. Maven writes the executable JAR to `backend/target` and Vite writes the frontend build to `frontend/dist`.

Generated using [Spring Initializr](https://start.spring.io/) and the [Vite React template](https://vite.dev/guide/). The backend uses the [Spring Boot 4.2 system requirements](https://docs.spring.io/spring-boot/4.2/system-requirements.html).
