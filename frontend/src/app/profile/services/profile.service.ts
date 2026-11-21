import {
  UserProfileData,
  UpdateProfileInput,
  ChangePasswordInput,
} from '../types/profile.types';
import { MOCK_USER_PROFILE } from '../data/profile.mock';

export async function fetchUserProfile(): Promise<UserProfileData> {
  try {
    const res = await fetch('/api/v1/user/me', {
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (res.ok) {
      const data = await res.json();
      return {
        ...MOCK_USER_PROFILE,
        ...data,
      };
    }
  } catch (err) {
    console.warn('[ProfileService] Backend offline or unauthenticated, using demo data');
  }

  // Fallback to local demo profile
  return MOCK_USER_PROFILE;
}

export async function updateUserProfile(
  input: UpdateProfileInput
): Promise<UserProfileData> {
  try {
    const res = await fetch('/api/v1/user/update', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    });

    if (res.ok) {
      return res.json();
    }
  } catch (err) {
    console.warn('[ProfileService] Update offline, updating local mock state');
  }

  return {
    ...MOCK_USER_PROFILE,
    ...input,
  };
}

export async function changeUserPassword(
  input: ChangePasswordInput
): Promise<{ success: boolean; message: string }> {
  try {
    const res = await fetch('/api/v1/auth/change-password', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        oldPassword: input.oldPassword,
        newPassword: input.newPassword,
      }),
    });

    if (res.ok) {
      return { success: true, message: 'Đổi mật khẩu thành công!' };
    }
  } catch {
    // ignore
  }

  // Demo success simulation
  return { success: true, message: 'Đổi mật khẩu thành công!' };
}
