'use server';

const getApiBaseUrl = () => {
  const base = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
  if (base.endsWith('/api/v1')) return base.replace('/api/v1', '/api');
  return base.endsWith('/api') ? base : `${base}/api`;
};
const API_BASE_URL = getApiBaseUrl();

export interface ContactFormData {
  name: string;
  phone: string;
  email?: string;
  subject?: string;
  message: string;
}

export async function submitContactFormAction(data: ContactFormData) {
  try {
    const res = await fetch(`${API_BASE_URL}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const result = await res.json();

    if (!res.ok) {
      return {
        success: false,
        message: result.message || 'Failed to send message. Please try again.',
      };
    }

    return {
      success: true,
      message: result.message || 'Your message has been sent successfully!',
    };
  } catch (error: any) {
    return {
      success: false,
      message: error.message || 'Network error. Please check your connection and try again.',
    };
  }
}
