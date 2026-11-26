package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.CourseDto;
import java.util.List;

public interface CourseService {
    CourseDto saveOrUpdate(Long id, CourseDto request);

    List<CourseDto> getCourses();

    CourseDto getCourse(Long id);

    void deleteCourse(Long id);
}
