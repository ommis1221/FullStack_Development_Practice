package com.example.studentmanagement;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest(properties = {
        "spring.datasource.url=jdbc:h2:mem:student_creation;MODE=PostgreSQL",
        "spring.datasource.username=sa",
        "spring.datasource.password="
})
@AutoConfigureMockMvc
@ActiveProfiles("local")
@Transactional
class StudentCreationTests {
    @Autowired
    private MockMvc mvc;

    @Autowired
    private JdbcTemplate jdbc;

    @Test
    void createsStudentAndReturnsGeneratedId() throws Exception {
        mvc.perform(post("/api/students").contentType(MediaType.APPLICATION_JSON).content("""
                {"name":"Asha Rao","email":"asha@example.org","course":"Mathematics"}
                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.name").value("Asha Rao"))
                .andExpect(jsonPath("$.email").value("asha@example.org"))
                .andExpect(jsonPath("$.course").value("Mathematics"));

        assertThat(jdbc.queryForObject("SELECT course FROM students WHERE email = ?",
                String.class, "asha@example.org")).isEqualTo("Mathematics");
    }

    @Test
    void courseIsOptional() throws Exception {
        mvc.perform(post("/api/students").contentType(MediaType.APPLICATION_JSON).content("""
                {"name":"Asha Rao","email":"asha@example.org"}
                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.course").value(nullValue()));
    }

    @Test
    void updatesTheStudentWithTheGivenIdAndListsStudentsInIdOrder() throws Exception {
        jdbc.update("INSERT INTO students (name, email, course) VALUES (?, ?, ?)",
                "Asha", "asha@example.org", "Physics");
        jdbc.update("INSERT INTO students (name, email) VALUES (?, ?)", "Sam", "sam@example.org");
        Long id = jdbc.queryForObject("SELECT id FROM students WHERE email = ?", Long.class, "asha@example.org");

        mvc.perform(post("/api/students").contentType(MediaType.APPLICATION_JSON).content("""
                {"id":%d,"name":"Asha Rao","email":"rao@example.org"}
                """.formatted(id)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id))
                .andExpect(jsonPath("$.email").value("rao@example.org"));

        mvc.perform(get("/api/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].id").value(id))
                .andExpect(jsonPath("$[0].name").value("Asha Rao"))
                .andExpect(jsonPath("$[0].course").value(nullValue()))
                .andExpect(jsonPath("$[1].name").value("Sam"));
    }

    @Test
    void unknownUpdateIdReturnsNotFoundAndLeavesTheListEmpty() throws Exception {
        mvc.perform(post("/api/students").contentType(MediaType.APPLICATION_JSON).content("""
                {"id":99999,"name":"Asha Rao","email":"asha@example.org"}
                """))
                .andExpect(status().isNotFound());

        mvc.perform(get("/api/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "{\"name\":\"   \",\"email\":\"asha@example.org\"}",
            "{\"name\":\"Asha Rao\"}",
            "{\"name\":\"Asha Rao\",\"email\":\"invalid\"}",
            "{\"id\":0,\"name\":\"Asha Rao\",\"email\":\"asha@example.org\"}"
    })
    void rejectsInvalidInputWithoutInsertingAStudent(String body) throws Exception {
        mvc.perform(post("/api/students").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest());

        assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM students", Integer.class)).isZero();
    }
}
