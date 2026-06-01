/**
 * Script one-shot — exécuter UNE seule fois après init de la DB
 * Usage : npx ts-node src/seed/migrate-seed.ts
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import mongoose from 'mongoose';
import db from '../shared/config/sqlite.js';
import { runMigrations } from '../features/auth/migrations/runner.js';

import { ThematicList } from '../features/lists/thematicList.model.js';

// ⬇️ Coller ici les users depuis seed.ts de Mahery
const SEED_USERS = [
    { username: 'alice', email: 'alice@example.com', password: 'password123' },
    { username: 'bob', email: 'bob@example.com', password: 'password123' },
    { username: 'charlie', email: 'charlie@example.com', password: 'password123' },
];

const SEED_LIBRARY = [
    {
        tmdb_id: 27205,
        status: 'vu',
        rating: 9,
        review: 'Un labyrinthe mental fascinant. Christopher Nolan au sommet.',
        tmdb_data: { title: 'Inception', poster_path: '/edv5CZv0jH9NX1o63o6O6NMhHGB.jpg', release_year: 2010, genres: ['Action', 'Science Fiction'], runtime: 148, tmdb_rating: 8.4 }
    },
    {
        tmdb_id: 155,
        status: 'vu',
        rating: 10,
        review: 'Le meilleur film de super-héros jamais réalisé. Heath Ledger est légendaire.',
        tmdb_data: { title: 'The Dark Knight', poster_path: '/qJ2tW6WMUDp9QEQhT6qqvF3SJJz.jpg', release_year: 2008, genres: ['Action', 'Drama'], runtime: 152, tmdb_rating: 8.5 }
    },
    {
        tmdb_id: 157336,
        status: 'a_voir',
        tmdb_data: { title: 'Interstellar', poster_path: '/gEU2QniE6E77NI6lCU6MxlSabaC.jpg', release_year: 2014, genres: ['Adventure', 'Drama', 'Science Fiction'], runtime: 169, tmdb_rating: 8.4 }
    },
    {
        tmdb_id: 496243,
        status: 'vu',
        rating: 9,
        review: 'Une claque sociale et cinématographique. La mise en scène est parfaite.',
        tmdb_data: { title: 'Parasite', poster_path: '/7IiTTjMvIS76Z9YFK3NjG5sCdbL.jpg', release_year: 2019, genres: ['Comedy', 'Drama', 'Thriller'], runtime: 132, tmdb_rating: 8.5 }
    },
    {
        tmdb_id: 680,
        status: 'watching',
        tmdb_data: { title: 'Pulp Fiction', poster_path: '/d5iIl9h9btztU0kzUvYvi5pQNo8.jpg', release_year: 1994, genres: ['Crime', 'Thriller'], runtime: 154, tmdb_rating: 8.5 }
    }
];

const SEED_LISTS = [
    {
        title: "Top Christopher Nolan",
        description: "Mes films préférés du génie Nolan.",
        is_public: true,
        items: [
            { tmdb_id: 27205, title: 'Inception', poster_path: '/edv5CZv0jH9NX1o63o6O6NMhHGB.jpg', order: 1 },
            { tmdb_id: 155, title: 'The Dark Knight', poster_path: '/qJ2tW6WMUDp9QEQhT6qqvF3SJJz.jpg', order: 2 },
            { tmdb_id: 157336, title: 'Interstellar', poster_path: '/gEU2QniE6E77NI6lCU6MxlSabaC.jpg', order: 3 }
        ]
    },
    {
        title: "Soirée Frissons",
        description: "Pour ceux qui aiment avoir peur.",
        is_public: true,
        items: [
            { tmdb_id: 496243, title: 'Parasite', poster_path: '/7IiTTjMvIS76Z9YFK3NjG5sCdbL.jpg', order: 1 }
        ]
    },
    {
        title: "Classiques indémodables",
        description: "À voir au moins une fois dans sa vie.",
        is_public: true,
        items: [
            { tmdb_id: 680, title: 'Pulp Fiction', poster_path: '/d5iIl9h9btztU0kzUvYvi5pQNo8.jpg', order: 1 }
        ]
    },
    {
        title: "Ma liste privée",
        description: "Films que je cache aux autres.",
        is_public: false,
        items: []
    },
    {
        title: "Science-Fiction pure",
        description: "L'espace et le futur.",
        is_public: true,
        items: [
            { tmdb_id: 27205, title: 'Inception', poster_path: '/edv5CZv0jH9NX1o63o6O6NMhHGB.jpg', order: 1 },
            { tmdb_id: 157336, title: 'Interstellar', poster_path: '/gEU2QniE6E77NI6lCU6MxlSabaC.jpg', order: 2 }
        ]
    }
];

async function migrate() {
    // 1. Connexion à MongoDB (ajustez l'URL si nécessaire)
    const MONGO_URI = process.env.MONGO_URI!;
    try {
        await mongoose.connect(MONGO_URI);
        console.log('[seed] Connecté à MongoDB ✓');
    } catch (err) {
        console.error('[seed] Échec connexion MongoDB:', err);
        process.exit(1);
    }

    // S'assurer que les tables existent
    runMigrations();

    let aliceId = '';

    const insert = db.prepare(`
    INSERT OR IGNORE INTO users (id, username, email, password)
    VALUES (@id, @username, @email, @password)
  `);

    // Transaction pour tout insérer ou rien
    const insertMany = db.transaction((users: typeof SEED_USERS) => {
        for (const user of users) {
            const id = uuidv4();
            const hash = bcrypt.hashSync(user.password, 10);
            insert.run({ id, username: user.username, email: user.email, password: hash });
            console.log(`[seed] Inserted user: ${user.username}`);
            if (user.username === 'alice') aliceId = id;
        }
    });

    insertMany(SEED_USERS);

    // 2. Insertion dans la bibliothèque pour Alice
    if (aliceId) {
        // Seed Library in SQLite
        const insertCache = db.prepare(`
            INSERT OR IGNORE INTO tmdb_movie_cache (imdb_movie_id, tmdb_id, snapshot_json, updated_at)
            VALUES (@imdb_movie_id, @tmdb_id, @snapshot_json, @updated_at)
        `);
        const insertLibrary = db.prepare(`
            INSERT OR IGNORE INTO library (imdb_movie_id, rating, date_ajout, statut, user_id, review)
            VALUES (@imdb_movie_id, @rating, @date_ajout, @statut, @user_id, @review)
        `);

        db.prepare('DELETE FROM library WHERE user_id = ?').run(aliceId); // Clean up for Alice

        db.transaction(() => {
            for (const item of SEED_LIBRARY) {
                const imdb_movie_id = `tt${item.tmdb_id}`; // Mock IMDb ID
                insertCache.run({
                    imdb_movie_id,
                    tmdb_id: item.tmdb_id,
                    snapshot_json: JSON.stringify(item.tmdb_data),
                    updated_at: new Date().toISOString()
                });

                insertLibrary.run({
                    imdb_movie_id,
                    rating: item.rating || null,
                    date_ajout: new Date().toISOString(),
                    statut: item.status,
                    user_id: aliceId,
                    review: item.review || null
                });
            }
        })();
        console.log("[seed] Inséré " + SEED_LIBRARY.length + " films dans la bibliothèque SQLite d'Alice ✓");

        // Seed Lists in MongoDB
        await ThematicList.deleteMany({ user_id: aliceId });
        const listsToInsert = SEED_LISTS.map(list => ({ ...list, user_id: aliceId }));
        await ThematicList.insertMany(listsToInsert);
        console.log("[seed] Inséré " + SEED_LISTS.length + " listes thématiques pour Alice ✓");
    }

    console.log('[seed] Migration complète terminée ✓');

    await mongoose.connection.close();
    process.exit(0);
}

migrate().catch(err => {
    console.error('[seed] Erreur:', err);
    process.exit(1);
});