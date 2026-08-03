describe('SmartPresence API contract', () => {
  let api;

  beforeEach(() => {
    jest.resetModules();
    process.env.EXPO_PUBLIC_API_BASE_URL = 'https://api.test.smartpresence.dev/';
    api = require('../api');
    api.setAuthTokenProvider(null);
  });

  afterEach(() => jest.restoreAllMocks());

  const expectGet = async (path, invoke, options) => {
    jest.spyOn(api.apiClient, 'get').mockResolvedValue({ data: { ok: true } });
    await expect(invoke()).resolves.toEqual({ ok: true });
    if (options) {
      expect(api.apiClient.get).toHaveBeenCalledWith(path, options);
    } else {
      expect(api.apiClient.get).toHaveBeenCalledWith(path);
    }
  };

  const expectBodyRequest = async (method, path, body, invoke) => {
    jest.spyOn(api.apiClient, method).mockResolvedValue({ data: { ok: true } });
    await expect(invoke()).resolves.toEqual({ ok: true });
    expect(api.apiClient[method]).toHaveBeenCalledWith(path, body);
  };

  test('uses the host root, JSON, and the configured timeout', () => {
    expect(api.apiClient.defaults.baseURL).toBe('https://api.test.smartpresence.dev');
    expect(api.apiClient.defaults.timeout).toBe(15000);
    expect(api.apiClient.defaults.headers['Content-Type']).toBe('application/json');
  });

  test('requires EXPO_PUBLIC_API_BASE_URL', () => {
    jest.resetModules();
    delete process.env.EXPO_PUBLIC_API_BASE_URL;
    expect(() => require('../api')).toThrow('Missing EXPO_PUBLIC_API_BASE_URL');
  });

  test.each([
    ['/users/me', () => api.userApi.getMe()],
    ['/courses/my', () => api.courseApi.getMyCourses()],
    ['/courses', () => api.courseApi.getAll()],
    ['/courses/7', () => api.courseApi.getById(7)],
    ['/enrollments/me', () => api.enrollmentApi.getMyEnrollments()],
    ['/sessions/9', () => api.sessionApi.get(9)],
    ['/sessions/active/mine', () => api.sessionApi.getMineActive()],
    ['/sessions/9/roster', () => api.sessionApi.getRoster(9)],
    ['/devices/me', () => api.deviceApi.getMine()],
    ['/students/me/progress', () => api.analyticsApi.getMyProgress()],
    ['/lecturers/history', () => api.analyticsApi.getLecturerHistory()],
    ['/api/v1/students/me/courses', () => api.activityApi.getStudentCourses()],
    ['/api/v1/students/me/attendance', () => api.activityApi.getStudentAttendance()],
    ['/api/v1/lecturers/me/courses', () => api.activityApi.getLecturerCourses()],
    ['/api/v1/sessions/9/attendance', () => api.activityApi.getSessionAttendance(9)],
    ['/api/v1/sessions/9/checkin-events/me', () => api.activityApi.getMyCheckInEvents(9)],
  ])('GET %s', async (path, invoke) => expectGet(path, invoke));

  test('passes the active-session course filter without duplicating /api/v1', async () => {
    await expectGet('/api/v1/sessions/active', () => api.activityApi.getActiveSession(42), {
      params: { courseId: 42 },
    });
  });

  test.each([
    ['post', '/users/onboard', { universityId: '25fis0536' }, () => api.userApi.onboard({ universityId: '25fis0536' })],
    ['post', '/courses', { courseCode: 'IS2101' }, () => api.courseApi.create({ courseCode: 'IS2101' })],
    ['post', '/enrollments', { courseId: 7 }, () => api.enrollmentApi.enroll({ courseId: 7 })],
    ['post', '/sessions/start', { courseId: 7 }, () => api.sessionApi.start({ courseId: 7 })],
    ['post', '/attendance/challenge', { deviceId: 'device', sessionId: 9 }, () => api.attendanceApi.challenge({ deviceId: 'device', sessionId: 9 })],
    ['post', '/attendance/token', { challenge: 'challenge' }, () => api.attendanceApi.token({ challenge: 'challenge' })],
    ['post', '/attendance/check-in', { sessionId: 9 }, () => api.attendanceApi.checkIn({ sessionId: 9 })],
    ['post', '/attendance/offline-sync', { records: [{ id: 'one' }] }, () => api.attendanceApi.offlineSync([{ id: 'one' }])],
    ['post', '/devices/register', { deviceId: 'device' }, () => api.deviceApi.register({ deviceId: 'device' })],
  ])('%s %s with its body', async (method, path, body, invoke) =>
    expectBodyRequest(method, path, body, invoke));

  test.each([
    ['post', '/sessions/9/end', () => api.sessionApi.end(9)],
    ['put', '/courses/7/assignment', () => api.courseApi.assignToMe(7)],
  ])('%s %s without a body', async (method, path, invoke) => {
    jest.spyOn(api.apiClient, method).mockResolvedValue({ data: { ok: true } });
    await expect(invoke()).resolves.toEqual({ ok: true });
    expect(api.apiClient[method]).toHaveBeenCalledWith(path);
  });

  test('DELETE /courses/:id/assignment', async () => {
    const response = { status: 204 };
    jest.spyOn(api.apiClient, 'delete').mockResolvedValue(response);
    await expect(api.courseApi.removeFromMe(7)).resolves.toBe(response);
    expect(api.apiClient.delete).toHaveBeenCalledWith('/courses/7/assignment');
  });

  test('attaches a Clerk bearer token', async () => {
    api.setAuthTokenProvider(async () => 'synthetic-token');
    const requestInterceptor = api.apiClient.interceptors.request.handlers[0].fulfilled;
    const config = await requestInterceptor({ headers: {} });
    expect(config.headers.Authorization).toBe('Bearer synthetic-token');
  });

  test.each([
    { response: { status: 401 } },
    { response: { status: 403 } },
    { response: { status: 422 } },
    { response: { status: 500 } },
    { code: 'ECONNABORTED' },
    { request: {} },
  ])('preserves Axios failures for screen and hook handling', async (failure) => {
    jest.spyOn(api.apiClient, 'get').mockRejectedValue(failure);
    await expect(api.userApi.getMe()).rejects.toBe(failure);
  });
});
