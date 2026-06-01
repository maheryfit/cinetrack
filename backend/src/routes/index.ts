import express from 'express';
import authRoutes from '../features/auth/auth.routes.js';
import libraryRoutes from '../features/library/library.routes.js';
import statsRoutes from '../features/stats/stats.routes.js';
import listsRoutes from '../features/lists/lists.routes.js';
import historicMovieRoutes from '../features/historicMovie/historicMovie.routes.js';
import genresRoutes from '../features/genres/genres.routes.js';
import usersRoutes from '../features/users/users.routes.js';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/library', libraryRoutes);
router.use('/users', usersRoutes);
router.use('/stats', statsRoutes);
router.use('/lists', listsRoutes);
router.use('/historic-movie', historicMovieRoutes);
router.use('/genres', genresRoutes);
router.use('/home', (await import('../features/home/home.routes.js')).default);
router.use('/tmdb', (await import('../features/tmdb/tmdb.routes.js')).default); // import dynamique pour éviter les dépendances circulaires

export default router;