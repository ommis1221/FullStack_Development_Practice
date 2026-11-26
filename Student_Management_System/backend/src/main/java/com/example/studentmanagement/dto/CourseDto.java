package com.example.studentmanagement.dto;

import com.example.studentmanagement.entity.Course;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CourseDto {
    @Positive
    private Long id;

    @NotBlank
    @Size(max = 50)
    private String courseCode;

    @NotBlank
    @Size(max = 255)
    private String courseName;

    public CourseDto() {
    }

    public CourseDto(Course course) {
        this.id = course.getId();
        this.courseCode = course.getCourseCode();
        this.courseName = course.getCourseName();
    }
}
