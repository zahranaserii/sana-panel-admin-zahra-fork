import { type User } from '@/features/users/types';

/** کاربر پنل در قالب پاسخ بک‌اند به‌همراه رمز (رمز در پاسخ برنمی‌گردد) */
export interface MockManagedUser extends User {
  password: string;
}

/** کاربران قابل مدیریت در صفحه «مدیریت کاربران» */
export const MOCK_MANAGED_USERS: MockManagedUser[] = [
  {
    id: 1,
    userName: 'admin',
    mobileNumber: '09120000001',
    nationalCode: '0012345660',
    password: 'admin',
    email: null,
    personId: null,
    isActive: true,
    creationTime: '2026-01-01T10:00:00',
    fullName: 'مدیر سامانه',
    userCode: '001',
    branchCode: '150000',
    branchName: 'ستاد مرکزی',
    companyId: null,
    roles: [{ roleId: 1, persianTitle: 'مدیر سامانه', allowedScopeType: 0 }],
  },
  {
    id: 2,
    userName: 'branch',
    mobileNumber: '09120000002',
    nationalCode: '0012345611',
    password: 'branch',
    email: null,
    personId: null,
    isActive: true,
    creationTime: '2026-01-01T10:00:00',
    fullName: 'کاربر شعبه',
    userCode: '399',
    branchCode: '150002',
    branchName: 'شعبه ونک',
    companyId: null,
    roles: [{ roleId: 2, persianTitle: 'کاربر شعبه', allowedScopeType: 1 }],
  },
  // رکورد قدیمی برای تست نمایش خطای نام و موبایل هنگام ویرایش
  {
    id: 3,
    userName: 'legacy.test',
    mobileNumber: '0912',
    nationalCode: '0012345628',
    password: 'LegacyTest1!',
    email: null,
    personId: null,
    isActive: true,
    creationTime: '2025-01-01T10:00:00',
    fullName: 'کاربر آزمایشی123',
    userCode: '398',
    branchCode: '150003',
    branchName: 'شعبه آزمایشی',
    companyId: null,
    roles: [{ roleId: 2, persianTitle: 'کاربر شعبه', allowedScopeType: 1 }],
  },
];
