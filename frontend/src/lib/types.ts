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

// ---------- lesson loop ----------
export type Direction = "to_target" | "to_source";
export interface Pair { left: string; right: string }
export type AnswerValue = string | Pair[];

interface ExerciseBase { id: number; position: number; audio_text: string | null }

/** Mirrors each Pydantic `.public()` view (answers are never sent). */
export type Exercise = ExerciseBase &
  (
    | { type: "multiple_choice"; prompt: string; emoji: string | null; options: string[] }
    | { type: "translate_word_bank"; prompt: string; source: string; direction: Direction; word_bank: string[] }
    | { type: "match_pairs"; prompt: string; left: string[]; right: string[] }
    | { type: "fill_blank"; prompt: string; sentence: string; translation: string; options: string[] }
    | { type: "type_answer"; prompt: string; source: string; direction: Direction; placeholder: string }
    | { type: "listen_tap"; prompt: string; word_bank: string[] }
  );

export interface LessonBrief { id: number; level: number; type: "normal" | "legendary" | "practice"; skill_id: number; skill_title: string }

export interface StartOut {
  attempt_id: number;
  lesson: LessonBrief;
  hearts: Hearts;
  time_limit_seconds: number | null;
  exercises: Exercise[];
}

export interface AnswerOut { correct: boolean; correct_answer: string; lesson_failed: boolean; hearts: Hearts }

export interface Achievement { code: string; title: string; description: string; icon: string; tier: number }

export interface CompleteOut {
  xp_earned: number; base_xp: number; bonus_xp: number; mistakes: number; accuracy: number; duration_ms: number;
  total_xp: number; gems: number; streak: Streak; daily_goal: DailyGoal; goal_reached_now: boolean;
  skill: { skill_id: number; level_completed: number; total_levels: number; skill_completed: boolean; unlocked_skill_id: number | null };
  new_achievements: Achievement[];
  hearts: Hearts;
}
export interface RefillOut { hearts: Hearts; gems: number }

// ---------- social / settings ----------
export interface LeaderboardEntry { rank: number; user_id: number; display_name: string; avatar: string; weekly_xp: number; is_me: boolean }
export interface Leaderboard {
  league: { name: string; tier: number };
  week_start: string;
  days_left: number;
  promotion_zone: number;
  my_rank: number;
  entries: LeaderboardEntry[];
  promoted_from: string | null;
}
export interface AchievementStatus extends Achievement { progress: number; threshold: number; unlocked: boolean; unlocked_at: string | null }

export type DailyGoalChoice = 10 | 20 | 30 | 50;
export interface SettingsPatch { daily_goal_xp?: DailyGoalChoice; dark_mode?: boolean; sound_on?: boolean }
export interface DevClock { now: string; today: string }

export interface ExplainOut { explanation: string; cached: boolean; remaining: number }