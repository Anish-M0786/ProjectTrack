import React from 'react';
import type { Task, Priority } from '../../types';
import { getCurrentMonthDays, isToday, toISODate } from '../../utils/dateUtils';
import { PriorityBadge } from '../shared/PriorityBadge';

const PRIORITY_BAR_COLORS: Record<Priority, string> = {
  Critical: '#ef4444',
  High:     '#f97316',
  Medium:   '#eab308',
  Low:      '#22c55e',
};

interface TimelineViewProps {
  tasks: Task[];
}

export const TimelineView: React.FC<TimelineViewProps> = ({ tasks }) => {
  const days = getCurrentMonthDays();
  const totalDays = days.length;
  const todayIdx = days.findIndex((d) => isToday(d));

  const DAY_WIDTH = 40; // px per day
  const ROW_HEIGHT = 48;
  const HEADER_HEIGHT = 48;
  const LABEL_WIDTH = 220;

  const getBar = (task: Task) => {
    const monthStart = toISODate(days[0]);
    const monthEnd = toISODate(days[days.length - 1]);

    const effectiveStart = task.startDate ?? task.dueDate;
    const start = effectiveStart < monthStart ? monthStart : effectiveStart;
    const end = task.dueDate > monthEnd ? monthEnd : task.dueDate;

    const startDay = days.findIndex((d) => toISODate(d) === start);
    const endDay = days.findIndex((d) => toISODate(d) === end);

    if (startDay === -1 && endDay === -1) return null;
    const s = startDay === -1 ? 0 : startDay;
    const e = endDay === -1 ? totalDays - 1 : endDay;

    const isSingleDay = !task.startDate || task.startDate === task.dueDate;

    return { startDay: s, endDay: e, isSingleDay };
  };

  return (
    <div className="flex flex-col h-full bg-[var(--bg-secondary)] rounded-2xl border border-[var(--border)] overflow-hidden">
      {/* Month title */}
      <div className="px-4 py-3 border-b border-[var(--border)] flex-shrink-0">
        <h2 className="text-sm font-semibold text-[var(--text-secondary)]">
          {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </h2>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="flex" style={{ minWidth: LABEL_WIDTH + totalDays * DAY_WIDTH }}>
          {/* Left label column */}
          <div className="flex-shrink-0 sticky left-0 z-20 bg-[var(--bg-secondary)]" style={{ width: LABEL_WIDTH }}>
            {/* Corner cell */}
            <div style={{ height: HEADER_HEIGHT }} className="border-b border-r border-[var(--border)]" />
            {/* Task labels */}
            {tasks.map((task, i) => (
              <div
                key={task.id}
                style={{ height: ROW_HEIGHT }}
                className={`flex items-center gap-2 px-3 border-b border-r border-[var(--border)] ${i % 2 === 0 ? 'bg-[var(--bg-secondary)]' : 'bg-[var(--bg-card)]'}`}
              >
                <PriorityBadge priority={task.priority} size="sm" />
                <span className="text-xs text-[var(--text-primary)] truncate font-medium">{task.title}</span>
              </div>
            ))}
          </div>

          {/* Grid area */}
          <div className="relative flex-1">
            {/* Day headers */}
            <div className="flex sticky top-0 z-10 bg-[var(--bg-secondary)] border-b border-[var(--border)]" style={{ height: HEADER_HEIGHT }}>
              {days.map((day, di) => (
                <div
                  key={di}
                  style={{ width: DAY_WIDTH, minWidth: DAY_WIDTH }}
                  className={`flex flex-col items-center justify-center border-r border-[var(--border)] ${isToday(day) ? 'bg-[var(--accent)]/10' : ''}`}
                >
                  <span className={`text-[9px] font-medium uppercase ${isToday(day) ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]'}`}>
                    {day.toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                  <span className={`text-xs font-bold ${isToday(day) ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'}`}>
                    {day.getDate()}
                  </span>
                </div>
              ))}
            </div>

            {/* Today line */}
            {todayIdx >= 0 && (
              <div
                className="absolute top-0 bottom-0 z-20 pointer-events-none"
                style={{ left: todayIdx * DAY_WIDTH + DAY_WIDTH / 2, width: 2, background: 'var(--accent)', opacity: 0.7 }}
              />
            )}

            {/* Task rows */}
            {tasks.map((task, ti) => {
              const bar = getBar(task);
              return (
                <div
                  key={task.id}
                  className={`relative flex border-b border-[var(--border)] ${ti % 2 === 0 ? 'bg-[var(--bg-secondary)]' : 'bg-[var(--bg-card)]'}`}
                  style={{ height: ROW_HEIGHT }}
                >
                  {/* Grid cells */}
                  {days.map((_, di) => (
                    <div
                      key={di}
                      style={{ width: DAY_WIDTH, minWidth: DAY_WIDTH }}
                      className="border-r border-[var(--border)]/30 h-full"
                    />
                  ))}

                  {/* Task bar */}
                  {bar && (
                    <div
                      title={task.title}
                      className="absolute top-1/2 -translate-y-1/2 rounded-md flex items-center px-2"
                      style={{
                        left: bar.startDay * DAY_WIDTH + 2,
                        width: bar.isSingleDay
                          ? DAY_WIDTH - 4
                          : (bar.endDay - bar.startDay + 1) * DAY_WIDTH - 4,
                        height: 28,
                        backgroundColor: PRIORITY_BAR_COLORS[task.priority],
                        opacity: 0.85,
                        minWidth: bar.isSingleDay ? DAY_WIDTH - 4 : 4,
                      }}
                    >
                      {!bar.isSingleDay && (
                        <span className="text-[10px] font-semibold text-white truncate">{task.title}</span>
                      )}
                      {bar.isSingleDay && (
                        <span className="text-[9px] font-bold text-white">◆</span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
