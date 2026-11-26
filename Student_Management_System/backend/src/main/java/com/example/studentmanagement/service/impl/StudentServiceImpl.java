package com.example.studentmanagement.service.impl;

import com.example.studentmanagement.dto.StudentDto;
import com.example.studentmanagement.entity.Student;
import com.example.studentmanagement.repository.StudentRepo;
import com.example.studentmanagement.service.StudentService;
import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StudentServiceImpl implements StudentService {
    private final StudentRepo studentRepo;

    public StudentServiceImpl(StudentRepo studentRepo) {
        this.studentRepo = studentRepo;
    }

    @Override
    @Transactional
    public StudentDto saveOrUpdate(StudentDto request) {
        Student student;
        if (request.getId() == null) {
            student = studentRepo.save(new Student(request.getName(), request.getEmail(), request.getCourse()));
        } else {
            student = studentRepo.findById(request.getId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
            // JPA writes changes to the loaded student when this transaction commits.
            student.updateDetails(request.getName(), request.getEmail(), request.getCourse());
        }
        return new StudentDto(student);
    }

    @Override
    @Transactional(readOnly = true)
    public List<StudentDto> getStudents() {
        return studentRepo.findAll(Sort.by("id")).stream()
                .map(StudentDto::new)
                .toList();
    }
}
