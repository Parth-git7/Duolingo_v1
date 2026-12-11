export interface Hearts { hearts: number; max_hearts: number; next_heart_in_seconds: number | null }
export interface Streak { count: number; longest: number; extended_today: boolean }
export interface DailyGoal { xp_today: number; goal: number; reached: boolean }
export interface WeekDay { day: string; label: string; xp: number; goal_met: boolean; is_today: boolean }
export interface CourseBrief { id: number; title: string; flag: string }

export interface Me {
  id: number;
  username: string;
  display_name: string;
  avatar: string;
  daily_goal_xp: number;
  dark_mode: boolean;
  sound_on: boolean;
  joined_at: string;
  course: CourseBrief | null;
  stats: { total_xp: number; gems: number; streak: Streak; hearts: Hearts; daily_goal: DailyGoal };
  week: WeekDay[];
}

export type SkillState = "locked" | "available" | "completed";

export interface Skill {
  id: number;
  position: number;
  title: string;
  icon: string;
  state: SkillState;
  level_completed: number;
  total_levels: number;
  is_current: boolean;
  next_lesson_id: number | null;
  legendary_lesson_id: number | null;
}

export interface Unit {
  id: number;
  position: number;
  title: string;
  description: string;
  color: string;
  completed_skills: number;
  skills: Skill[];
}

export interface CoursePath { course: CourseBrief; units: Unit[] }