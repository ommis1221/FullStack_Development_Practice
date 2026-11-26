package com.example.studentmanagement.service;

import com.example.studentmanagement.dto.StudentDto;
import java.util.List;

public interface StudentService {
	
    StudentDto saveOrUpdate(StudentDto request);
    List<StudentDto> getStudents();
}
