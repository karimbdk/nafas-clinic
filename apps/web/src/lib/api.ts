// ═══════════════════════════════════════════════════════════════
// Nafas Clinic — API Client
// ═══════════════════════════════════════════════════════════════

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

interface FetchOptions extends RequestInit {
  token?: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('nafas_token');
  }

  private async request<T>(endpoint: string, options: FetchOptions = {}): Promise<T> {
    const { token, ...fetchOptions } = options;
    const accessToken = token || this.getToken();

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(fetchOptions.headers as Record<string, string>),
    };

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...fetchOptions,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      // Try token refresh on 401
      if (response.status === 401 && !endpoint.includes('/auth/')) {
        const refreshed = await this.refreshToken();
        if (refreshed) {
          headers['Authorization'] = `Bearer ${this.getToken()}`;
          const retryResponse = await fetch(`${this.baseUrl}${endpoint}`, { ...fetchOptions, headers });
          return retryResponse.json();
        }
      }
      throw new ApiError(data.error || 'Request failed', response.status, data.details);
    }

    return data;
  }

  private async refreshToken(): Promise<boolean> {
    try {
      const refreshToken = localStorage.getItem('nafas_refresh_token');
      if (!refreshToken) return false;

      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        this.logout();
        return false;
      }

      const data = await response.json();
      localStorage.setItem('nafas_token', data.data.accessToken);
      localStorage.setItem('nafas_refresh_token', data.data.refreshToken);
      return true;
    } catch {
      this.logout();
      return false;
    }
  }

  logout() {
    localStorage.removeItem('nafas_token');
    localStorage.removeItem('nafas_refresh_token');
    localStorage.removeItem('nafas_user');
    if (typeof window !== 'undefined') {
      window.location.href = '/login';
    }
  }

  // ─── Auth ────────────────────────────────────────
  async login(email: string, password: string) {
    const data = await this.request<{ success: boolean; data: { user: unknown; accessToken: string; refreshToken: string } }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.data) {
      localStorage.setItem('nafas_token', data.data.accessToken);
      localStorage.setItem('nafas_refresh_token', data.data.refreshToken);
      localStorage.setItem('nafas_user', JSON.stringify(data.data.user));
    }
    return data;
  }

  async getMe() {
    return this.request('/auth/me');
  }

  // ─── Public ──────────────────────────────────────
  async getPublicServices() { return this.request('/public/services'); }
  async getPublicSpecialists() { return this.request('/public/specialists'); }
  async getPublicPackages() { return this.request('/public/packages'); }
  async getPublicFAQs() { return this.request('/public/faqs'); }
  async getPublicSlots(specialistId: string, date: string, serviceId?: string) {
    const params = new URLSearchParams({ specialistId, date });
    if (serviceId) params.append('serviceId', serviceId);
    return this.request(`/public/slots?${params}`);
  }

  // ─── Patients ────────────────────────────────────
  async getPatients(params?: Record<string, string>) {
    const query = params ? `?${new URLSearchParams(params)}` : '';
    return this.request(`/patients${query}`);
  }
  async getPatient(id: string) { return this.request(`/patients/${id}`); }
  async createPatient(data: unknown) { return this.request('/patients', { method: 'POST', body: JSON.stringify(data) }); }
  async updatePatient(id: string, data: unknown) { return this.request(`/patients/${id}`, { method: 'PUT', body: JSON.stringify(data) }); }
  async getPatientTimeline(id: string) { return this.request(`/patients/${id}/timeline`); }

  // ─── Appointments ────────────────────────────────
  async getAppointments(params?: Record<string, string>) {
    const query = params ? `?${new URLSearchParams(params)}` : '';
    return this.request(`/appointments${query}`);
  }
  async getTodayAppointments() { return this.request('/appointments/today'); }
  async getSlots(specialistId: string, date: string, serviceId?: string) {
    const params = new URLSearchParams({ specialistId, date });
    if (serviceId) params.append('serviceId', serviceId);
    return this.request(`/appointments/slots?${params}`);
  }
  async bookAppointment(data: unknown) { return this.request('/appointments', { method: 'POST', body: JSON.stringify(data) }); }
  async updateAppointmentStatus(id: string, status: string, reason?: string) {
    return this.request(`/appointments/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status, reason }) });
  }

  // ─── Measurements ────────────────────────────────
  async recordMeasurement(data: unknown) { return this.request('/measurements', { method: 'POST', body: JSON.stringify(data) }); }
  async getPatientMeasurements(patientId: string) { return this.request(`/measurements/patient/${patientId}`); }
  async getPatientProgress(patientId: string) { return this.request(`/measurements/patient/${patientId}/progress`); }

  // ─── Nutrition Plans ─────────────────────────────
  async getPlans(params?: Record<string, string>) {
    const query = params ? `?${new URLSearchParams(params)}` : '';
    return this.request(`/nutrition-plans${query}`);
  }
  async getPlan(id: string) { return this.request(`/nutrition-plans/${id}`); }
  async createPlan(data: unknown) { return this.request('/nutrition-plans', { method: 'POST', body: JSON.stringify(data) }); }
  async duplicatePlan(id: string, data: unknown) { return this.request(`/nutrition-plans/${id}/duplicate`, { method: 'POST', body: JSON.stringify(data) }); }
  async getTemplates() { return this.request('/nutrition-plans/templates/list'); }

  // ─── Food Library ────────────────────────────────
  async getFoods(params?: Record<string, string>) {
    const query = params ? `?${new URLSearchParams(params)}` : '';
    return this.request(`/foods${query}`);
  }
  async getFoodCategories() { return this.request('/foods/categories'); }
  async searchFoods(q: string) { return this.request(`/foods/search?q=${encodeURIComponent(q)}`); }
  async createFood(data: unknown) { return this.request('/foods', { method: 'POST', body: JSON.stringify(data) }); }

  // ─── Check-ins ───────────────────────────────────
  async submitCheckIn(data: unknown) { return this.request('/checkins', { method: 'POST', body: JSON.stringify(data) }); }
  async getPatientCheckIns(patientId: string) { return this.request(`/checkins/patient/${patientId}`); }
  async getPendingCheckIns() { return this.request('/checkins/pending'); }
  async reviewCheckIn(id: string, data: unknown) { return this.request(`/checkins/${id}/review`, { method: 'PATCH', body: JSON.stringify(data) }); }

  // ─── Dashboard ───────────────────────────────────
  async getDashboardStats() { return this.request('/dashboard/stats'); }

  // ─── Services ────────────────────────────────────
  async getServices() { return this.request('/services'); }
  async getSpecialists() { return this.request('/specialists'); }

  // ─── Reports ─────────────────────────────────────
  async getAppointmentReport(from?: string, to?: string) {
    const params = new URLSearchParams();
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    return this.request(`/reports/appointments?${params}`);
  }
  async getPatientReport() { return this.request('/reports/patients'); }

  // ─── Admin ───────────────────────────────────────
  async getStaff() { return this.request('/admin/staff'); }
  async getAuditLog(params?: Record<string, string>) {
    const query = params ? `?${new URLSearchParams(params)}` : '';
    return this.request(`/admin/audit-log${query}`);
  }
  async getRoles() { return this.request('/admin/roles'); }

  // ─── Generic ─────────────────────────────────────
  get<T>(endpoint: string) { return this.request<T>(endpoint); }
  post<T>(endpoint: string, data: unknown) { return this.request<T>(endpoint, { method: 'POST', body: JSON.stringify(data) }); }
  put<T>(endpoint: string, data: unknown) { return this.request<T>(endpoint, { method: 'PUT', body: JSON.stringify(data) }); }
  patch<T>(endpoint: string, data: unknown) { return this.request<T>(endpoint, { method: 'PATCH', body: JSON.stringify(data) }); }
  delete<T>(endpoint: string) { return this.request<T>(endpoint, { method: 'DELETE' }); }
}

export class ApiError extends Error {
  statusCode: number;
  details?: unknown;

  constructor(message: string, statusCode: number, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export const api = new ApiClient(API_BASE);
export default api;
