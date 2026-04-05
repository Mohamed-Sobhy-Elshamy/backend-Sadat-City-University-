-- =============================================
-- SADAT University Management System
-- Seed Data
-- =============================================
-- All passwords = bcrypt hash of "Password123!"
-- Hash generated with 10 salt rounds

-- =============================================
-- ACADEMIC LEVELS
-- =============================================
INSERT INTO academic_levels (name, level_number) VALUES
('First Year', 1),
('Second Year', 2),
('Third Year', 3),
('Fourth Year', 4);

-- =============================================
-- USERS
-- =============================================
-- Password hash for "Password123!" with bcrypt 10 rounds
-- $2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi

-- 1. SuperAdmin
INSERT INTO users (email, password_hash, first_name, last_name, phone, role, status) VALUES
('superadmin@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Admin', 'System', '01000000001', 'SUPER_ADMIN', 'ACTIVE');

-- 2-3. Faculty Admins
INSERT INTO users (email, password_hash, first_name, last_name, phone, role, status) VALUES
('fadmin.eng@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Mohamed', 'Ibrahim', '01000000002', 'FACULTY_ADMIN', 'ACTIVE'),
('fadmin.sci@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Sara', 'Mahmoud', '01000000003', 'FACULTY_ADMIN', 'ACTIVE');

-- 4-8. Doctors
INSERT INTO users (email, password_hash, first_name, last_name, phone, role, status) VALUES
('dr.ahmed@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Ahmed', 'Hassan', '01000000004', 'DOCTOR', 'ACTIVE'),
('dr.fatima@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Fatima', 'Ali', '01000000005', 'DOCTOR', 'ACTIVE'),
('dr.omar@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Omar', 'Youssef', '01000000006', 'DOCTOR', 'ACTIVE'),
('dr.nour@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Nour', 'Khalil', '01000000007', 'DOCTOR', 'ACTIVE'),
('dr.khalid@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Khalid', 'Mostafa', '01000000008', 'DOCTOR', 'ACTIVE');

-- 9-18. Students
INSERT INTO users (email, password_hash, first_name, last_name, phone, role, status) VALUES
('student1@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Youssef', 'Mohamed', '01100000001', 'STUDENT', 'ACTIVE'),
('student2@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Mariam', 'Ahmed', '01100000002', 'STUDENT', 'ACTIVE'),
('student3@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Ali', 'Samir', '01100000003', 'STUDENT', 'ACTIVE'),
('student4@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Hana', 'Adel', '01100000004', 'STUDENT', 'ACTIVE'),
('student5@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Karim', 'Tamer', '01100000005', 'STUDENT', 'ACTIVE'),
('student6@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Dina', 'Hossam', '01100000006', 'STUDENT', 'ACTIVE'),
('student7@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Tamer', 'Fathy', '01100000007', 'STUDENT', 'ACTIVE'),
('student8@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Layla', 'Gamal', '01100000008', 'STUDENT', 'ACTIVE'),
('student9@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Amr', 'Nabil', '01100000009', 'STUDENT', 'ACTIVE'),
('student10@sadat.edu.eg', '$2a$10$8KzaNdKIMyOkASYit2mBO.eDUMIN7.n2fOtC8VjQY8Xjcd/M5HPPi', 'Salma', 'Rami', '01100000010', 'STUDENT', 'ACTIVE');

-- =============================================
-- FACULTIES (dean_id references faculty admins)
-- =============================================
INSERT INTO faculties (name, code, description, dean_id) VALUES
('Faculty of Engineering', 'ENG', 'Engineering and Technology Sciences', 2),
('Faculty of Science', 'SCI', 'Natural and Applied Sciences', 3);

-- =============================================
-- DEPARTMENTS
-- =============================================
INSERT INTO departments (name, code, faculty_id, head_id) VALUES
('Computer Science', 'CS', 1, 4),
('Electrical Engineering', 'EE', 1, 5),
('Mathematics', 'MATH', 2, 6),
('Physics', 'PHY', 2, 7);

-- =============================================
-- DOCTOR PROFILES
-- =============================================
INSERT INTO doctor_profile (doctor_id, employee_id, department_id, title, specialization, office_location, office_hours) VALUES
(4, 'EMP001', 1, 'Associate Professor', 'Artificial Intelligence', 'Building A, Room 305', 'Sunday-Thursday 2:00 PM - 4:00 PM'),
(5, 'EMP002', 2, 'Professor', 'Power Systems', 'Building A, Room 310', 'Sunday-Thursday 10:00 AM - 12:00 PM'),
(6, 'EMP003', 3, 'Assistant Professor', 'Applied Mathematics', 'Building B, Room 201', 'Monday-Wednesday 1:00 PM - 3:00 PM'),
(7, 'EMP004', 4, 'Associate Professor', 'Quantum Physics', 'Building B, Room 205', 'Tuesday-Thursday 9:00 AM - 11:00 AM'),
(8, 'EMP005', 1, 'Lecturer', 'Software Engineering', 'Building A, Room 312', 'Sunday-Thursday 3:00 PM - 5:00 PM');

-- =============================================
-- SEMESTERS (1 active)
-- =============================================
INSERT INTO semesters (name, year, semester_number, start_date, end_date, is_active) VALUES
('Fall 2024', 2024, 1, '2024-09-01', '2025-01-15', TRUE),
('Spring 2024', 2024, 2, '2024-02-01', '2024-06-15', FALSE);

-- =============================================
-- COURSES (5 courses in active semester)
-- =============================================
INSERT INTO courses (name, code, description, credit_hours, department_id, academic_level_id, semester_id, lecturer_id, max_students, current_students) VALUES
('Data Structures & Algorithms', 'CS101', 'Fundamental data structures and algorithm design', 3, 1, 2, 1, 4, 50, 5),
('Circuit Analysis', 'EE201', 'Basic electrical circuit analysis and design', 3, 2, 2, 1, 5, 40, 3),
('Calculus II', 'MATH201', 'Advanced calculus: integration techniques and series', 4, 3, 1, 1, 6, 60, 4),
('Modern Physics', 'PHY301', 'Relativity and quantum mechanics introduction', 3, 4, 3, 1, 7, 35, 3),
('Software Engineering', 'CS301', 'Software development methodologies and practices', 3, 1, 3, 1, 8, 45, 3);

-- =============================================
-- STUDENT PROFILES
-- =============================================
INSERT INTO student_profile (student_id, student_id_number, date_of_birth, gender, address, national_id, admission_year, academic_level_id, department_id, gpa, status) VALUES
(9,  '2023001', '2005-03-15', 'Male',   '15 Nile Street, Cairo',          '29503151234567', 2023, 2, 1, 3.45, 'ACTIVE'),
(10, '2023002', '2005-07-22', 'Female', '28 Tahrir Square, Cairo',         '29507221234568', 2023, 2, 1, 3.72, 'ACTIVE'),
(11, '2023003', '2004-11-10', 'Male',   '5 Alexandria Road, Giza',         '29411101234569', 2023, 2, 2, 2.95, 'ACTIVE'),
(12, '2023004', '2005-01-05', 'Female', '42 Pyramids Street, Giza',        '29501051234570', 2023, 1, 3, 3.88, 'ACTIVE'),
(13, '2023005', '2004-09-18', 'Male',   '11 Corniche Road, Alexandria',    '29409181234571', 2023, 2, 1, 3.15, 'ACTIVE'),
(14, '2023006', '2005-04-30', 'Female', '7 Ramses Street, Cairo',          '29504301234572', 2023, 1, 3, 3.60, 'ACTIVE'),
(15, '2023007', '2004-12-25', 'Male',   '33 Salah Salem Road, Cairo',      '29412251234573', 2023, 3, 4, 2.80, 'ACTIVE'),
(16, '2023008', '2005-06-14', 'Female', '19 October Bridge, Cairo',        '29506141234574', 2023, 3, 1, 3.50, 'ACTIVE'),
(17, '2023009', '2004-08-03', 'Male',   '21 Suez Canal Street, Ismailia',  '29408031234575', 2023, 2, 2, 3.25, 'ACTIVE'),
(18, '2023010', '2005-02-20', 'Female', '8 Mohandessin, Cairo',            '29502201234576', 2023, 3, 4, 3.90, 'ACTIVE');

-- =============================================
-- ENROLLMENTS
-- =============================================
-- CS101 - 5 students (IDs: 9,10,11,13,16)
INSERT INTO enrollments (student_id, course_id, status) VALUES
(9,  1, 'ACTIVE'),
(10, 1, 'ACTIVE'),
(11, 1, 'ACTIVE'),
(13, 1, 'ACTIVE'),
(16, 1, 'ACTIVE');

-- EE201 - 3 students (IDs: 11,17,13)
INSERT INTO enrollments (student_id, course_id, status) VALUES
(11, 2, 'ACTIVE'),
(17, 2, 'ACTIVE'),
(13, 2, 'ACTIVE');

-- MATH201 - 4 students (IDs: 12,14,9,10)
INSERT INTO enrollments (student_id, course_id, status) VALUES
(12, 3, 'ACTIVE'),
(14, 3, 'ACTIVE'),
(9,  3, 'ACTIVE'),
(10, 3, 'ACTIVE');

-- PHY301 - 3 students (IDs: 15,18,16)
INSERT INTO enrollments (student_id, course_id, status) VALUES
(15, 4, 'ACTIVE'),
(18, 4, 'ACTIVE'),
(16, 4, 'ACTIVE');

-- CS301 - 3 students (IDs: 16,9,10)
INSERT INTO enrollments (student_id, course_id, status) VALUES
(16, 5, 'ACTIVE'),
(9,  5, 'ACTIVE'),
(10, 5, 'ACTIVE');

-- =============================================
-- GRADES (matching enrollments)
-- =============================================
-- CS101 grades
INSERT INTO grades (student_id, course_id, quiz_score, midterm_score, final_score, total_score, letter_grade) VALUES
(9,  1, 18, 28, 55, 51.8, 'F'),
(10, 1, 20, 30, 58, 54.8, 'F'),
(11, 1, 15, 22, 45, 35.1, 'F'),
(13, 1, 17, 25, 50, 40.2, 'F'),
(16, 1, 19, 27, 56, 47.5, 'F');

-- Recalculate: total = (quiz*0.1) + (midterm*0.3) + (final*0.6)
-- Student 9:  (18*0.1)+(28*0.3)+(55*0.6) = 1.8+8.4+33.0 = 43.2 -> F  ← Let me fix
UPDATE grades SET total_score = (quiz_score * 0.1) + (midterm_score * 0.3) + (final_score * 0.6),
  letter_grade = CASE
    WHEN (quiz_score * 0.1) + (midterm_score * 0.3) + (final_score * 0.6) >= 90 THEN 'A'
    WHEN (quiz_score * 0.1) + (midterm_score * 0.3) + (final_score * 0.6) >= 80 THEN 'B'
    WHEN (quiz_score * 0.1) + (midterm_score * 0.3) + (final_score * 0.6) >= 70 THEN 'C'
    WHEN (quiz_score * 0.1) + (midterm_score * 0.3) + (final_score * 0.6) >= 60 THEN 'D'
    ELSE 'F'
  END;

-- Now insert better realistic grades
DELETE FROM grades;
INSERT INTO grades (student_id, course_id, quiz_score, midterm_score, final_score, total_score, letter_grade) VALUES
-- CS101
(9,  1, 85, 78, 88, (85*0.1)+(78*0.3)+(88*0.6), CASE WHEN (85*0.1)+(78*0.3)+(88*0.6)>=90 THEN 'A' WHEN (85*0.1)+(78*0.3)+(88*0.6)>=80 THEN 'B' WHEN (85*0.1)+(78*0.3)+(88*0.6)>=70 THEN 'C' WHEN (85*0.1)+(78*0.3)+(88*0.6)>=60 THEN 'D' ELSE 'F' END),
(10, 1, 92, 88, 90, (92*0.1)+(88*0.3)+(90*0.6), CASE WHEN (92*0.1)+(88*0.3)+(90*0.6)>=90 THEN 'A' WHEN (92*0.1)+(88*0.3)+(90*0.6)>=80 THEN 'B' WHEN (92*0.1)+(88*0.3)+(90*0.6)>=70 THEN 'C' WHEN (92*0.1)+(88*0.3)+(90*0.6)>=60 THEN 'D' ELSE 'F' END),
(11, 1, 70, 65, 72, (70*0.1)+(65*0.3)+(72*0.6), CASE WHEN (70*0.1)+(65*0.3)+(72*0.6)>=90 THEN 'A' WHEN (70*0.1)+(65*0.3)+(72*0.6)>=80 THEN 'B' WHEN (70*0.1)+(65*0.3)+(72*0.6)>=70 THEN 'C' WHEN (70*0.1)+(65*0.3)+(72*0.6)>=60 THEN 'D' ELSE 'F' END),
(13, 1, 78, 72, 80, (78*0.1)+(72*0.3)+(80*0.6), CASE WHEN (78*0.1)+(72*0.3)+(80*0.6)>=90 THEN 'A' WHEN (78*0.1)+(72*0.3)+(80*0.6)>=80 THEN 'B' WHEN (78*0.1)+(72*0.3)+(80*0.6)>=70 THEN 'C' WHEN (78*0.1)+(72*0.3)+(80*0.6)>=60 THEN 'D' ELSE 'F' END),
(16, 1, 88, 82, 85, (88*0.1)+(82*0.3)+(85*0.6), CASE WHEN (88*0.1)+(82*0.3)+(85*0.6)>=90 THEN 'A' WHEN (88*0.1)+(82*0.3)+(85*0.6)>=80 THEN 'B' WHEN (88*0.1)+(82*0.3)+(85*0.6)>=70 THEN 'C' WHEN (88*0.1)+(82*0.3)+(85*0.6)>=60 THEN 'D' ELSE 'F' END),
-- EE201
(11, 2, 65, 60, 68, (65*0.1)+(60*0.3)+(68*0.6), CASE WHEN (65*0.1)+(60*0.3)+(68*0.6)>=90 THEN 'A' WHEN (65*0.1)+(60*0.3)+(68*0.6)>=80 THEN 'B' WHEN (65*0.1)+(60*0.3)+(68*0.6)>=70 THEN 'C' WHEN (65*0.1)+(60*0.3)+(68*0.6)>=60 THEN 'D' ELSE 'F' END),
(17, 2, 75, 70, 78, (75*0.1)+(70*0.3)+(78*0.6), CASE WHEN (75*0.1)+(70*0.3)+(78*0.6)>=90 THEN 'A' WHEN (75*0.1)+(70*0.3)+(78*0.6)>=80 THEN 'B' WHEN (75*0.1)+(70*0.3)+(78*0.6)>=70 THEN 'C' WHEN (75*0.1)+(70*0.3)+(78*0.6)>=60 THEN 'D' ELSE 'F' END),
(13, 2, 80, 75, 82, (80*0.1)+(75*0.3)+(82*0.6), CASE WHEN (80*0.1)+(75*0.3)+(82*0.6)>=90 THEN 'A' WHEN (80*0.1)+(75*0.3)+(82*0.6)>=80 THEN 'B' WHEN (80*0.1)+(75*0.3)+(82*0.6)>=70 THEN 'C' WHEN (80*0.1)+(75*0.3)+(82*0.6)>=60 THEN 'D' ELSE 'F' END),
-- MATH201
(12, 3, 95, 90, 92, (95*0.1)+(90*0.3)+(92*0.6), CASE WHEN (95*0.1)+(90*0.3)+(92*0.6)>=90 THEN 'A' WHEN (95*0.1)+(90*0.3)+(92*0.6)>=80 THEN 'B' WHEN (95*0.1)+(90*0.3)+(92*0.6)>=70 THEN 'C' WHEN (95*0.1)+(90*0.3)+(92*0.6)>=60 THEN 'D' ELSE 'F' END),
(14, 3, 82, 78, 85, (82*0.1)+(78*0.3)+(85*0.6), CASE WHEN (82*0.1)+(78*0.3)+(85*0.6)>=90 THEN 'A' WHEN (82*0.1)+(78*0.3)+(85*0.6)>=80 THEN 'B' WHEN (82*0.1)+(78*0.3)+(85*0.6)>=70 THEN 'C' WHEN (82*0.1)+(78*0.3)+(85*0.6)>=60 THEN 'D' ELSE 'F' END),
(9,  3, 72, 68, 75, (72*0.1)+(68*0.3)+(75*0.6), CASE WHEN (72*0.1)+(68*0.3)+(75*0.6)>=90 THEN 'A' WHEN (72*0.1)+(68*0.3)+(75*0.6)>=80 THEN 'B' WHEN (72*0.1)+(68*0.3)+(75*0.6)>=70 THEN 'C' WHEN (72*0.1)+(68*0.3)+(75*0.6)>=60 THEN 'D' ELSE 'F' END),
(10, 3, 88, 85, 90, (88*0.1)+(85*0.3)+(90*0.6), CASE WHEN (88*0.1)+(85*0.3)+(90*0.6)>=90 THEN 'A' WHEN (88*0.1)+(85*0.3)+(90*0.6)>=80 THEN 'B' WHEN (88*0.1)+(85*0.3)+(90*0.6)>=70 THEN 'C' WHEN (88*0.1)+(85*0.3)+(90*0.6)>=60 THEN 'D' ELSE 'F' END),
-- PHY301
(15, 4, 60, 55, 65, (60*0.1)+(55*0.3)+(65*0.6), CASE WHEN (60*0.1)+(55*0.3)+(65*0.6)>=90 THEN 'A' WHEN (60*0.1)+(55*0.3)+(65*0.6)>=80 THEN 'B' WHEN (60*0.1)+(55*0.3)+(65*0.6)>=70 THEN 'C' WHEN (60*0.1)+(55*0.3)+(65*0.6)>=60 THEN 'D' ELSE 'F' END),
(18, 4, 94, 92, 95, (94*0.1)+(92*0.3)+(95*0.6), CASE WHEN (94*0.1)+(92*0.3)+(95*0.6)>=90 THEN 'A' WHEN (94*0.1)+(92*0.3)+(95*0.6)>=80 THEN 'B' WHEN (94*0.1)+(92*0.3)+(95*0.6)>=70 THEN 'C' WHEN (94*0.1)+(92*0.3)+(95*0.6)>=60 THEN 'D' ELSE 'F' END),
(16, 4, 76, 73, 80, (76*0.1)+(73*0.3)+(80*0.6), CASE WHEN (76*0.1)+(73*0.3)+(80*0.6)>=90 THEN 'A' WHEN (76*0.1)+(73*0.3)+(80*0.6)>=80 THEN 'B' WHEN (76*0.1)+(73*0.3)+(80*0.6)>=70 THEN 'C' WHEN (76*0.1)+(73*0.3)+(80*0.6)>=60 THEN 'D' ELSE 'F' END),
-- CS301
(16, 5, 82, 79, 84, (82*0.1)+(79*0.3)+(84*0.6), CASE WHEN (82*0.1)+(79*0.3)+(84*0.6)>=90 THEN 'A' WHEN (82*0.1)+(79*0.3)+(84*0.6)>=80 THEN 'B' WHEN (82*0.1)+(79*0.3)+(84*0.6)>=70 THEN 'C' WHEN (82*0.1)+(79*0.3)+(84*0.6)>=60 THEN 'D' ELSE 'F' END),
(9,  5, 90, 85, 88, (90*0.1)+(85*0.3)+(88*0.6), CASE WHEN (90*0.1)+(85*0.3)+(88*0.6)>=90 THEN 'A' WHEN (90*0.1)+(85*0.3)+(88*0.6)>=80 THEN 'B' WHEN (90*0.1)+(85*0.3)+(88*0.6)>=70 THEN 'C' WHEN (90*0.1)+(85*0.3)+(88*0.6)>=60 THEN 'D' ELSE 'F' END),
(10, 5, 86, 83, 89, (86*0.1)+(83*0.3)+(89*0.6), CASE WHEN (86*0.1)+(83*0.3)+(89*0.6)>=90 THEN 'A' WHEN (86*0.1)+(83*0.3)+(89*0.6)>=80 THEN 'B' WHEN (86*0.1)+(83*0.3)+(89*0.6)>=70 THEN 'C' WHEN (86*0.1)+(83*0.3)+(89*0.6)>=60 THEN 'D' ELSE 'F' END);

-- =============================================
-- SCHEDULE (for 5 courses)
-- =============================================
INSERT INTO schedule (course_id, day_of_week, start_time, end_time, location) VALUES
(1, 'Sunday',    '10:00:00', '12:00:00', 'Building A, Room 101'),
(1, 'Wednesday', '10:00:00', '12:00:00', 'Building A, Room 101'),
(2, 'Monday',    '08:00:00', '10:00:00', 'Building A, Room 205'),
(2, 'Thursday',  '08:00:00', '10:00:00', 'Building A, Room 205'),
(3, 'Sunday',    '14:00:00', '16:00:00', 'Building B, Room 102'),
(3, 'Tuesday',   '14:00:00', '16:00:00', 'Building B, Room 102'),
(4, 'Monday',    '12:00:00', '14:00:00', 'Building B, Room 301'),
(4, 'Wednesday', '12:00:00', '14:00:00', 'Building B, Room 301'),
(5, 'Tuesday',   '10:00:00', '12:00:00', 'Building A, Room 103'),
(5, 'Thursday',  '10:00:00', '12:00:00', 'Building A, Room 103');

-- =============================================
-- ATTENDANCE RECORDS
-- =============================================
-- CS101 attendance for a few dates
INSERT INTO attendance (student_id, course_id, lecture_date, status) VALUES
(9,  1, '2024-09-08', 'PRESENT'),
(10, 1, '2024-09-08', 'PRESENT'),
(11, 1, '2024-09-08', 'ABSENT'),
(13, 1, '2024-09-08', 'PRESENT'),
(16, 1, '2024-09-08', 'PRESENT'),
(9,  1, '2024-09-11', 'PRESENT'),
(10, 1, '2024-09-11', 'PRESENT'),
(11, 1, '2024-09-11', 'PRESENT'),
(13, 1, '2024-09-11', 'EXCUSED'),
(16, 1, '2024-09-11', 'PRESENT'),
(9,  1, '2024-09-15', 'PRESENT'),
(10, 1, '2024-09-15', 'ABSENT'),
(11, 1, '2024-09-15', 'PRESENT'),
(13, 1, '2024-09-15', 'PRESENT'),
(16, 1, '2024-09-15', 'EXCUSED');

-- EE201 attendance
INSERT INTO attendance (student_id, course_id, lecture_date, status) VALUES
(11, 2, '2024-09-09', 'PRESENT'),
(17, 2, '2024-09-09', 'PRESENT'),
(13, 2, '2024-09-09', 'ABSENT'),
(11, 2, '2024-09-12', 'PRESENT'),
(17, 2, '2024-09-12', 'PRESENT'),
(13, 2, '2024-09-12', 'PRESENT');

-- MATH201 attendance
INSERT INTO attendance (student_id, course_id, lecture_date, status) VALUES
(12, 3, '2024-09-08', 'PRESENT'),
(14, 3, '2024-09-08', 'PRESENT'),
(9,  3, '2024-09-08', 'PRESENT'),
(10, 3, '2024-09-08', 'PRESENT');

-- =============================================
-- ANNOUNCEMENTS
-- =============================================
INSERT INTO announcements (title, content, created_by, target_role, faculty_id, priority) VALUES
('Welcome to Fall 2024', 'Welcome to the new academic semester. Please check your course schedules and contact your academic advisors.', 1, 'ALL', NULL, 'HIGH'),
('Midterm Exam Schedule', 'Midterm examinations will begin on October 15th. Please review the exam timetable on the university portal.', 2, 'STUDENTS', 1, 'HIGH'),
('Research Symposium', 'The annual research symposium will be held on November 20th. All faculty and students are encouraged to attend.', 3, 'ALL', NULL, 'MEDIUM'),
('Quiz Next Week - CS101', 'There will be a quiz on data structures next Thursday at 10:00 AM. Topics: Arrays, Linked Lists, Stacks.', 4, 'STUDENTS', NULL, 'HIGH'),
('Office Hours Update', 'Office hours have been updated for the fall semester. Please check the department bulletin board.', 5, 'STUDENTS', NULL, 'LOW');

-- =============================================
-- UPDATE FACULTY STUDENT COUNTS
-- =============================================
UPDATE faculties SET total_students = (
    SELECT COUNT(DISTINCT sp.student_id)
    FROM student_profile sp
    JOIN departments d ON sp.department_id = d.id
    WHERE d.faculty_id = faculties.id
);
