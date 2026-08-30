const CGPA_DB_NAME = 'cgpaCalculatorDB';
const CGPA_DB_VERSION = 1;

const openDatabase = () => new Promise((resolve, reject) => {
  if (!('indexedDB' in window)) {
    reject(new Error('IndexedDB is not supported in this browser.'));
    return;
  }

  const request = window.indexedDB.open(CGPA_DB_NAME, CGPA_DB_VERSION);

  request.onupgradeneeded = function (event) {
    const db = event.target.result;

    if (!db.objectStoreNames.contains('users')) {
      const usersStore = db.createObjectStore('users', { keyPath: 'id', autoIncrement: true });
      usersStore.createIndex('email', 'email', { unique: true });
      usersStore.createIndex('name', 'name', { unique: false });
    }

    if (!db.objectStoreNames.contains('results')) {
      const resultsStore = db.createObjectStore('results', { keyPath: 'id', autoIncrement: true });
      resultsStore.createIndex('studentName', 'studentName', { unique: false });
      resultsStore.createIndex('semester', 'semester', { unique: false });
      resultsStore.createIndex('createdAt', 'createdAt', { unique: false });
    }
  };

  request.onsuccess = function () {
    resolve(request.result);
  };

  request.onerror = function () {
    reject(request.error || new Error('Could not open database.'));
  };
});

window.appDB = {
  db: null,

  async initialize() {
    if (!this.db) {
      this.db = await openDatabase();
    }
    return this.db;
  },

  async getUsers() {
    const db = await this.initialize();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('users', 'readonly');
      const store = transaction.objectStore('users');
      const request = store.getAll();

      request.onsuccess = function () {
        resolve(request.result || []);
      };

      request.onerror = function () {
        reject(request.error || new Error('Failed to read users.'));
      };
    });
  },

  async createUser(userData) {
    const db = await this.initialize();
    const users = await this.getUsers();

    if (users.some((user) => user.email.toLowerCase() === userData.email.toLowerCase())) {
      throw new Error('An account with this email already exists.');
    }

    return new Promise((resolve, reject) => {
      const transaction = db.transaction('users', 'readwrite');
      const store = transaction.objectStore('users');
      const newUser = {
        id: Date.now() + Math.random(),
        name: userData.name.trim(),
        email: userData.email.trim(),
        password: userData.password,
        createdAt: new Date().toISOString()
      };

      const request = store.add(newUser);

      request.onsuccess = function () {
        resolve(newUser);
      };

      request.onerror = function () {
        reject(request.error || new Error('User registration failed.'));
      };
    });
  },

  async findUserByCredentials(name, password) {
    const users = await this.getUsers();
    return users.find((user) => user.name.toLowerCase() === name.toLowerCase() && user.password === password) || null;
  },

  async saveSemesterResult(studentName, semester, cgpa, courses, totalCredits) {
    const db = await this.initialize();

    return new Promise((resolve, reject) => {
      const transaction = db.transaction('results', 'readwrite');
      const store = transaction.objectStore('results');
      const result = {
        id: Date.now() + Math.random(),
        studentName: studentName.trim(),
        semester: Number(semester),
        cgpa: Number(cgpa),
        courses: Array.isArray(courses) ? courses : [],
        totalCredits: Number(totalCredits) || 0,
        createdAt: new Date().toISOString()
      };

      const request = store.add(result);

      request.onsuccess = function () {
        resolve(result);
      };

      request.onerror = function () {
        reject(request.error || new Error('Could not save semester result.'));
      };
    });
  },

  async getStudentResults(studentName) {
    const db = await this.initialize();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('results', 'readonly');
      const store = transaction.objectStore('results');
      const index = store.index('studentName');
      const request = index.getAll(studentName);

      request.onsuccess = function () {
        resolve(request.result || []);
      };

      request.onerror = function () {
        reject(request.error || new Error('Could not fetch student results.'));
      };
    });
  }
};
