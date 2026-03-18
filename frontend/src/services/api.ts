import axios, { AxiosError } from "axios";
import {
  Board,
  Task,
  LoginCredentials,
  RegisterCredentials,
  AuthResponse,
  User,
} from "../types";

const apiClient = axios.create({
  baseURL: process.env.REACT_APP_SERVER_URL,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (
      error.response?.status === 401 &&
      !error.config?.url?.startsWith("/auth/")
    ) {
      window.dispatchEvent(new CustomEvent("auth:force-logout"));
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>(
      "/auth/login",
      credentials
    );
    return data;
  },

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>(
      "/auth/register",
      credentials
    );
    return data;
  },

  async getMe(): Promise<User> {
    const { data } = await apiClient.get<User>("/auth/me");
    return data;
  },
};

export const boardsAPI = {
  async getBoards(): Promise<Board[]> {
    const { data } = await apiClient.get<Board[]>("/boards");
    return data;
  },

  async getBoard(id: string): Promise<Board> {
    const { data } = await apiClient.get<Board>(`/boards/${id}`);
    return data;
  },

  async createBoard(board: Partial<Board>): Promise<Board> {
    const { data } = await apiClient.post<Board>("/boards", board);
    return data;
  },

  async updateBoard(id: string, board: Partial<Board>): Promise<Board> {
    const { data } = await apiClient.put<Board>(`/boards/${id}`, board);
    return data;
  },

  async deleteBoard(id: string): Promise<void> {
    await apiClient.delete(`/boards/${id}`);
  },
};

export const tasksAPI = {
  async getTasks(boardId: string): Promise<Task[]> {
    const { data } = await apiClient.get<Task[]>(
      `/boards/${boardId}/tasks`
    );
    return data;
  },

  async createTask(boardId: string, task: Partial<Task>): Promise<Task> {
    const { data } = await apiClient.post<Task>(
      `/boards/${boardId}/tasks`,
      task
    );
    return data;
  },

  async updateTask(
    boardId: string,
    taskId: string,
    task: Partial<Task>
  ): Promise<Task> {
    const { data } = await apiClient.put<Task>(
      `/boards/${boardId}/tasks/${taskId}`,
      task
    );
    return data;
  },

  async deleteTask(boardId: string, taskId: string): Promise<void> {
    await apiClient.delete(`/boards/${boardId}/tasks/${taskId}`);
  },
};
