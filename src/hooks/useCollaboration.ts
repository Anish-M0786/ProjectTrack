import { useState, useEffect, useRef } from 'react';
import type { SimulatedUser } from '../types';
import { useStore } from '../store/useStore';

const SIMULATED_USERS: SimulatedUser[] = [
  { id: 'sim1', name: 'Jordan Lee',   color: '#f43f5e', initials: 'JL', currentTaskId: null },
  { id: 'sim2', name: 'Morgan Kim',   color: '#06b6d4', initials: 'MK', currentTaskId: null },
  { id: 'sim3', name: 'Riley Stone',  color: '#a855f7', initials: 'RS', currentTaskId: null },
  { id: 'sim4', name: 'Taylor Brooks',color: '#84cc16', initials: 'TB', currentTaskId: null },
];

export interface UserPresence {
  [taskId: string]: SimulatedUser[];
}

export function useCollaboration() {
  const tasks = useStore((s) => s.tasks);
  const [users, setUsers] = useState<SimulatedUser[]>(() => {
    // Assign initial random tasks
    return SIMULATED_USERS.map((u, i) => ({
      ...u,
      currentTaskId: tasks[i * 37 % tasks.length]?.id ?? tasks[0]?.id ?? null,
    }));
  });

  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const tick = () => {
      setUsers((prev) => {
        const next = [...prev];
        // Randomly move 1–2 users to different tasks
        const moveCount = Math.random() < 0.5 ? 1 : 2;
        const indices = [...Array(next.length).keys()]
          .sort(() => Math.random() - 0.5)
          .slice(0, moveCount);

        indices.forEach((i) => {
          const randomTask = tasks[Math.floor(Math.random() * Math.min(tasks.length, 100))];
          next[i] = { ...next[i], currentTaskId: randomTask?.id ?? null };
        });
        return next;
      });

      // Schedule next tick with random interval 3-8 seconds
      intervalRef.current = setTimeout(tick, 3000 + Math.random() * 5000);
    };

    intervalRef.current = setTimeout(tick, 2000);
    return () => {
      if (intervalRef.current) clearTimeout(intervalRef.current);
    };
  }, [tasks]);

  // Build a map: taskId → list of simulated users currently on it
  const userPresence: UserPresence = {};
  for (const user of users) {
    if (user.currentTaskId) {
      if (!userPresence[user.currentTaskId]) userPresence[user.currentTaskId] = [];
      userPresence[user.currentTaskId].push(user);
    }
  }

  const totalActive = users.filter((u) => u.currentTaskId).length;

  return { users, userPresence, totalActive };
}
