import { User, Role, OvertimeLog, LogStatus, CompensationLog, ActivityLog, ActivityType } from '../types';

let mockUsers: User[] = [
  { id: '1', name: 'Juan Pérez', email: 'juan.perez@example.com', role: Role.EMPLOYEE },
  { id: '2', name: 'Ana Gómez', email: 'ana.gomez@example.com', role: Role.EMPLOYEE },
  { id: '3', name: 'Admin', email: 'opuestoami@gmail.com', role: Role.ADMIN },
];

// Store passwords separately from user data to simulate better practice
const mockPasswords = new Map<string, string>([
    ['1', 'password123'], // Juan Pérez
    ['2', 'password123'], // Ana Gómez
    ['3', 'zartman2017'],  // Admin
]);

let mockLogs: OvertimeLog[] = [
  { id: 'log1', userId: '1', userName: 'Juan Pérez', date: '2024-07-20', startTime: '18:00', endTime: '20:00', notes: 'Finalización de reporte trimestral.', status: LogStatus.APPROVED, location: { latitude: 19.4326, longitude: -99.1332 } },
  { id: 'log2', userId: '1', userName: 'Juan Pérez', date: '2024-07-21', startTime: '19:00', endTime: '21:30', notes: 'Reunión con cliente internacional.', status: LogStatus.PENDING, location: { latitude: 19.4326, longitude: -99.1332 }, photoBase64: 'https://via.placeholder.com/150' },
  { id: 'log3', userId: '2', userName: 'Ana Gómez', date: '2024-07-19', startTime: '17:30', endTime: '19:00', notes: 'Despliegue de nueva funcionalidad.', status: LogStatus.REJECTED, location: { latitude: 34.0522, longitude: -118.2437 } },
  { id: 'log4', userId: '2', userName: 'Ana Gómez', date: '2024-07-22', startTime: '18:00', endTime: '20:00', notes: 'Capacitación de equipo.', status: LogStatus.PENDING, location: { latitude: 34.0522, longitude: -118.2437 }, photoBase64: 'https://via.placeholder.com/150' },
];

let mockCompensationLogs: CompensationLog[] = [
    { id: 'comp1', userId: '1', userName: 'Juan Pérez', date: '2024-07-25', startTime: '09:00', endTime: '11:00', notes: 'Compensación por trabajo en fin de semana.', status: LogStatus.APPROVED },
    { id: 'comp2', userId: '2', userName: 'Ana Gómez', date: '2024-07-26', startTime: '10:00', endTime: '12:00', notes: 'Compensación por guardia.', status: LogStatus.PENDING },
];

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const api = {
  login: async (email: string, password: string): Promise<User | null> => {
    await delay(500);
    
    const user = mockUsers.find(u => u.email === email);
    
    if (user) {
      const storedPassword = mockPasswords.get(user.id);
      if (storedPassword === password) {
        return user;
      }
    }
    
    return null;
  },
  
  loginOrRegisterWithGoogle: async (profile: { name: string; email: string; picture?: string }): Promise<User> => {
    await delay(500);
    let user = mockUsers.find(u => u.email === profile.email);
    if (user) {
      user.name = profile.name;
      user.picture = profile.picture;
      return user;
    } else {
      const newUser: User = {
        id: String(Date.now()),
        name: profile.name,
        email: profile.email,
        picture: profile.picture,
        role: Role.EMPLOYEE,
      };
      mockUsers.push(newUser);
      return newUser;
    }
  },

  registerUser: async (name: string, email: string, password: string): Promise<User> => {
    await delay(500);
    const existingUser = mockUsers.find(u => u.email === email);
    if (existingUser) {
      throw new Error('El correo electrónico ya está registrado.');
    }
    const newUser: User = {
      id: String(Date.now()),
      name,
      email,
      role: Role.EMPLOYEE,
    };
    mockUsers.push(newUser);
    mockPasswords.set(newUser.id, password); // "Save" the password
    return newUser;
  },

  getLogsForUser: async (userId: string): Promise<OvertimeLog[]> => {
    await delay(300);
    return mockLogs.filter(log => log.userId === userId).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  getAllActivities: async (): Promise<ActivityLog[]> => {
    await delay(300);
    const overtimeActivities: ActivityLog[] = mockLogs.map(log => ({ ...log, type: ActivityType.OVERTIME }));
    const compensationActivities: ActivityLog[] = mockCompensationLogs.map(log => ({ ...log, type: ActivityType.COMPENSATION }));
    const allActivities = [...overtimeActivities, ...compensationActivities];
    return allActivities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  addLog: async (logData: Omit<OvertimeLog, 'id' | 'status' | 'userName'>): Promise<OvertimeLog> => {
    await delay(700);
    const user = mockUsers.find(u => u.id === logData.userId);
    if (!user) throw new Error("User not found");
    const newLog: OvertimeLog = {
      ...logData,
      id: `log${mockLogs.length + 1}`,
      status: LogStatus.PENDING,
      userName: user.name,
    };
    mockLogs.unshift(newLog);
    return newLog;
  },

  updateLogStatus: async (logId: string, status: LogStatus): Promise<OvertimeLog> => {
    await delay(400);
    const logIndex = mockLogs.findIndex(log => log.id === logId);
    if (logIndex === -1) {
      throw new Error('Log not found');
    }
    mockLogs[logIndex].status = status;
    return mockLogs[logIndex];
  },

  updateCompensationStatus: async (logId: string, status: LogStatus): Promise<CompensationLog> => {
    await delay(400);
    const logIndex = mockCompensationLogs.findIndex(log => log.id === logId);
    if (logIndex === -1) {
      throw new Error('Compensation log not found');
    }
    mockCompensationLogs[logIndex].status = status;
    return mockCompensationLogs[logIndex];
  },
  
  getAllUsersWithLogs: async(): Promise<User[]> => {
    await delay(300);
    const userIdsWithLogs = new Set(mockLogs.map(log => log.userId));
    return mockUsers.filter(user => userIdsWithLogs.has(user.id) && user.role === Role.EMPLOYEE);
  },

  getEmployees: async(): Promise<User[]> => {
    await delay(200);
    return mockUsers.filter(user => user.role === Role.EMPLOYEE);
  },

  addCompensationLog: async (compData: Omit<CompensationLog, 'id' | 'userName' | 'status'>): Promise<CompensationLog> => {
    await delay(700);
    const user = mockUsers.find(u => u.id === compData.userId);
    if (!user) throw new Error("User not found");
    const newCompLog: CompensationLog = {
      ...compData,
      id: `comp${mockCompensationLogs.length + 1}`,
      userName: user.name,
      status: LogStatus.PENDING,
    };
    mockCompensationLogs.unshift(newCompLog);
    return newCompLog;
  },
  
  getActivityForUser: async (userId: string): Promise<ActivityLog[]> => {
    await delay(400);
    const userLogs: ActivityLog[] = mockLogs
      .filter(log => log.userId === userId)
      .map(log => ({ ...log, type: ActivityType.OVERTIME }));
    
    const userCompensations: ActivityLog[] = mockCompensationLogs
      .filter(log => log.userId === userId)
      .map(comp => ({ ...comp, type: ActivityType.COMPENSATION }));
      
    const combined = [...userLogs, ...userCompensations];
    
    return combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },
};