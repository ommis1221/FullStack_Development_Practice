package com.example.studentmanagement.service.impl;

import com.example.studentmanagement.dto.CourseDto;
import com.example.studentmanagement.entity.Course;
import com.example.studentmanagement.repository.CourseRepository;
import com.example.studentmanagement.service.CourseService;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class CourseServiceImpl implements CourseService {
    private final CourseRepository courseRepository;

    public CourseServiceImpl(CourseRepository courseRepository) {
        this.courseRepository = courseRepository;
    }

    @Override
    @Transactional
    public CourseDto saveOrUpdate(Long id, CourseDto request) {
        if (id == null) {
            Course course = new Course(request.getCourseCode(), request.getCourseName());
            return new CourseDto(courseRepository.save(course));
        }

        Course course = findCourse(id);
        course.updateDetails(request.getCourseCode(), request.getCourseName());
        return new CourseDto(course);
    }

    @Override
    public List<CourseDto> getCourses() {
        return courseRepository.findAll(Sort.by("id")).stream()
                .map(CourseDto::new)
                .toList();
    }

    @Override
    public CourseDto getCourse(Long id) {
        return new CourseDto(findCourse(id));
    }

    @Override
    @Transactional
    public void deleteCourse(Long id) {
        courseRepository.delete(findCourse(id));
    }

    private Course findCourse(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Course not found"));
    }
}
