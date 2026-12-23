import { z } from 'zod';

export const memberCategorySchema = z.enum(['Atlet', 'PrivateRunners', 'Casis']);

export const registerSchema = z
  .object({
    name: z
      .string({ required_error: 'Nama lengkap wajib diisi.' })
      .trim()
      .min(2, 'Nama lengkap minimal 2 karakter.')
      .max(120, 'Nama lengkap maksimal 120 karakter.'),
    email: z
      .string({ required_error: 'Email wajib diisi.' })
      .trim()
      .email('Format email tidak valid.')
      .max(160, 'Email maksimal 160 karakter.')
      .transform((v) => v.toLowerCase()),
    phone: z
      .string({ required_error: 'Nomor telepon wajib diisi.' })
      .trim()
      .min(8, 'Nomor telepon minimal 8 digit.')
      .max(25, 'Nomor telepon maksimal 25 karakter.')
      .regex(/^[0-9+\-\s()]+$/, 'Nomor telepon hanya boleh berisi angka dan simbol +, -, ().'),
    password: z
      .string({ required_error: 'Password wajib diisi.' })
      .min(8, 'Password minimal 8 karakter.')
      .max(100, 'Password maksimal 100 karakter.'),
    category: memberCategorySchema.default('Atlet'),
    package_code: z.string().trim().max(40).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    const pkgCode = data.package_code?.trim() || '';
    if (data.category === 'Atlet' && pkgCode.length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['package_code'],
        message: 'Jalur Atlet tidak menggunakan paket berbayar.',
      });
    }
    if ((data.category === 'PrivateRunners' || data.category === 'Casis') && pkgCode.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['package_code'],
        message: 'Silakan pilih paket latihan untuk jalur Private Runners atau Casis.',
      });
    }
  });

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email wajib diisi.' })
    .trim()
    .email('Format email tidak valid.')
    .transform((v) => v.toLowerCase()),
  password: z
    .string({ required_error: 'Password wajib diisi.' })
    .min(1, 'Password wajib diisi.'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
