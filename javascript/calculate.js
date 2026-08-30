document.addEventListener('DOMContentLoaded', function () {
  const calculateBtn = document.getElementById('calculate');
  const resultText = document.getElementById('resultText');
  const totalGpaText = document.getElementById('totalGpaText');
  const calculatorForm = document.querySelector('#calculator form');
  const semesterModal = document.getElementById('semesterModal');
  const semesterOptions = document.getElementById('semesterOptions');
  const semesterChooser = document.getElementById('semesterChooser');
  const downloadCertificateBtn = document.getElementById('downloadCertificate');

  if (!calculateBtn || !resultText || !totalGpaText || !calculatorForm || !semesterModal || !semesterOptions || !semesterChooser) return;

  const gradeOptions = [
    ['10', 'O'], ['9', 'A+'], ['8', 'A'], ['7', 'B+'], ['6.5', 'B'],
    ['6', 'C+'], ['5', 'C'], ['4', 'D'], ['U', 'U'], ['UA', 'UA']
  ];

  const creditLists = [
    [1, 4, 2.5, 4, 4, 3, 4],
    [1, 4, 4, 4, 4, 1.5, 1.5, 1.5],
    [4, 4, 4, 3, 4, 4, 1],
    [3, 4, 3, 2, 4, 3, 1, 1, 1, 1],
    [3, 3, 3, 4, 4, 4, 1, 1, 1]
  ];

  const semesters = [
    ['Heritage of Tamils', 'Matrices and Calculus', 'English for Engineers', 'Engineering Physics', 'Engineering Chemistry', 'Engineering Graphics and Design', 'Programming for Problem Solving using C'],
    ['Tamil and Technology', 'Complex Variables and Transforms', 'Digital Logic Circuits and Design', 'Basics of Electrical and Electronics Engineering', 'IoT - Sensors and Devices', 'Programming for Problem Solving using Python', 'Workshop Practice', 'Presentation and Language Skills Laboratory'],
    ['Probability, Random Process and Statistics', 'Microprocessors, Microcontrollers and Interfacing Techniques', 'Data Structures and Algorithms', 'Object Oriented Programming using Java', 'Computer Architecture and Organization', 'Database Management System', 'Mini Project-I (Design and Programming Fundamentals)'],
    ['Discrete Mathematics and Linear Algebra', 'Theory of Computation', 'Operating Systems', 'Environmental Science and Engineering', 'Applied Software Engineering with Design and DevOps Practices', 'Computer Networks', 'Operating Systems Laboratory', 'Mini Project-II (Community Service Project)', 'Soft Skills Laboratory', 'GitHub and CI/CD Basics Laboratory'],
    ['Professional Elective-I', 'Professional Elective-II', 'Open Elective-I', 'Compiler Design', 'Artificial Intelligence and Machine Learning', 'Design and Analysis of Algorithms', 'Mini Project-III (Application Development)', 'Professional Communication and Leadership for Industry Readiness', 'Quantitative and Reasoning Skills-I']
  ].map(function (courses, semesterIndex) {
    return courses.map(function (name, courseIndex) {
      return { name: name, credit: creditLists[semesterIndex][courseIndex] };
    });
  });

  let selectedSemester = null;
  let certificateCourses = [];
  let calculatedCgpa = null;

  function showSemesterModal() {
    semesterModal.classList.add('is-open');
  }

  function renderSemester(semesterNumber) {
    selectedSemester = semesterNumber;
    semesterChooser.textContent = 'Semester ' + semesterNumber + ' selected';
    calculatorForm.innerHTML = '<p class="lead">Enter the course grades and verify the credits for Semester ' + semesterNumber + '.</p>';

    semesters[semesterNumber - 1].forEach(function (course, courseIndex) {
      const row = document.createElement('div');
      row.className = 'course-row';
      row.innerHTML = '<label>Course ' + (courseIndex + 1) + '<span>' + course.name + '</span></label>' +
        '<input class="form-control credit-input" type="number" value="' + course.credit + '" readonly aria-label="Credits for ' + course.name + '">' +
        '<select class="form-control grade-input" aria-label="Grade for ' + course.name + '"><option selected disabled value="">-- Grade --</option></select>';

      const gradeSelect = row.querySelector('.grade-input');
      gradeOptions.forEach(function (option) {
        gradeSelect.add(new Option(option[1], option[0]));
      });
      calculatorForm.appendChild(row);
    });

    semesterModal.classList.remove('is-open');
    resultText.textContent = 'Your CGPA will appear here.';
    totalGpaText.textContent = 'Your Total GPA will appear here.';
    certificateCourses = [];
    calculatedCgpa = null;
    if (downloadCertificateBtn) downloadCertificateBtn.hidden = true;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, function (character) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[character];
    });
  }

  function downloadCertificate() {
    const studentName = localStorage.getItem('cgpaCurrentStudent');

    if (!studentName) {
      window.alert('Please log in before downloading your CGPA certificate.');
      return;
    }

    const subjectRows = certificateCourses.map(function (course) {
      return '<tr><td>' + escapeHtml(course.name) + '</td><td>' + course.credit + '</td><td>' +
        escapeHtml(course.grade) + '</td><td>' + course.gradePoints + '</td></tr>';
    }).join('');
    const certificateHtml = '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8">' +
      '<title>CGPA Certificate - ' + escapeHtml(studentName) + '</title>' +
      '<style>body{font-family:Arial,sans-serif;color:#17324d;max-width:900px;margin:40px auto;padding:20px}' +
      'h1{text-align:center;color:#17324d}h2{text-align:center;color:#536477;font-weight:normal}' +
      'table{width:100%;border-collapse:collapse;margin-top:28px}th,td{border:1px solid #b9c8d6;padding:12px;text-align:left}' +
      'th{background:#17324d;color:#fff}tfoot td{font-weight:bold;background:#fce8df}' +
      '.summary{margin-top:28px;padding:20px;background:#f3f6fb;border-left:5px solid #f08a72}' +
      '</style></head><body><h1>CGPA Certificate</h1><h2>CGPA Calculator</h2>' +
      '<p><strong>Student:</strong> ' + escapeHtml(studentName) + '</p>' +
      '<p><strong>Semester:</strong> ' + selectedSemester + '</p>' +
      '<table><thead><tr><th>Subject Name</th><th>Credits</th><th>Grade</th><th>Grade Points</th></tr></thead>' +
      '<tbody>' + subjectRows + '</tbody><tfoot><tr><td colspan="3">Total Credits</td><td>' +
      certificateCourses.reduce(function (total, course) {
        return total + (course.grade === 'Not selected' ? 0 : course.credit);
      }, 0) +
      '</td></tr></tfoot></table><div class="summary"><strong>CGPA:</strong> ' + calculatedCgpa.toFixed(2) +
      '</div></body></html>';
    const file = new Blob([certificateHtml], { type: 'text/html' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'cgpa-certificate-' + studentName.replace(/[^a-z0-9]+/gi, '-').toLowerCase() + '.html';
    link.click();
    URL.revokeObjectURL(link.href);
  }

  semesters.forEach(function (_, index) {
    const semesterButton = document.createElement('button');
    semesterButton.type = 'button';
    semesterButton.className = 'semester-option';
    semesterButton.textContent = 'Semester ' + (index + 1);
    semesterButton.addEventListener('click', function () {
      renderSemester(index + 1);
    });
    semesterOptions.appendChild(semesterButton);
  });

  semesterChooser.addEventListener('click', showSemesterModal);

  calculateBtn.addEventListener('click', function () {
    if (selectedSemester === null) {
      resultText.textContent = 'Please select a semester first.';
      totalGpaText.textContent = 'Please select a semester first.';
      showSemesterModal();
      return;
    }

    let weightedGradePoints = 0;
    let totalCredits = 0;
    let hasSelectedCourse = false;
    certificateCourses = [];

    calculatorForm.querySelectorAll('.course-row').forEach(function (row, courseIndex) {
      const credit = Number(row.querySelector('.credit-input').value);
      const grade = row.querySelector('.grade-input').value;
      const course = semesters[selectedSemester - 1][courseIndex];
      const gradePoints = grade === 'U' || grade === 'UA' ? 0 : Number(grade);

      certificateCourses.push({
        name: course.name,
        credit: credit,
        grade: grade || 'Not selected',
        gradePoints: grade ? gradePoints : '-'
      });

      if (!grade) return;
      hasSelectedCourse = true;

      weightedGradePoints += credit * gradePoints;
      totalCredits += credit;
    });

    if (!hasSelectedCourse || totalCredits === 0) {
      resultText.textContent = 'Please select at least one course grade.';
      totalGpaText.textContent = 'Please select at least one course grade.';
      return;
    }

    const cgpa = weightedGradePoints / totalCredits;
    calculatedCgpa = cgpa;
    resultText.textContent = 'Semester ' + selectedSemester + ' CGPA: ' + cgpa.toFixed(2);
    totalGpaText.textContent = 'Total GPA: ' + cgpa.toFixed(2);

    const studentName = localStorage.getItem('cgpaCurrentStudent');
    if (studentName) {
      fetch('/api/results', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          studentName: studentName,
          semester: selectedSemester,
          cgpa: cgpa,
          courses: certificateCourses,
          totalCredits: totalCredits
        })
      }).catch(function (error) {
        console.warn('Unable to save semester result:', error);
      });
    }

    if (downloadCertificateBtn) {
      downloadCertificateBtn.hidden = !studentName;
    }
  });

  if (downloadCertificateBtn) {
    downloadCertificateBtn.addEventListener('click', downloadCertificate);
  }

  showSemesterModal();
});
