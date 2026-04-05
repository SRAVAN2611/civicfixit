import React, { useEffect, useState } from 'react';
import { Trophy, Star, Shield, Award, Medal } from 'lucide-react';
import api from '../../services/api';
import { useOutletContext } from 'react-router-dom';

const LevelIcons = {
    'Bronze': <Shield className="text-orange-700" size={24} />,
    'Silver': <Medal className="text-gray-400" size={24} />,
    'Gold': <Award className="text-yellow-500" size={24} />,
    'Elite': <Trophy className="text-primary" size={24} />
};

export default function Leaderboard() {
    const { user } = useOutletContext();
    const [leaders, setLeaders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBoard = async () => {
            try {
                const res = await api.get('/users/leaderboard');
                setLeaders(res.data);
            } catch (e) {
                console.error("Failed to load leaderboard");
            } finally {
                setLoading(false);
            }
        };
        fetchBoard();
    }, []);

    // Helper for profile progress
    const getProgress = (points) => {
        if (points >= 700) return { max: 700, percentage: 100 };
        if (points >= 300) return { max: 700, percentage: ((points - 300) / 400) * 100 };
        if (points >= 100) return { max: 300, percentage: ((points - 100) / 200) * 100 };
        return { max: 100, percentage: (points / 100) * 100 };
    };

    const myProgress = getProgress(user?.points || 0);

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-5xl mx-auto space-y-12">
            <div className="text-center">
                <h1 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-4 flex items-center justify-center gap-3">
                    <Trophy className="text-primary" size={40} /> The Hall of Fame
                </h1>
                <p className="text-lg text-gray-500 tracking-wide">Compete to protect the city. Solve critical infrastructure problems to climb the ranks.</p>
            </div>

            {/* Current User Card */}
            <div className="glass bg-gradient-to-br from-primary/10 to-purple-500/10 dark:from-primary/20 dark:to-purple-500/5 p-8 rounded-3xl border border-primary/20 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-3xl pointer-events-none translate-x-1/2 -translate-y-1/2"></div>
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 justify-between">
                    <div>
                        <h2 className="text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider text-sm mb-1">Your Standing</h2>
                        <h3 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
                            {user?.name} {LevelIcons[user?.level || 'Bronze']}
                        </h3>
                        <p className="mt-2 text-primary font-bold text-lg">{user?.points || 0} Civic Points</p>
                    </div>
                    
                    <div className="flex-1 w-full max-w-md bg-white/50 dark:bg-black/30 p-5 rounded-2xl border border-gray-200 dark:border-white/5 shadow-inner">
                        <div className="flex justify-between items-end mb-2 text-sm font-bold">
                            <span className="text-gray-900 dark:text-white uppercase tracking-wider">{user?.level || 'Bronze'} Rank</span>
                            <span className="text-primary">{user?.points || 0} / {myProgress.max} PTS</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-white/10 rounded-full h-3 overflow-hidden shadow-inner">
                            <div className="bg-gradient-to-r from-primary to-purple-500 h-full rounded-full transition-all duration-1000 ease-out" style={{ width: `${myProgress.percentage}%` }}></div>
                        </div>
                        {user?.points < 700 && <p className="text-xs text-gray-400 mt-2 text-right">Keep fixing to rank up!</p>}
                    </div>
                </div>
            </div>

            <div className="glass bg-white dark:bg-surface/50 rounded-3xl p-6 md:p-10 border border-gray-200 dark:border-white/10 shadow-xl relative overflow-hidden">
                <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100 dark:border-white/5">
                    <Star className="text-amber-500" />
                    <h2 className="text-2xl font-black text-gray-900 dark:text-white">Global Citizens</h2>
                </div>

                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="h-20 bg-gray-100 dark:bg-white/5 animate-pulse rounded-2xl"></div>
                        ))}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {leaders.map((leader, i) => (
                            <div key={leader.id} className={`flex items-center justify-between p-5 rounded-2xl border transition hover:-translate-y-1 hover:shadow-lg ${i === 0 ? 'bg-gradient-to-r from-amber-500/10 to-transparent border-amber-500/30 dark:border-amber-500/20 shadow-amber-500/10' : i === 1 ? 'bg-gradient-to-r from-gray-300/10 to-transparent border-gray-300/30' : i === 2 ? 'bg-gradient-to-r from-orange-700/10 to-transparent border-orange-700/30' : 'bg-gray-50 dark:bg-black/20 border-gray-200 dark:border-white/5 shadow-sm'}`}>
                                <div className="flex items-center gap-4 md:gap-6">
                                    <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl flex items-center justify-center font-black text-lg md:text-xl shadow-inner ${i === 0 ? 'bg-amber-500 text-white' : i === 1 ? 'bg-gray-300 text-gray-700' : i === 2 ? 'bg-orange-700 text-white' : 'bg-white dark:bg-surface text-gray-400 dark:border dark:border-white/10'}`}>
                                        #{i + 1}
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg md:text-xl flex items-center gap-2">
                                            {leader.name} {i === 0 && <span className="text-xs bg-amber-500 text-white px-2 py-0.5 rounded-full uppercase tracking-wider">Champion</span>}
                                        </h3>
                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1 mt-1">
                                            {LevelIcons[leader.level]} {leader.level}
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <span className="text-xl md:text-2xl font-black text-primary">{leader.points}</span>
                                    <span className="text-xs text-gray-500 block uppercase tracking-wider font-bold">PTS</span>
                                </div>
                            </div>
                        ))}
                        {leaders.length === 0 && (
                            <div className="text-center py-12 text-gray-500">No ranked citizens yet. Be the first!</div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
