import { v4 as uuidv4 } from 'uuid';

export const USER_STATUS_PENDING = 'pending';
export const USER_STATUS_APPROVED = 'approved';
export const USER_STATUS_REJECTED = 'rejected';

const USERS_STORAGE_KEY = 'app_users';
const CURRENT_USER_STORAGE_KEY = 'app_current_user';

const getStoredUsers = () => {
  const usersJson = localStorage.getItem(USERS_STORAGE_KEY);
  let initialUsers = [];

  try {
    if (usersJson) {
      initialUsers = JSON.parse(usersJson);
    }
  } catch (error) {
    console.error("Erro ao parsear usuários do localStorage:", error);
    localStorage.removeItem(USERS_STORAGE_KEY); // Limpa dados corrompidos
    initialUsers = [];
  }
  

  const adminExists = initialUsers.some(user => user.username === 'adm');
  if (!adminExists) {
    initialUsers.push({
      id: uuidv4(),
      username: 'adm',
      password: '7435',
      role: 'admin',
      name: 'Administrador',
      email: 'admin@indc.ufrj.br',
      status: USER_STATUS_APPROVED,
      createdAt: new Date().toISOString(),
    });
  }

  const fonoUserExists = initialUsers.some(user => user.username === 'prof.ana');
  if (!fonoUserExists) {
    initialUsers.push({
      id: uuidv4(),
      username: 'prof.ana',
      password: 'fono123',
      role: 'user',
      name: 'Prof. Ana Beatriz Costa',
      email: 'ana.costa@indc.ufrj.br',
      roleTitle: 'Professor Adjunto',
      department: 'Fonoaudiologia',
      status: USER_STATUS_APPROVED,
      createdAt: new Date().toISOString(),
    });
  }
  
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(initialUsers));
  return initialUsers;
};

let users = getStoredUsers();

export const saveUsersToStorage = () => {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};

export const addUser = (userData) => {
  const existingUser = users.find(u => u.username === userData.username || u.email === userData.email);
  if (existingUser) {
    throw new Error('Nome de usuário ou e-mail já cadastrado.');
  }
  const newUser = {
    id: uuidv4(),
    ...userData,
    password: userData.password, 
    role: 'user', 
    status: USER_STATUS_PENDING, 
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  saveUsersToStorage();
  return newUser;
};

export const authenticateUser = (username, password) => {
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    if (user.status === USER_STATUS_PENDING) {
      throw new Error('Seu cadastro está pendente de aprovação.');
    }
    if (user.status === USER_STATUS_REJECTED) {
      throw new Error('Seu cadastro foi rejeitado.');
    }
    if (user.status === USER_STATUS_APPROVED) {
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(user));
      return user;
    }
  }
  throw new Error('Usuário ou senha inválidos.');
};

export const getCurrentUser = () => {
  const userJson = localStorage.getItem(CURRENT_USER_STORAGE_KEY);
  try {
    return userJson ? JSON.parse(userJson) : null;
  } catch (error) {
    console.error("Erro ao parsear usuário atual do localStorage:", error);
    localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
    return null;
  }
};

export const clearCurrentUser = () => {
  localStorage.removeItem(CURRENT_USER_STORAGE_KEY);
};

export const getUsers = (statusFilter = null) => {
  if (statusFilter) {
    return users.filter(user => user.status === statusFilter);
  }
  return [...users]; 
};

export const approveUser = (userId) => {
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex > -1) {
    users[userIndex].status = USER_STATUS_APPROVED;
    saveUsersToStorage();
    return users[userIndex];
  }
  return null;
};

export const rejectUser = (userId) => {
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex > -1) {
    users[userIndex].status = USER_STATUS_REJECTED;
    saveUsersToStorage();
    return users[userIndex];
  }
  return null;
};

export const updateUser = (userId, updatedData) => {
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex > -1) {
    users[userIndex] = { ...users[userIndex], ...updatedData };
    saveUsersToStorage();
    
    const currentUser = getCurrentUser();
    if (currentUser && currentUser.id === userId) {
      localStorage.setItem(CURRENT_USER_STORAGE_KEY, JSON.stringify(users[userIndex]));
    }
    return users[userIndex];
  }
  return null;
};
