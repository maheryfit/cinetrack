import { useState, useMemo } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Header } from '../components/layout/Header/Header';
import { LoadingState } from '../components/common/LoadingState/LoadingState';
import { ErrorState } from '../components/common/ErrorState/ErrorState';
import { useStats } from '../hooks/useStats';
import './StatsPage.scss';

type Filter = 'vu' | 'other';

const GENRE_COLORS = [
    '#1F8A92', '#F3A712', '#4FA36C', '#818cf8',
    '#f87171', '#fb923c', '#a78bfa', '#34d399',
    '#60a5fa', '#f472b6',
];

function formatWatchTime(totalMinutes: number): string {
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    if (h === 0) return `${m} min`;
    if (m === 0) return `${h} h`;
    return `${h} h ${m} min`;
}

function buildLast12Months(): string[] {
    const now = new Date();
    const months: string[] = [];
    for (let i = 11; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }
    return months;
}

export function StatsPage() {
    const { data, isLoading, error, refetch } = useStats();
    const [filter, setFilter] = useState<Filter>('vu');

    const computed = useMemo(() => {
        if (!data?.all_entries) return null;

        const entries = data.all_entries;
        const filtered = filter === 'vu'
            ? entries.filter(e => e.statut === 'vu')
            : entries.filter(e => e.statut !== 'vu');

        // ── Movies by month (last 12) ──────────────────────────────────────
        const last12 = buildLast12Months();
        const monthCounts: Record<string, number> = {};
        for (const e of filtered) {
            const month = e.date_ajout.slice(0, 7);
            if (last12.includes(month)) {
                monthCounts[month] = (monthCounts[month] || 0) + 1;
            }
        }
        const byMonth = last12.map(month => ({
            label: new Date(`${month}-02`).toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' }),
            count: monthCounts[month] || 0,
        }));

        // ── Genre distribution ─────────────────────────────────────────────
        const genreCounts: Record<string, number> = {};
        for (const e of filtered) {
            for (const g of e.genres) {
                genreCounts[g] = (genreCounts[g] || 0) + 1;
            }
        }
        const byGenre = Object.entries(genreCounts)
            .map(([genre, count]) => ({ genre, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);

        // ── Cumulated watch time (always vu only) ─────────────────────────
        const watchedEntries = entries.filter(e => e.statut === 'vu');
        const totalMinutes = watchedEntries.reduce((sum, e) => sum + (e.runtime ?? 0), 0);

        return { byMonth, byGenre, totalMinutes };
    }, [data, filter]);

    return (
        <div className="stats-page">
            <Header />
            <main className="stats-page__main container">
                <h1 className="stats-page__title">Mes Statistiques</h1>

                {isLoading && <LoadingState />}

                {error && (
                    <ErrorState message={error.message} onRetry={() => refetch()} />
                )}

                {computed && data && (
                    <>
                        <div className="stats-toggle" role="group" aria-label="Filtre">
                            <button
                                className={`stats-toggle__btn ${filter === 'vu' ? 'stats-toggle__btn--active' : ''}`}
                                onClick={() => setFilter('vu')}
                            >
                                Vus
                            </button>
                            <button
                                className={`stats-toggle__btn ${filter === 'other' ? 'stats-toggle__btn--active' : ''}`}
                                onClick={() => setFilter('other')}
                            >
                                Non vus
                            </button>
                        </div>

                        <div className="stats-grid">

                            {/* ── Bar chart — films par mois ── */}
                            <section className="stats-card stats-card--wide">
                                <h2 className="stats-card__title">Films par mois (12 derniers mois)</h2>
                                <ResponsiveContainer width="100%" height={220}>
                                    <BarChart
                                        data={computed.byMonth}
                                        margin={{ top: 4, right: 8, left: -20, bottom: 0 }}
                                    >
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="var(--color-border)"
                                            vertical={false}
                                        />
                                        <XAxis
                                            dataKey="label"
                                            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <YAxis
                                            allowDecimals={false}
                                            tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <Tooltip
                                            cursor={{ fill: 'var(--color-teal-layer)' }}
                                            contentStyle={{
                                                background: 'var(--color-surface-elevated)',
                                                border: '1px solid var(--color-border)',
                                                borderRadius: '8px',
                                                fontSize: '0.85rem',
                                            }}
                                            labelStyle={{ color: 'var(--color-text-primary)', fontWeight: 600 }}
                                            itemStyle={{ color: 'var(--color-brand-teal)' }}
                                            formatter={(v) => [String(v), 'Films']}
                                        />
                                        <Bar
                                            dataKey="count"
                                            fill="var(--color-brand-teal)"
                                            radius={[4, 4, 0, 0]}
                                            maxBarSize={40}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </section>

                            {/* ── Pie chart — répartition par genre ── */}
                            <section className="stats-card">
                                <h2 className="stats-card__title">Répartition par genre</h2>
                                {computed.byGenre.length === 0 ? (
                                    <p className="stats-card__empty">Aucune donnée pour ce filtre.</p>
                                ) : (
                                    <ResponsiveContainer width="100%" height={280}>
                                        <PieChart>
                                            <Pie
                                                data={computed.byGenre}
                                                dataKey="count"
                                                nameKey="genre"
                                                cx="50%"
                                                cy="45%"
                                                outerRadius={85}
                                                innerRadius={38}
                                                paddingAngle={2}
                                            >
                                                {computed.byGenre.map((_, i) => (
                                                    <Cell
                                                        key={i}
                                                        fill={GENRE_COLORS[i % GENRE_COLORS.length]}
                                                    />
                                                ))}
                                            </Pie>
                                            <Tooltip
                                                contentStyle={{
                                                    background: 'var(--color-surface-elevated)',
                                                    border: '1px solid var(--color-border)',
                                                    borderRadius: '8px',
                                                    fontSize: '0.85rem',
                                                }}
                                                itemStyle={{ color: 'var(--color-text-primary)' }}
                                                formatter={(v, name) => [String(v), String(name)]}
                                            />
                                            <Legend
                                                iconType="circle"
                                                iconSize={8}
                                                formatter={(value: string) => (
                                                    <span style={{ color: 'var(--color-text-secondary)', fontSize: '0.75rem' }}>
                                                        {value}
                                                    </span>
                                                )}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                )}
                            </section>

                            {/* ── Watch time stat card ── */}
                            <section className="stats-card stats-card--accent">
                                <h2 className="stats-card__title">Temps de visionnage total</h2>
                                <p className="stats-watchtime__value">
                                    {formatWatchTime(computed.totalMinutes)}
                                </p>
                                <p className="stats-watchtime__sub">
                                    Sur {data.total_watched} film{data.total_watched !== 1 ? 's' : ''} vus
                                </p>
                                {computed.totalMinutes > 0 && (
                                    <p className="stats-watchtime__days">
                                        ≈ {(computed.totalMinutes / 60 / 24).toFixed(1)} jours
                                    </p>
                                )}
                            </section>

                        </div>
                    </>
                )}
            </main>
        </div>
    );
}
