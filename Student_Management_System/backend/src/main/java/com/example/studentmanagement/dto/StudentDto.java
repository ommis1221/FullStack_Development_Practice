package com.example.studentmanagement.dto;

import com.example.studentmanagement.entity.Student;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class StudentDto {
    @Positive
    private Long id;

    @NotBlank
    private String name;

    @NotBlank
    @Email
    private String email;

    private String course;

    public StudentDto() {
    }

    public StudentDto(Student student) {
        this.id = student.getId();
        this.name = student.getName();
        this.email = student.getEmail();
        this.course = student.getCourse();
    }
}
