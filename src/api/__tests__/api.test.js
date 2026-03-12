import { missionsAPI, authAPI } from '../index';
import axios from 'axios';

jest.mock('axios', () => {
  const mAxios = {
    create: jest.fn(() => mAxios),
    interceptors: {
      request: { use: jest.fn(), eject: jest.fn() },
      response: { use: jest.fn(), eject: jest.fn() },
    },
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    patch: jest.fn(),
  };
  return mAxios;
});

describe('API Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('authAPI.login should return user data on success', async () => {
    const mockData = {
      success: true,
      data: { token: 'fake-token', role: 'expert' },
    };
    axios.post.mockResolvedValue(mockData);

    const result = await authAPI.login('expert1@siexpert.ma', 'password');
    // axios.post is now the mock function
    expect(axios.post).toHaveBeenCalledWith('/auth/login', {
      email: 'expert1@siexpert.ma',
      password: 'password',
    });
    expect(result.success).toBe(true);
    expect(result.data.role).toBe('expert');
  });

  test('missionsAPI.getNouvelles should handle ApiResponse structure', async () => {
    const mockData = {
      success: true,
      data: [{ id: '1', numeroMission: 'M001' }],
    };
    axios.get.mockResolvedValue(mockData);

    const result = await missionsAPI.getNouvelles();
    expect(axios.get).toHaveBeenCalledWith('/missions/dashboard/nouvelles');
    expect(result.success).toBe(true);
    expect(result.data).toHaveLength(1);
    expect(result.data[0].numeroMission).toBe('M001');
  });
});
