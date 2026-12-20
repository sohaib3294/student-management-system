// CRUD Assignment - simple JavaScript using DOM, arrays and objects.
// The same script.js file is used by index.html, signin.html and dashboard.html.
// localStorage shares the registered users between the pages.
// sessionStorage remembers which user is logged in.

// This array holds all registered users.
// Every user is a simple object: { name: "", email: "", password: "" }
let users = [];

// This variable holds the email of the user being updated.
// If it is empty, the form is adding a new user.
let editEmail = "";

// This array holds all students added by all teachers.
// Every student also carries the email of the teacher who saved it
// (teacherEmail), so each teacher only sees their own students.
// Every student is a simple object: { name: "", email: "", course: "", roll: "" }
let students = [];

// This variable holds the roll number of the student being updated.
// If it is empty, the student form is adding a new student.
let editStudentRoll = "";

// This variable holds the current student search text (in lowercase).
// If it is empty, the student table shows all of this teacher's students.
let studentSearchText = "";

// ---------- Storage functions ----------

function saveUsers() {
  localStorage.setItem("users", JSON.stringify(users));
}

function loadUsers() {
  let savedUsers = localStorage.getItem("users");
  if (savedUsers !== null) {
    users = JSON.parse(savedUsers);
  }
}

// ---------- Home page: Create and Read ----------

function displayUsers() {
  let tableBody = document.getElementById("userTableBody");
  let noUsersText = document.getElementById("noUsersText");

  tableBody.innerHTML = "";

  if (users.length === 0) {
    noUsersText.style.display = "block";
  } else {
    noUsersText.style.display = "none";
  }

  users.forEach(function (user) {
    let row = document.createElement("tr");

    let nameCell = document.createElement("td");
    nameCell.textContent = user.name;

    let emailCell = document.createElement("td");
    emailCell.textContent = user.email;

    let actionCell = document.createElement("td");

    let updateBtn = document.createElement("button");
    updateBtn.textContent = "Update";
    updateBtn.className = "update-btn";
    updateBtn.addEventListener("click", function () {
      editUser(user.email);
    });

    let deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";
    deleteBtn.addEventListener("click", function () {
      deleteUser(user.email);
    });

    actionCell.appendChild(updateBtn);
    actionCell.appendChild(deleteBtn);

    row.appendChild(nameCell);
    row.appendChild(emailCell);
    row.appendChild(actionCell);

    tableBody.appendChild(row);
  });
}

function clearForm() {
  document.getElementById("name").value = "";
  document.getElementById("email").value = "";
  document.getElementById("password").value = "";
  document.getElementById("confirmPassword").value = "";
  document.getElementById("submitBtn").textContent = "Submit";
  editEmail = "";
}

// This function runs when the registration form is submitted.
// It adds a new user, or saves changes if a user is being updated.
function saveUser(event) {
  event.preventDefault();

  let name = document.getElementById("name").value;
  let email = document.getElementById("email").value;
  let password = document.getElementById("password").value;
  let confirmPassword = document.getElementById("confirmPassword").value;

  if (name === "" || email === "" || password === "" || confirmPassword === "") {
    alert("Please fill all fields");
    return;
  }

  if (password !== confirmPassword) {
    alert("Passwords do not match");
    return;
  }

  if (editEmail === "") {
    // Create: check that this email is not already registered.
    let oldUser = users.find(function (user) {
      return user.email === email;
    });
    if (oldUser) {
      alert("This email is already registered");
      return;
    }

    let newUser = {
      name: name,
      email: email,
      password: password
    };
    users.push(newUser);
  } else {
    // Update: find the existing user and change its values.
    let userToUpdate = users.find(function (user) {
      return user.email === editEmail;
    });
    if (userToUpdate) {
      userToUpdate.name = name;
      userToUpdate.email = email;
      userToUpdate.password = password;
    }
  }

  saveUsers();
  displayUsers();
  clearForm();
}

// ---------- Home page: Update ----------

function editUser(email) {
  let user = users.find(function (u) {
    return u.email === email;
  });

  if (user) {
    document.getElementById("name").value = user.name;
    document.getElementById("email").value = user.email;
    document.getElementById("password").value = user.password;
    document.getElementById("confirmPassword").value = user.password;
    document.getElementById("submitBtn").textContent = "Update";
    editEmail = user.email;
  }
}

// ---------- Home page: Delete ----------

function deleteUser(email) {
  users = users.filter(function (user) {
    return user.email !== email;
  });

  if (editEmail === email) {
    clearForm();
  }

  saveUsers();
  displayUsers();
}

function startHomePage() {
  displayUsers();

  let form = document.getElementById("userForm");
  form.addEventListener("submit", saveUser);

  let signInBtn = document.getElementById("signInBtn");
  signInBtn.addEventListener("click", function () {
    window.location.href = "signin.html";
  });
}

// ---------- Sign In page ----------

function loginUser(event) {
  event.preventDefault();

  let email = document.getElementById("signInEmail").value;
  let password = document.getElementById("signInPassword").value;

  if (email === "" || password === "") {
    alert("Please fill all fields");
    return;
  }

  let user = users.find(function (u) {
    return u.email === email && u.password === password;
  });

  if (user) {
    sessionStorage.setItem("loggedInEmail", user.email);
    window.location.href = "dashboard.html";
  } else {
    alert("Invalid email or password");
  }
}

function startSignInPage() {
  let form = document.getElementById("signInForm");
  form.addEventListener("submit", loginUser);
}

// ---------- Dashboard page: Student Management ----------

function saveStudents() {
  localStorage.setItem("students", JSON.stringify(students));
}

function loadStudents() {
  let savedStudents = localStorage.getItem("students");
  if (savedStudents !== null) {
    students = JSON.parse(savedStudents);
  }
}

function displayStudents() {
  let tableBody = document.getElementById("studentTableBody");
  let noStudentsText = document.getElementById("noStudentsText");

  // Only this teacher's students: keep the students whose teacherEmail
  // matches the email of the teacher who is logged in right now.
  let loggedInEmail = sessionStorage.getItem("loggedInEmail");
  let myStudents = students.filter(function (student) {
    return student.teacherEmail === loggedInEmail;
  });

  // If a search text is set, keep only the students whose name OR email
  // contains that text. Both sides are turned lowercase first, so the
  // search does not care about capital or small letters.
  if (studentSearchText !== "") {
    myStudents = myStudents.filter(function (student) {
      let nameMatch = student.name.toLowerCase().indexOf(studentSearchText) !== -1;
      let emailMatch = student.email.toLowerCase().indexOf(studentSearchText) !== -1;
      return nameMatch || emailMatch;
    });
  }

  tableBody.innerHTML = "";

  if (myStudents.length === 0) {
    if (studentSearchText !== "") {
      noStudentsText.textContent = "No matching students found.";
    } else {
      noStudentsText.textContent = "No students added yet.";
    }
    noStudentsText.style.display = "block";
  } else {
    noStudentsText.style.display = "none";
  }

  myStudents.forEach(function (student) {
    let row = document.createElement("tr");

    let nameCell = document.createElement("td");
    nameCell.textContent = student.name;

    let emailCell = document.createElement("td");
    emailCell.textContent = student.email;

    let courseCell = document.createElement("td");
    courseCell.textContent = student.course;

    let rollCell = document.createElement("td");
    rollCell.textContent = student.roll;

    let actionCell = document.createElement("td");

    let updateBtn = document.createElement("button");
    updateBtn.textContent = "Update";
    updateBtn.className = "update-btn";
    updateBtn.addEventListener("click", function () {
      editStudent(student.roll);
    });

    let deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Delete";
    deleteBtn.className = "delete-btn";
    deleteBtn.addEventListener("click", function () {
      deleteStudent(student.roll);
    });

    actionCell.appendChild(updateBtn);
    actionCell.appendChild(deleteBtn);

    row.appendChild(nameCell);
    row.appendChild(emailCell);
    row.appendChild(courseCell);
    row.appendChild(rollCell);
    row.appendChild(actionCell);

    tableBody.appendChild(row);
  });
}

function clearStudentForm() {
  document.getElementById("studentName").value = "";
  document.getElementById("studentEmail").value = "";
  document.getElementById("studentCourse").value = "";
  document.getElementById("studentRoll").value = "";
  document.getElementById("studentSaveBtn").textContent = "Save";
  editStudentRoll = "";
}

// This function runs when the student form is submitted.
// It saves the new student and shows it in the table below the form.
function saveStudent(event) {
  event.preventDefault();

  let name = document.getElementById("studentName").value;
  let email = document.getElementById("studentEmail").value;
  let course = document.getElementById("studentCourse").value;
  let roll = document.getElementById("studentRoll").value;

  if (name === "" || email === "" || course === "" || roll === "") {
    alert("Please fill all fields");
    return;
  }

  let loggedInEmail = sessionStorage.getItem("loggedInEmail");

  if (editStudentRoll === "") {
    // Create: stamp the student with the logged-in teacher's email.
    // This stamp is what makes the student visible only to this teacher.
    let newStudent = {
      name: name,
      email: email,
      course: course,
      roll: roll,
      teacherEmail: loggedInEmail
    };
    students.push(newStudent);
  } else {
    // Update: find this teacher's own student by the original roll number
    // and change its values. The teacherEmail stamp stays the same.
    let studentToUpdate = students.find(function (student) {
      return student.roll === editStudentRoll && student.teacherEmail === loggedInEmail;
    });
    if (studentToUpdate) {
      studentToUpdate.name = name;
      studentToUpdate.email = email;
      studentToUpdate.course = course;
      studentToUpdate.roll = roll;
    }
  }

  saveStudents();
  displayStudents();
  clearStudentForm();
}

// ---------- Dashboard page: Student Update ----------

function editStudent(roll) {
  let loggedInEmail = sessionStorage.getItem("loggedInEmail");

  let student = students.find(function (s) {
    return s.roll === roll && s.teacherEmail === loggedInEmail;
  });

  if (student) {
    document.getElementById("studentName").value = student.name;
    document.getElementById("studentEmail").value = student.email;
    document.getElementById("studentCourse").value = student.course;
    document.getElementById("studentRoll").value = student.roll;
    document.getElementById("studentSaveBtn").textContent = "Update";
    editStudentRoll = student.roll;
  }
}

// ---------- Dashboard page: Student Delete ----------

function deleteStudent(roll) {
  let loggedInEmail = sessionStorage.getItem("loggedInEmail");

  // Keep every student EXCEPT this teacher's own student with this roll number.
  // The teacherEmail check means a teacher can never delete another teacher's student.
  students = students.filter(function (student) {
    return !(student.roll === roll && student.teacherEmail === loggedInEmail);
  });

  if (editStudentRoll === roll) {
    clearStudentForm();
  }

  saveStudents();
  displayStudents();
}

// ---------- Dashboard page: Student Search ----------

// Runs when the Search button is clicked. It only changes what the
// table shows - no student data is changed or deleted by searching.
function searchStudents() {
  let searchValue = document.getElementById("studentSearchInput").value;
  studentSearchText = searchValue.toLowerCase();
  displayStudents();
}

// Runs when the Show All button is clicked. It clears the search
// text, so the table shows all of this teacher's students again.
function clearStudentSearch() {
  document.getElementById("studentSearchInput").value = "";
  studentSearchText = "";
  displayStudents();
}

// ---------- Dashboard page ----------

function startDashboardPage() {
  let loggedInEmail = sessionStorage.getItem("loggedInEmail");

  let user = users.find(function (u) {
    return u.email === loggedInEmail;
  });

  if (!user) {
    window.location.href = "signin.html";
    return;
  }

  document.getElementById("navUserName").textContent = user.name;
  document.getElementById("welcomeMessage").textContent = "Welcome, " + user.name + "!";
  document.getElementById("userEmailText").textContent = "Email: " + user.email;

  let logoutBtn = document.getElementById("logoutBtn");
  logoutBtn.addEventListener("click", function () {
    sessionStorage.removeItem("loggedInEmail");
    window.location.href = "index.html";
  });

  loadStudents();
  displayStudents();

  let studentForm = document.getElementById("studentForm");
  studentForm.addEventListener("submit", saveStudent);

  let studentSearchBtn = document.getElementById("studentSearchBtn");
  studentSearchBtn.addEventListener("click", searchStudents);

  let studentClearSearchBtn = document.getElementById("studentClearSearchBtn");
  studentClearSearchBtn.addEventListener("click", clearStudentSearch);
}

// ---------- Start the correct page ----------

loadUsers();

if (document.getElementById("userForm") !== null) {
  startHomePage();
}

if (document.getElementById("signInForm") !== null) {
  startSignInPage();
}

if (document.getElementById("logoutBtn") !== null) {
  startDashboardPage();
}
