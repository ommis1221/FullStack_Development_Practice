package com.example.studentmanagement.entity;

import java.io.Serial;
import java.io.Serializable;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Data;
import lombok.Setter;

@Data
@Entity
@Table(name = "students", schema = "public")
public class Student implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    @Setter(AccessLevel.NONE)
    private Long id;

    @Column(name = "name", nullable = false)
    private String name;

    @Column(name = "email", nullable = false)
    private String email;

    @Column(name = "course")
    private String course;

    protected Student() {
    }

    public Student(String name, String email, String course) {
        updateDetails(name, email, course);
    }

    public void updateDetails(String name, String email, String course) {
        this.name = name.strip();
        this.email = email;
        this.course = course == null || course.isBlank() ? null : course.strip();
    }

    @Override
    public boolean equals(Object other) {
        if (this == other) {
            return true;
        }
        return other instanceof Student student && getId() != null && getId().equals(student.getId());
    }

    @Override
    public int hashCode() {
        // The database assigns the ID after insertion, so the hash must stay stable.
        return Student.class.hashCode();
    }
}
