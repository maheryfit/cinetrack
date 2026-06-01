import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { authRepository } from './auth.repository';
import { JwtPayload } from './auth.types';
import { LoginDTO, RegisterDTO } from './auth.schema';

const JWT_SECRET = process.env.JWT_SECRET ?? 'chirpy-dev-secret-change-me';
const JWT_EXPIRES_IN = '15m';

export const authService = {
    async register(data: RegisterDTO) {
        const existing = authRepository.findByEmail(data.email);
        if (existing) {
            const err = new Error('Email already registered') as Error & { status: number };
            err.status = 409;
            throw err;
        }

        const hash = bcrypt.hashSync(data.password, 10);
        const id = uuidv4();
        const user = authRepository.create({ ...data, id, password: hash });
        return authRepository.toPublic(user);
    },

    async login(data: LoginDTO) {
        const user = authRepository.findByEmail(data.email);
        if (!user || !bcrypt.compareSync(data.password, user.password)) {
            const err = new Error('Invalid credentials') as Error & { status: number };
            err.status = 401;
            throw err;
        }

        const payload: JwtPayload = {
            sub: user.id,
            username: user.username,
            email: user.email,
        };

        const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

        return { user: authRepository.toPublic(user), access_token: accessToken };
    },

    async updateProfile(userId: string, bio: string) {
        authRepository.updateBio(userId, bio);
        return authRepository.toPublic(authRepository.findById(userId)!);
    },

    async updateAccount(userId: string, fields: { username?: string; email?: string; gender?: string | null; birth_date?: string | null }) {
        if (fields.username) {
            const existing = authRepository.findByUsername(fields.username);
            if (existing && existing.id !== userId) throw new Error("Ce nom d'utilisateur est déjà pris");
        }
        if (fields.email) {
            const existing = authRepository.findByEmail(fields.email);
            if (existing && existing.id !== userId) throw new Error("Cette adresse e-mail est déjà utilisée");
        }
        authRepository.updateAccount(userId, fields);
        return authRepository.toPublic(authRepository.findById(userId)!);
    },

    async changePassword(userId: string, currentPassword: string, newPassword: string) {
        const user = authRepository.findById(userId);
        if (!user) throw new Error('Utilisateur introuvable');
        if (!bcrypt.compareSync(currentPassword, user.password)) {
            throw new Error('Mot de passe actuel incorrect');
        }
        authRepository.updatePassword(userId, bcrypt.hashSync(newPassword, 10));
    },
};