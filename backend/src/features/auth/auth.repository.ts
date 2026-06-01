import { UserRow } from "./user.model.js";
import db from "../../shared/config/sqlite.js";
import { PublicUser } from "./user.model.js";
import { RegisterDTO } from "./auth.schema.js";

// Toutes les requêtes SQLite sont ici — jamais dans les routes
export const authRepository = {

    findById(id: string): UserRow | undefined {
        return db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
    },

    findByEmail(email: string): UserRow | undefined {
        return db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;
    },

    findByUsername(username: string): UserRow | undefined {
        return db.prepare('SELECT * FROM users WHERE username = ?').get(username) as UserRow | undefined;
    },

    create(data: RegisterDTO & { id: string; password: string }): UserRow {
        const stmt = db.prepare(`
      INSERT INTO users (id, username, email, password, gender, birth_date)
      VALUES (@id, @username, @email, @password, @gender, @birth_date)
    `);
        stmt.run(data);
        return this.findById(data.id) as UserRow;
    },

    updatePrivacy(id: string, isPrivate: boolean): void {
        db.prepare('UPDATE users SET is_private = ?, updated_at = datetime(\'now\') WHERE id = ?')
            .run(isPrivate ? 1 : 0, id);
    },

    updateBio(id: string, bio: string): void {
        db.prepare("UPDATE users SET bio = @bio, updated_at = datetime('now') WHERE id = @id")
            .run({ bio, id });
    },

    updateAccount(id: string, fields: { username?: string; email?: string; gender?: string | null; birth_date?: string | null }): void {
        const parts: string[] = [];
        const params: Record<string, unknown> = { id };
        if (fields.username  !== undefined) { parts.push('username = @username');   params.username   = fields.username; }
        if (fields.email     !== undefined) { parts.push('email = @email');         params.email      = fields.email; }
        if (fields.gender    !== undefined) { parts.push('gender = @gender');       params.gender     = fields.gender; }
        if (fields.birth_date !== undefined) { parts.push('birth_date = @birth_date'); params.birth_date = fields.birth_date; }
        if (parts.length === 0) return;
        parts.push("updated_at = datetime('now')");
        db.prepare(`UPDATE users SET ${parts.join(', ')} WHERE id = @id`).run(params);
    },

    updatePassword(id: string, hashedPassword: string): void {
        db.prepare("UPDATE users SET password = @password, updated_at = datetime('now') WHERE id = @id")
            .run({ password: hashedPassword, id });
    },

    updateAvatar(id: string, avatarUrl: string): void {
        db.prepare("UPDATE users SET avatar_url = @avatar_url, updated_at = datetime('now') WHERE id = @id")
            .run({ avatar_url: avatarUrl, id });
    },

    // Retourne user sans password pour les réponses API
    toPublic(user: UserRow): PublicUser {
        const publicUser = { ...user } as Partial<UserRow>;
        delete publicUser.password;
        return publicUser as PublicUser;
    },
};